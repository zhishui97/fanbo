// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：backend/controllers/galleryController.js —— 科技图集控制器

const { fb_getAllGallery } = require('../models/galleryModel');

// 功能：GET /api/gallery，返回全部图文数据（按创建时间倒序）
function fb_galleryList(req, res) {
  try {
    const fb_list = fb_getAllGallery();

    res.json({
      code: 0,
      msg: '获取图文列表成功',
      data: {
        total: fb_list.length,
        list: fb_list
      }
    });
  } catch (fb_err) {
    console.error('查询图文列表失败：', fb_err);
    res.json({
      code: 1,
      msg: '获取图文列表失败：' + fb_err.message,
      data: null
    });
  }
}

module.exports = { fb_galleryList };
