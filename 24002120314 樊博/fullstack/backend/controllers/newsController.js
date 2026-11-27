// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：backend/controllers/newsController.js —— 科技新闻控制器

const { fb_getAllNews } = require('../models/newsModel');

// 功能：GET /api/news，返回全部新闻（按发布时间倒序）
function fb_newsList(req, res) {
  try {
    const fb_list = fb_getAllNews();

    res.json({
      code: 0,
      msg: '获取新闻列表成功',
      data: {
        total: fb_list.length,
        list: fb_list
      }
    });
  } catch (fb_err) {
    console.error('查询新闻列表失败：', fb_err);
    res.json({
      code: 1,
      msg: '获取新闻列表失败：' + fb_err.message,
      data: null
    });
  }
}

module.exports = { fb_newsList };
