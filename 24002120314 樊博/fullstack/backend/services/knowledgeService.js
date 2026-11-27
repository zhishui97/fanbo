// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/services/knowledgeService.js —— 知识库解析、分块、检索与样例初始化

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mammoth = require('mammoth');
const { PDFParse } = require('pdf-parse');
const AdmZip = require('adm-zip');
const WordExtractor = require('word-extractor');

const {
  fb_countKnowledgeFiles,
  fb_getKnowledgeFile,
  fb_insertKnowledgeFile,
  fb_updateKnowledgeFile,
  fb_insertKnowledgeChunks,
  fb_getAllKnowledgeChunks,
  fb_deleteKnowledgeFile
} = require('../models/knowledgeModel');

const fb_backendRoot = path.join(__dirname, '..');
const fb_uploadDir = path.join(fb_backendRoot, 'uploads', 'knowledge');
const fb_sampleDir = path.join(fb_backendRoot, 'knowledge-samples');
const fb_supportedExtensions = ['.txt', '.pdf', '.doc', '.docx', '.ppt', '.pptx'];
const fb_sampleFiles = ['科技资讯站客服FAQ.docx', '中华美食街客服培训.pptx'];

// 功能：确保知识库上传目录存在
function fb_ensureUploadDir() {
  fs.mkdirSync(fb_uploadDir, { recursive: true });
}

// 功能：生成不会冲突的存储文件名
function fb_makeStoredName(fb_ext) {
  return Date.now() + '-' + crypto.randomUUID() + fb_ext;
}

// 功能：解码 PPTX XML 中的常用实体
function fb_decodeXml(fb_text) {
  return String(fb_text)
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, function (fb_m, fb_n) {
      return String.fromCharCode(Number(fb_n));
    })
    .replace(/&#x([0-9a-f]+);/gi, function (fb_m, fb_n) {
      return String.fromCharCode(parseInt(fb_n, 16));
    });
}

// 功能：读取 TXT 文本
function fb_parseTxt(fb_filePath) {
  return fs.readFileSync(fb_filePath, 'utf8').replace(/^﻿/, '');
}

// 功能：读取 PDF 文本（pdf-parse v2）
async function fb_parsePdf(fb_filePath) {
  const fb_parser = new PDFParse({ data: fs.readFileSync(fb_filePath) });

  try {
    const fb_result = await fb_parser.getText();
    return fb_result.text || '';
  } finally {
    if (typeof fb_parser.destroy === 'function') {
      await fb_parser.destroy();
    }
  }
}

// 功能：读取 DOCX 文本
async function fb_parseDocx(fb_filePath) {
  const fb_result = await mammoth.extractRawText({ path: fb_filePath });
  return fb_result.value || '';
}

// 功能：读取旧版 DOC 文本
async function fb_parseDoc(fb_filePath) {
  const fb_extractor = new WordExtractor();
  const fb_doc = await fb_extractor.extract(fb_filePath);
  return fb_doc.getBody() || '';
}

// 功能：读取 PPTX 所有幻灯片中的文本
function fb_parsePptx(fb_filePath) {
  const fb_zip = new AdmZip(fb_filePath);
  const fb_slides = fb_zip.getEntries()
    .filter(function (fb_entry) {
      return /^ppt\/slides\/slide\d+\.xml$/.test(fb_entry.entryName);
    })
    .sort(function (fb_a, fb_b) {
      return Number(fb_a.entryName.match(/(\d+)/)[1]) - Number(fb_b.entryName.match(/(\d+)/)[1]);
    });

  if (!fb_slides.length) {
    throw new Error('PPTX 中没有找到幻灯片文本。');
  }

  return fb_slides.map(function (fb_entry) {
    const fb_xml = fb_entry.getData().toString('utf8');
    const fb_texts = [];
    const fb_regex = /<a:t[^>]*>([\s\S]*?)<\/a:t>/g;
    let fb_match = fb_regex.exec(fb_xml);

    while (fb_match) {
      fb_texts.push(fb_decodeXml(fb_match[1]));
      fb_match = fb_regex.exec(fb_xml);
    }

    return fb_texts.join(' ');
  }).join('\n\n');
}

