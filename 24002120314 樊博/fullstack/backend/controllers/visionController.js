// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-27 | 大模型：deepseek-flash
// 文件：backend/controllers/visionController.js —— 图像识别控制器（视觉大模型）

const { fb_callChat } = require('../services/llmService');
const { fb_decodeUploadName } = require('../utils/uploadName');

const fb_allowedMimeTypes = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp'
]);

// 功能：读取视觉平台和视觉模型配置，复用已有平台的 API Key
function fb_getVisionConfig() {
  const fb_provider = process.env.VISION_PROVIDER || 'siliconflow';
  const fb_isQiniu = fb_provider === 'qiniu';
  const fb_modelEnv = fb_isQiniu ? 'QINIU_VISION_MODEL' : 'SILICONFLOW_VISION_MODEL';
  const fb_defaultModel = fb_isQiniu ? 'qwen2.5-vl-72b-instruct' : 'Qwen/Qwen3-VL-8B-Instruct';

  return {
    provider: fb_provider,
    model: process.env[fb_modelEnv] || fb_defaultModel,
    modelEnv: fb_modelEnv
  };
}

// 功能：POST /api/vision，接收图片并调用视觉模型返回中文描述
async function fb_describeImage(req, res) {
  if (!req.file) {
    res.json({ code: 400, msg: '没有收到图片，请选择图片后重试。', data: null });
    return;
  }

  if (!fb_allowedMimeTypes.has(req.file.mimetype)) {
    res.json({ code: 400, msg: '仅支持 JPG / PNG / WebP / GIF / BMP 图片。', data: null });
    return;
  }

  const fb_config = fb_getVisionConfig();
  const fb_imageName = fb_decodeUploadName(req.file.originalname);
  const fb_base64 = req.file.buffer.toString('base64');
  const fb_dataUrl = 'data:' + req.file.mimetype + ';base64,' + fb_base64;

  const fb_messages = [
    {
      role: 'system',
      content: '你是一个图像描述助手，用中文输出准确、简洁、结构清晰的描述。'
    },
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: '请用中文描述这张图片：主体是什么、场景或背景、主要颜色、画面中的文字（如果有）、整体氛围。看不清的细节不要编造。'
        },
        {
          type: 'image_url',
          image_url: { url: fb_dataUrl }
        }
      ]
    }
  ];

  try {
    console.log('图像识别请求：', {
      name: fb_imageName,
      type: req.file.mimetype,
      size: req.file.size,
      provider: fb_config.provider,
      model: fb_config.model
    });

    const fb_result = await fb_callChat({
      provider: fb_config.provider,
      model: fb_config.model,
      messages: fb_messages,
      temperature: 0.3,
      maxTokens: 900,
      label: '图像识别'
    });

    res.json({
      code: 0,
      msg: '图像识别成功',
      data: {
        description: fb_result.content,
        provider: fb_result.provider,
        providerLabel: fb_result.providerLabel,
        model: fb_result.model,
        usage: fb_result.usage,
        image: {
          name: fb_imageName,
          type: req.file.mimetype,
          size: req.file.size
        }
      }
    });
  } catch (fb_err) {
    console.error('图像识别失败：', fb_err.fbMessage || fb_err.message);
    res.json({
      code: fb_err.fbCode || 1,
      msg: fb_err.fbMessage || fb_err.message || '图像识别失败',
      data: null
    });
  }
}

module.exports = { fb_describeImage };
