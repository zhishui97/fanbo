// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-27 | 大模型：deepseek-flash
// 文件：backend/utils/uploadName.js —— 修正 multipart 上传中文文件名乱码

const iconv = require('iconv-lite');

// 功能：修正浏览器上传中文文件名时的 UTF-8 / GBK → latin1 乱码
function fb_decodeUploadName(fb_name) {
  const fb_text = String(fb_name || '').trim();

  if (!fb_text) {
    return '未命名文件';
  }

  const fb_hasChinese = function (fb_value) {
    return /[一-鿿]/.test(fb_value);
  };

  if (fb_hasChinese(fb_text) || !/[^\x00-\x7F]/.test(fb_text)) {
    return fb_text;
  }

  const fb_bytes = Buffer.from(fb_text, 'latin1');
  const fb_utf8 = fb_bytes.toString('utf8');

  if (fb_hasChinese(fb_utf8) && !fb_utf8.includes('�')) {
    return fb_utf8;
  }

  try {
    const fb_gbk = iconv.decode(fb_bytes, 'gbk');
    if (fb_hasChinese(fb_gbk) && !fb_gbk.includes('�')) {
      return fb_gbk;
    }
  } catch (fb_err) {
    // 解码失败时保留原文件名
  }

  return fb_text;
}

module.exports = { fb_decodeUploadName };
