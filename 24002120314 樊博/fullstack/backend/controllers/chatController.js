// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/controllers/chatController.js —— AI 聊天 / 在线客服控制器

const { fb_callChat } = require('../services/llmService');

// 单次请求允许的最大消息条数与单条内容长度，避免请求体过大
const fb_maxMessages = 40;
const fb_maxContentLength = 4000;

// 功能：校验前端传来的 messages 数组，只允许 system / user / assistant 三种角色
function fb_isValidMessages(fb_messages) {
  if (!Array.isArray(fb_messages) || fb_messages.length === 0 || fb_messages.length > fb_maxMessages) {
    return false;
  }

  return fb_messages.every(function (fb_msg) {
    if (!fb_msg || typeof fb_msg !== 'object') {
      return false;
    }
    if (['system', 'user', 'assistant'].indexOf(fb_msg.role) === -1) {
      return false;
    }
    if (typeof fb_msg.content !== 'string') {
      return false;
    }

    const fb_content = fb_msg.content.trim();
    return fb_content.length > 0 && fb_content.length <= fb_maxContentLength;
  });
}

// 功能：POST /api/chat，按 provider 选择平台，带 Key 转发 messages 并返回回答
async function fb_chat(req, res) {
  const fb_messages = req.body && req.body.messages;

  if (!fb_isValidMessages(fb_messages)) {
    res.json({
      code: 400,
      msg: '请求参数错误：messages 必须是非空数组，且每条消息包含合法的 role 和 content。',
      data: null
    });
    return;
  }

  try {
    const fb_result = await fb_callChat({
      provider: req.body && req.body.provider,
      messages: fb_messages,
      temperature: 0.7,
      maxTokens: 1024,
      label: 'AI 聊天'
    });

    res.json({
      code: 0,
      msg: 'AI 回复成功',
      data: {
        provider: fb_result.provider,
        providerLabel: fb_result.providerLabel,
        role: 'assistant',
        content: fb_result.content,
        model: fb_result.model,
        usage: fb_result.usage
      }
    });
  } catch (fb_err) {
    res.json({
      code: fb_err.fbCode || 1,
      msg: fb_err.fbMessage || fb_err.message,
      data: null
    });
  }
}

module.exports = { fb_chat };
