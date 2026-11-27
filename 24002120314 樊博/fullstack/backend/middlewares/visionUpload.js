// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-27 | 大模型：deepseek-flash
// 文件：backend/middlewares/visionUpload.js —— 图像识别图片上传中间件

const multer = require('multer');

const fb_allowedMimeTypes = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/bmp'
]);

// 功能：只允许常见图片格式，图片保存在内存中，不写入磁盘
function fb_imageFilter(req, file, fb_cb) {
  if (!fb_allowedMimeTypes.has(file.mimetype)) {
    fb_cb(new Error('仅支持 JPG / PNG / WebP / GIF / BMP 图片。'));
    return;
  }

  fb_cb(null, true);
}

module.exports = multer({
  storage: multer.memoryStorage(),
  fileFilter: fb_imageFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  }
});
