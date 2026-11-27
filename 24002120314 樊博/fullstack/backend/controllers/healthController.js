// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：backend/controllers/healthController.js —— 健康检查控制器

// GET /api/health：返回服务运行状态
function fb_health(req, res) {
  res.json({
    code: 0,
    msg: 'ok',
    data: {
      status: 'running',
      port: Number(process.env.PORT) || 8314,
      time: new Date().toISOString()
    }
  });
}

module.exports = { fb_health };
