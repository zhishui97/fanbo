// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/controllers/ragController.js —— 基于知识库的 RAG 问答

const { fb_callChat } = require('../services/llmService');
const { fb_retrieveKnowledge, fb_buildRagMessages } = require('../services/knowledgeService');

// 功能：POST /api/rag/chat，检索知识片段并交给大模型回答
async function fb_ragChat(req, res) {
  const fb_question = String((req.body && req.body.question) || '').trim();
  const fb_provider = req.body && req.body.provider;

  if (!fb_question) {
    res.json({ code: 400, msg: '问题不能为空。', data: null });
    return;
  }

  if (fb_question.length > 2000) {
    res.json({ code: 400, msg: '问题太长，请控制在 2000 字以内。', data: null });
    return;
  }

  try {
    const fb_sources = fb_retrieveKnowledge(fb_question, req.body && req.body.topK);

    if (!fb_sources.length) {
      console.log('\n[RAG] 知识库中没有检索到相关片段：', fb_question);
      res.json({
        code: 0,
        msg: '知识库中没有找到相关内容',
        data: {
          answer: '知识库中没有找到相关内容，请先在知识库管理页上传相关文件，或换一种问法。',
          sources: [],
          provider: fb_provider || process.env.DEFAULT_LLM_PROVIDER || 'siliconflow',
          model: null,
          usage: null
        }
      });
      return;
    }

    console.log('\n[RAG] 检索到 ' + fb_sources.length + ' 个知识片段：');
    fb_sources.forEach(function (fb_source) {
      console.log('- ' + fb_source.fileName + ' 第 ' + (fb_source.chunkIndex + 1) +
        ' 段，相关度 ' + fb_source.score);
    });

    const fb_messages = fb_buildRagMessages(fb_question, fb_sources);
    const fb_result = await fb_callChat({
      provider: fb_provider,
      messages: fb_messages,
      temperature: 0.2,
      maxTokens: 1200,
      label: '知识库问答'
    });

    res.json({
      code: 0,
      msg: '知识库问答成功',
      data: {
        answer: fb_result.content,
        sources: fb_sources.map(function (fb_source) {
          return {
            fileId: fb_source.fileId,
            fileName: fb_source.fileName,
            fileType: fb_source.fileType,
            chunkIndex: fb_source.chunkIndex,
            score: fb_source.score,
            snippet: fb_source.snippet
          };
        }),
        provider: fb_result.provider,
        providerLabel: fb_result.providerLabel,
        model: fb_result.model,
        usage: fb_result.usage
      }
    });
  } catch (fb_err) {
    console.error('知识库问答失败：', fb_err.fbMessage || fb_err.message);
    res.json({
      code: fb_err.fbCode || 1,
      msg: fb_err.fbMessage || fb_err.message || '知识库问答失败',
      data: null
    });
  }
}

module.exports = { fb_ragChat };
