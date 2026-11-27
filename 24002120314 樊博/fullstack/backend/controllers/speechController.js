// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-27 | 大模型：deepseek-flash
// 文件：backend/controllers/speechController.js —— 语音识别控制器（七牛 Qwen-Audio-3.0-ASR-Flash）

const path = require('path');
const { fb_decodeUploadName } = require('../utils/uploadName');

const fb_allowedMimeTypes = new Set([
  'audio/wav',
  'audio/x-wav',
  'audio/wave',
  'audio/mpeg',
  'audio/mp3',
  'audio/mp4',
  'audio/x-m4a',
  'audio/m4a',
  'audio/webm',
  'audio/ogg',
  'audio/flac',
  'audio/x-flac'
]);

const fb_allowedExtensions = new Set(['.wav', '.mp3', '.m4a', '.webm', '.ogg', '.flac']);

// 功能：读取七牛语音识别配置，复用 QINIU_API_KEY 和 QINIU_BASE_URL
function fb_getSpeechConfig() {
  return {
    apiKey: process.env.QINIU_API_KEY || '',
    baseUrl: (process.env.QINIU_BASE_URL || 'https://api.qnaigc.com/v1').replace(/\/+$/, ''),
    model: process.env.QINIU_SPEECH_MODEL || 'qwen/qwen-audio-3.0-asr-flash'
  };
}

// 功能：把七牛 ASR 的 HTTP 错误映射成页面可展示的中文提示
function fb_mapSpeechError(fb_status, fb_body) {
  if (fb_status === 400) {
    if (fb_body && fb_body.indexOf('ASR_RESPONSE_HAVE_NO_WORDS') !== -1) {
      return '没有识别到有效语音内容，请换一段语音或检查录音音量后重试。';
    }
    return '语音参数或音频格式不正确，请换一个音频文件重试。';
  }
  if (fb_status === 401) {
    return '七牛 API Key 无效或已过期，请检查 backend/.env 中的 QINIU_API_KEY。';
  }
  if (fb_status === 402) {
    return '七牛账户余额不足，语音识别按音频时长计费，请充值后重试。';
  }
  if (fb_status === 403) {
    return '七牛账号没有访问该语音模型的权限，请检查账号状态或实名认证。';
  }
  if (fb_status === 404) {
    return '语音模型名或接口地址不正确，请检查 QINIU_SPEECH_MODEL 与 QINIU_BASE_URL。';
  }
  if (fb_status === 413 || fb_status === 415) {
    return '音频过大或格式不支持，请压缩音频或转换为 WAV / MP3 后重试。';
  }
  if (fb_status === 429) {
    return '语音识别请求过于频繁，请稍后重试。';
  }
  return '七牛语音识别服务暂时不可用（HTTP ' + fb_status + '），请稍后重试。';
}

// 功能：POST /api/speech，接收音频并调用七牛 ASR 返回文字
async function fb_transcribeSpeech(req, res) {
  if (!req.file) {
    res.json({ code: 400, msg: '没有收到音频，请选择或录制一段语音后重试。', data: null });
    return;
  }

  const fb_ext = path.extname(fb_decodeUploadName(req.file.originalname)).toLowerCase();
  const fb_typeOk = fb_allowedMimeTypes.has(req.file.mimetype);
  const fb_extOk = fb_allowedExtensions.has(fb_ext);

  if (!fb_typeOk && !fb_extOk) {
    res.json({ code: 400, msg: '仅支持 WAV / MP3 / M4A / WebM / OGG / FLAC 音频。', data: null });
    return;
  }

  const fb_config = fb_getSpeechConfig();

  if (!fb_config.apiKey) {
    res.json({ code: 500, msg: '后端未配置 QINIU_API_KEY，请检查 backend/.env。', data: null });
    return;
  }

  const fb_originalName = fb_decodeUploadName(req.file.originalname);
  const fb_uploadName = 'speech' + (fb_ext || '.wav');
  const fb_language = String((req.body && req.body.language) || '').trim();
  const fb_formData = new FormData();

  fb_formData.append(
    'file',
    new Blob([req.file.buffer], { type: req.file.mimetype || 'application/octet-stream' }),
    fb_uploadName
  );
  fb_formData.append('model', fb_config.model);

  if (fb_language && fb_language !== 'auto') {
    fb_formData.append('language', fb_language);
  }

  try {
    console.log('\n========== [语音识别] 发送给七牛 ASR 的数据 ==========');
    console.log(JSON.stringify({
      model: fb_config.model,
      url: fb_config.baseUrl + '/audio/transcriptions',
      fileName: fb_originalName,
      mimeType: req.file.mimetype,
      size: req.file.size,
      language: fb_language || 'auto'
    }, null, 2));
    console.log('=====================================================\n');

    const fb_upstream = await fetch(fb_config.baseUrl + '/audio/transcriptions', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + fb_config.apiKey
      },
      body: fb_formData,
      signal: AbortSignal.timeout(120000)
    });

    const fb_text = await fb_upstream.text();

    console.log('\n========== [语音识别] 接收自七牛 ASR 的数据 ==========');
    console.log(fb_text);
    console.log('=====================================================\n');

    if (!fb_upstream.ok) {
      res.json({
        code: 1,
        msg: fb_mapSpeechError(fb_upstream.status, fb_text),
        data: null
      });
      return;
    }

    let fb_json = null;
    try {
      fb_json = JSON.parse(fb_text);
    } catch (fb_parseErr) {
      res.json({ code: 1, msg: '语音识别返回的数据格式无法解析，请稍后重试。', data: null });
      return;
    }

    const fb_resultText = typeof fb_json.text === 'string' ? fb_json.text.trim() : '';

    if (!fb_resultText) {
      res.json({
        code: 1,
        msg: '没有识别到有效语音内容，请换一段语音或检查录音音量后重试。',
        data: null
      });
      return;
    }

    res.json({
      code: 0,
      msg: '语音识别成功',
      data: {
        text: fb_resultText,
        provider: 'qiniu',
        providerLabel: '七牛云',
        model: fb_config.model,
        usage: fb_json.usage || null,
        audio: {
          name: fb_originalName,
          type: req.file.mimetype,
          size: req.file.size
        }
      }
    });
  } catch (fb_err) {
    console.error('语音识别失败：', fb_err.message);
    res.json({
      code: 1,
      msg: fb_err.name === 'TimeoutError'
        ? '语音识别超时，请稍后重试。'
        : '调用七牛语音识别接口失败，请检查网络或后端日志。',
      data: null
    });
  }
}

module.exports = { fb_transcribeSpeech };
