// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/controllers/knowledgeController.js —— 知识库上传、列表、片段和删除

const path = require('path');
const { fb_decodeUploadName } = require('../utils/uploadName');

const {
  fb_listKnowledgeFiles,
  fb_getKnowledgeFile,
  fb_getKnowledgeChunks,
  fb_getKnowledgeStats
} = require('../models/knowledgeModel');

const {
  fb_ingestFile,
  fb_deleteKnowledge,
  fb_supportedExtensions
} = require('../services/knowledgeService');

// 功能：把数据库文件记录转换成前端使用的 camelCase 结构，不暴露存储路径
function fb_toSafeFile(fb_file) {
  return {
    id: fb_file.id,
    name: fb_file.original_name,
    type: fb_file.file_type,
    size: fb_file.file_size,
    status: fb_file.status,
    error: fb_file.error_message,
    chunks: fb_file.chunk_count,
    createdAt: fb_file.created_at
  };
}

// 功能：GET /api/knowledge，返回知识库文件列表和统计
function fb_listKnowledge(req, res) {
  try {
    const fb_files = fb_listKnowledgeFiles().map(fb_toSafeFile);
    const fb_stats = fb_getKnowledgeStats();

    res.json({
      code: 0,
      msg: '获取知识库成功',
      data: {
        total: fb_files.length,
        chunks: fb_stats.chunks,
        supported: fb_supportedExtensions,
        files: fb_files
      }
    });
  } catch (fb_err) {
    console.error('获取知识库失败：', fb_err);
    res.json({ code: 1, msg: '获取知识库失败：' + fb_err.message, data: null });
  }
}

// 功能：POST /api/knowledge/upload，保存文件并解析写入知识库
async function fb_uploadKnowledge(req, res) {
  if (!req.file) {
    res.json({ code: 400, msg: '没有收到上传文件，请选择文件后重试。', data: null });
    return;
  }

  const fb_originalName = fb_decodeUploadName(req.file.originalname);
  const fb_ext = path.extname(fb_originalName).toLowerCase() ||
    path.extname(req.file.filename).toLowerCase();
  const fb_fileType = fb_ext.replace('.', '');

  try {
    console.log('知识库上传：', fb_originalName, '（' + req.file.size + ' bytes）');
    const fb_result = await fb_ingestFile({
      originalName: fb_originalName,
      storedName: req.file.filename,
      fileType: fb_fileType,
      fileSize: req.file.size
    });

    const fb_ready = fb_result.file && fb_result.file.status === 'ready';

    res.json({
      code: 0,
      msg: fb_ready ? '上传并解析成功' : '文件已上传，但解析失败',
      data: {
        file: fb_result.file ? fb_toSafeFile(fb_result.file) : null
      }
    });
  } catch (fb_err) {
    console.error('知识库上传处理失败：', fb_err);
    res.json({ code: 1, msg: '上传处理失败：' + fb_err.message, data: null });
  }
}

// 功能：GET /api/knowledge/:id/chunks，返回某个文件的全部片段
function fb_getKnowledgeFileChunks(req, res) {
  const fb_id = Number(req.params.id);
  const fb_file = fb_getKnowledgeFile(fb_id);

  if (!fb_file) {
    res.json({ code: 404, msg: '知识库文件不存在。', data: null });
    return;
  }

  try {
    const fb_chunks = fb_getKnowledgeChunks(fb_id).map(function (fb_chunk) {
      return {
        id: fb_chunk.id,
        index: fb_chunk.chunk_index,
        content: fb_chunk.content,
        createdAt: fb_chunk.created_at
      };
    });

    res.json({
      code: 0,
      msg: '获取知识片段成功',
      data: {
        file: fb_toSafeFile(fb_file),
        chunks: fb_chunks
      }
    });
  } catch (fb_err) {
    console.error('获取知识片段失败：', fb_err);
    res.json({ code: 1, msg: '获取知识片段失败：' + fb_err.message, data: null });
  }
}

// 功能：DELETE /api/knowledge/:id，删除文件、片段和物理文件
function fb_deleteKnowledgeFile(req, res) {
  const fb_id = Number(req.params.id);

  try {
    const fb_file = fb_deleteKnowledge(fb_id);

    if (!fb_file) {
      res.json({ code: 404, msg: '知识库文件不存在。', data: null });
      return;
    }

    console.log('知识库删除：', fb_file.original_name);
    res.json({
      code: 0,
      msg: '删除成功',
      data: {
        id: fb_file.id,
        name: fb_file.original_name
      }
    });
  } catch (fb_err) {
    console.error('删除知识库文件失败：', fb_err);
    res.json({ code: 1, msg: '删除失败：' + fb_err.message, data: null });
  }
}

module.exports = {
  fb_listKnowledge,
  fb_uploadKnowledge,
  fb_getKnowledgeFileChunks,
  fb_deleteKnowledgeFile
};