// 功能：旧版 PPT 的兼容文本提取（优先 UTF-16LE，再退回 latin1）
function fb_parsePpt(fb_filePath) {
  const fb_buffer = fs.readFileSync(fb_filePath);
  const fb_utf16 = fb_buffer.toString('utf16le');
  const fb_latin = fb_buffer.toString('latin1');

  function fb_countReadable(fb_text) {
    const fb_match = fb_text.match(/[一-鿿A-Za-z0-9]/g);
    return fb_match ? fb_match.length : 0;
  }

  const fb_text = fb_countReadable(fb_utf16) >= fb_countReadable(fb_latin) ? fb_utf16 : fb_latin;
  const fb_cleaned = fb_text
    .replace(/[^一-鿿A-Za-z0-9，。！？；：、（）《》\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (fb_cleaned.length < 10) {
    throw new Error('旧版 PPT 文本提取失败，建议另存为 PPTX 后重新上传。');
  }

  return fb_cleaned;
}

// 功能：按扩展名选择解析器
async function fb_parseDocument(fb_filePath, fb_ext) {
  if (fb_ext === '.txt') {
    return fb_parseTxt(fb_filePath);
  }
  if (fb_ext === '.pdf') {
    return fb_parsePdf(fb_filePath);
  }
  if (fb_ext === '.docx') {
    return fb_parseDocx(fb_filePath);
  }
  if (fb_ext === '.doc') {
    return fb_parseDoc(fb_filePath);
  }
  if (fb_ext === '.pptx') {
    return fb_parsePptx(fb_filePath);
  }
  if (fb_ext === '.ppt') {
    return fb_parsePpt(fb_filePath);
  }

  throw new Error('不支持的文件格式：' + fb_ext);
}

// 功能：清洗文本中的空字符和多余空白
function fb_normalizeText(fb_text) {
  return String(fb_text || '')
    .replace(/\u0000/g, '')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// 功能：把长文本切成带重叠的片段，优先在句末断开
function fb_chunkText(fb_text, fb_size, fb_overlap) {
  const fb_chunkSize = fb_size || 600;
  const fb_chunkOverlap = fb_overlap || 80;
  const fb_cleaned = fb_normalizeText(fb_text);
  const fb_chunks = [];
  let fb_start = 0;

  if (!fb_cleaned) {
    return fb_chunks;
  }

  while (fb_start < fb_cleaned.length) {
    let fb_end = Math.min(fb_start + fb_chunkSize, fb_cleaned.length);
    const fb_slice = fb_cleaned.slice(fb_start, fb_end);
    const fb_breakPoints = ['\n', '。', '！', '？', '；', '，'];

    if (fb_end < fb_cleaned.length) {
      let fb_breakAt = -1;
      for (let fb_i = 0; fb_i < fb_breakPoints.length; fb_i += 1) {
        const fb_pos = fb_slice.lastIndexOf(fb_breakPoints[fb_i]);
        if (fb_pos > fb_breakAt) {
          fb_breakAt = fb_pos;
        }
      }
      if (fb_breakAt >= Math.floor(fb_chunkSize * 0.55)) {
        fb_end = fb_start + fb_breakAt + 1;
      }
    }

    const fb_chunk = fb_cleaned.slice(fb_start, fb_end).trim();
    if (fb_chunk) {
      fb_chunks.push(fb_chunk);
    }

    if (fb_end >= fb_cleaned.length) {
      break;
    }

    fb_start = Math.max(fb_start + 1, fb_end - fb_chunkOverlap);
  }

  return fb_chunks;
}

// 功能：解析并入库一个知识库文件，返回文件记录和可能的解析错误
async function fb_ingestFile(fb_input) {
  fb_ensureUploadDir();

  const fb_filePath = path.join(fb_uploadDir, fb_input.storedName);
  const fb_createdAt = new Date().toISOString();
  const fb_fileId = fb_insertKnowledgeFile({
    originalName: fb_input.originalName,
    storedName: fb_input.storedName,
    fileType: fb_input.fileType,
    fileSize: fb_input.fileSize,
    createdAt: fb_createdAt
  });

  try {
    const fb_text = await fb_parseDocument(fb_filePath, '.' + fb_input.fileType);
    const fb_cleaned = fb_normalizeText(fb_text);

    if (fb_cleaned.length < 10) {
      throw new Error('没有从文件中提取到有效文本。');
    }

    const fb_chunks = fb_chunkText(fb_cleaned);

    if (!fb_chunks.length) {
      throw new Error('文本分块结果为空。');
    }

    fb_insertKnowledgeChunks(fb_fileId, fb_chunks);
    fb_updateKnowledgeFile(fb_fileId, 'ready', fb_chunks.length, '');

    return {
      file: fb_getKnowledgeFile(fb_fileId),
      error: null
    };
  } catch (fb_err) {
    const fb_message = fb_err && fb_err.message ? fb_err.message : '解析失败';
    fb_updateKnowledgeFile(fb_fileId, 'error', 0, fb_message.slice(0, 500));

    return {
      file: fb_getKnowledgeFile(fb_fileId),
      error: fb_message
    };
  }
}

// 功能：删除知识库文件和物理文件
function fb_deleteKnowledge(fb_id) {
  const fb_file = fb_getKnowledgeFile(fb_id);

  if (!fb_file) {
    return null;
  }

  fb_deleteKnowledgeFile(fb_id);

  try {
    fs.unlinkSync(path.join(fb_uploadDir, fb_file.stored_name));
  } catch (fb_err) {
    if (fb_err.code !== 'ENOENT') {
      console.error('删除知识库物理文件失败：', fb_err.message);
    }
  }

  return fb_file;
}

// 功能：新数据库首次启动时，自动导入两个样例知识库文件
async function fb_seedKnowledgeSamples() {
  if (fb_countKnowledgeFiles() > 0) {
    return { seeded: 0, skipped: true };
  }

  fb_ensureUploadDir();

  let fb_seeded = 0;

  for (const fb_name of fb_sampleFiles) {
    const fb_sourcePath = path.join(fb_sampleDir, fb_name);

    if (!fs.existsSync(fb_sourcePath)) {
      console.warn('样例知识库文件不存在：', fb_name);
      continue;
    }

    const fb_ext = path.extname(fb_name).toLowerCase();
    const fb_storedName = fb_makeStoredName(fb_ext);
    const fb_targetPath = path.join(fb_uploadDir, fb_storedName);

    try {
      fs.copyFileSync(fb_sourcePath, fb_targetPath);
      const fb_result = await fb_ingestFile({
        originalName: fb_name,
        storedName: fb_storedName,
        fileType: fb_ext.slice(1),
        fileSize: fs.statSync(fb_sourcePath).size
      });

      if (fb_result.file && fb_result.file.status === 'ready') {
        fb_seeded += 1;
        console.log('知识库样例已解析：', fb_name, '（' + fb_result.file.chunk_count + ' 段）');
      } else {
        console.error('知识库样例解析失败：', fb_name, fb_result.error);
      }
    } catch (fb_err) {
      console.error('导入知识库样例失败：', fb_name, fb_err.message);
    }
  }

  return { seeded: fb_seeded, skipped: false };
}

// 功能：把问题拆成中文二元组和英文/数字词，用于本地关键词检索
function fb_tokenize(fb_text) {
  const fb_lower = String(fb_text || '').toLowerCase();
  const fb_tokens = new Set();
  const fb_stopTokens = new Set([
    '什么', '怎么', '如何', '哪些', '可以', '我们', '你们', '请问',
    '一下', '这个', '那个', '是否', '有哪', '哪个', '多少', '介绍',
    '告诉', '需要', '以及', '还有', '一个'
  ]);

  const fb_latinWords = fb_lower.match(/[a-z0-9_]+/g) || [];
  for (const fb_word of fb_latinWords) {
    if (fb_word.length >= 2) {
      fb_tokens.add(fb_word);
    }
  }

  const fb_chineseRuns = fb_lower.match(/[一-鿿]+/g) || [];
  for (const fb_run of fb_chineseRuns) {
    if (fb_run.length === 1) {
      fb_tokens.add(fb_run);
      continue;
    }
    for (let fb_i = 0; fb_i < fb_run.length - 1; fb_i += 1) {
      fb_tokens.add(fb_run.slice(fb_i, fb_i + 2));
    }
  }

  return Array.from(fb_tokens).filter(function (fb_token) {
    return !fb_stopTokens.has(fb_token);
  });
}

// 功能：计算一个知识片段和问题的关键词相关度
function fb_scoreChunk(fb_haystack, fb_tokens, fb_question) {
  const fb_text = fb_haystack.toLowerCase();
  let fb_score = 0;

  for (const fb_token of fb_tokens) {
    let fb_pos = fb_text.indexOf(fb_token);

    if (fb_pos === -1) {
      continue;
    }

    let fb_count = 0;
    while (fb_pos !== -1 && fb_count < 5) {
      fb_count += 1;
      fb_pos = fb_text.indexOf(fb_token, fb_pos + fb_token.length);
    }

    fb_score += 1 + Math.min(fb_count, 5) * 0.25;
  }

  if (fb_text.includes(String(fb_question).toLowerCase())) {
    fb_score += 4;
  }

  return fb_score / Math.log(2 + fb_haystack.length / 120);
}

// 功能：从知识库片段中检索与问题最相关的 topK 段
function fb_retrieveKnowledge(fb_question, fb_topK) {
  const fb_top = Math.max(1, Math.min(Number(fb_topK) || 5, 8));
  const fb_chunks = fb_getAllKnowledgeChunks();
  const fb_tokens = fb_tokenize(fb_question);

  if (!fb_chunks.length || !fb_tokens.length) {
    return [];
  }

  const fb_scored = fb_chunks.map(function (fb_chunk) {
    const fb_haystack = fb_chunk.original_name + '\n' + fb_chunk.content;
    return {
      id: fb_chunk.id,
      fileId: fb_chunk.file_id,
      fileName: fb_chunk.original_name,
      fileType: fb_chunk.file_type,
      chunkIndex: fb_chunk.chunk_index,
      content: fb_chunk.content,
      snippet: fb_chunk.content.length > 240
        ? fb_chunk.content.slice(0, 240) + '…'
        : fb_chunk.content,
      score: Number(fb_scoreChunk(fb_haystack, fb_tokens, fb_question).toFixed(3))
    };
  });

  return fb_scored
    .filter(function (fb_item) { return fb_item.score > 0; })
    .sort(function (fb_a, fb_b) { return fb_b.score - fb_a.score; })
    .slice(0, fb_top);
}

// 功能：把检索片段拼成 RAG system 提示词，并生成发给大模型的 messages
function fb_buildRagMessages(fb_question, fb_sources) {
  const fb_context = fb_sources.map(function (fb_source, fb_index) {
    return '【片段' + (fb_index + 1) + '】来源：' + fb_source.fileName +
      '（第 ' + (fb_source.chunkIndex + 1) + ' 段）\n' + fb_source.content;
  }).join('\n\n');

  const fb_system = '你是一个知识库问答助手。请严格依据下面检索到的知识库片段回答用户问题。\n' +
    '要求：\n' +
    '1. 只使用片段中的信息，不要编造；\n' +
    '2. 如果片段中没有答案，请直接回答“知识库中没有找到相关内容”；\n' +
    '3. 回答简洁、条理清晰，并在末尾用“来源：文件名”列出引用的文件；\n' +
    '4. 用纯文本回答，不要使用 Markdown 标记（如 **、#、```）。\n\n' +
    '知识库片段：\n' + fb_context;

  return [
    { role: 'system', content: fb_system },
    { role: 'user', content: fb_question }
  ];
}

module.exports = {
  fb_supportedExtensions,
  fb_parseDocument,
  fb_chunkText,
  fb_ingestFile,
  fb_deleteKnowledge,
  fb_seedKnowledgeSamples,
  fb_tokenize,
  fb_retrieveKnowledge,
  fb_buildRagMessages
};
