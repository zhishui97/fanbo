// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-27 | 大模型：deepseek-flash
// 文件：backend/middlewares/speechUpload.js —— 语音识别音频上传中间件

const path = require('path');
const multer = require('multer');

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

// 功能：只允许常见音频格式，音频保存在内存中，不写入磁盘
function fb_audioFilter(req, file, fb_cb) {
  const fb_ext = path.extname(file.originalname).toLowerCase();
  const fb_typeOk = fb_allowedMimeTypes.has(file.mimetype);
  const fb_extOk = fb_allowedExtensions.has(fb_ext);

  if (!fb_typeOk && !fb_extOk) {
    fb_cb(new Error('仅支持 WAV / MP3 / M4A / WebM / OGG / FLAC 音频。'));
    return;
  }

  fb_cb(null, true);
}

module.exports = multer({
  storage: multer.memoryStorage(),
  fileFilter: fb_audioFilter,
  limits: {
    fileSize: 25 * 1024 * 1024,
    files: 1
  }
});
