// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/middlewares/knowledgeUpload.js —— 知识库文件上传中间件

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');

const fb_uploadDir = path.join(__dirname, '..', 'uploads', 'knowledge');
const fb_allowedExtensions = new Set(['.txt', '.pdf', '.doc', '.docx', '.ppt', '.pptx']);

fs.mkdirSync(fb_uploadDir, { recursive: true });

const fb_storage = multer.diskStorage({
  // 功能：指定知识库文件保存目录
  destination: function (req, file, fb_cb) {
    fb_cb(null, fb_uploadDir);
  },
  // 功能：生成随机存储文件名，保留原始扩展名
  filename: function (req, file, fb_cb) {
    const fb_ext = path.extname(file.originalname).toLowerCase();
    fb_cb(null, Date.now() + '-' + crypto.randomUUID() + fb_ext);
  }
});

// 功能：只允许 TXT / PDF / DOC / DOCX / PPT / PPTX
function fb_fileFilter(req, file, fb_cb) {
  const fb_ext = path.extname(file.originalname).toLowerCase();

  if (!fb_allowedExtensions.has(fb_ext)) {
    fb_cb(new Error('不支持的文件格式，仅支持 TXT / PDF / DOC / DOCX / PPT / PPTX。'));
    return;
  }

  fb_cb(null, true);
}

module.exports = multer({
  storage: fb_storage,
  fileFilter: fb_fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1
  }
});
