// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/app.js —— Express 应用入口

const path = require('path');
const express = require('express');
const cors = require('cors');

// 读取本地环境变量（端口、数据库文件路径）
require('dotenv').config({ path: path.join(__dirname, '.env') });

const fb_apiRouter = require('./routes/api');
const { fb_initNewsTable } = require('./models/newsModel');
const { fb_initGalleryTable } = require('./models/galleryModel');
const { fb_initKnowledgeTables } = require('./models/knowledgeModel');
const { fb_seedKnowledgeSamples } = require('./services/knowledgeService');

const fb_app = express();
const fb_port = Number(process.env.PORT) || 8314;

// 启动时确保 fb_news 表和测试数据存在；已有数据时不会重复插入
try {
  fb_initNewsTable();
  console.log('新闻数据表已就绪：fb_news');
} catch (fb_err) {
  console.error('初始化新闻数据表失败：', fb_err);
}

try {
  fb_initGalleryTable();
  console.log('图集数据表已就绪：fb_gallery');
} catch (fb_err) {
  console.error('初始化图集数据表失败：', fb_err);
}

try {
  fb_initKnowledgeTables();
  console.log('知识库数据表已就绪：fb_knowledge_files / fb_knowledge_chunks');
} catch (fb_err) {
  console.error('初始化知识库数据表失败：', fb_err);
}

// 课程作业：开放全部跨域访问
fb_app.use(cors());
// 解析 JSON 请求体
fb_app.use(express.json());
// 托管 frontend/ 静态资源
fb_app.use(express.static(path.join(__dirname, '..', 'frontend')));
// 所有接口统一以 /api 为前缀
fb_app.use('/api', fb_apiRouter);

// 未匹配的 /api 请求统一返回 JSON 404
fb_app.use('/api', (req, res) => {
  res.status(404).json({ code: 404, msg: '接口不存在', data: null });
});

// 统一错误处理：返回 JSON，避免前端拿到 HTML 报错页
fb_app.use((err, req, res, next) => {
  console.error('服务器错误：', err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

// 直接运行本文件时先初始化样例知识库，再监听端口
if (require.main === module) {
  fb_seedKnowledgeSamples()
    .then(function (fb_seedResult) {
      if (fb_seedResult && fb_seedResult.seeded > 0) {
        console.log('知识库样例文件已入库：' + fb_seedResult.seeded + ' 个');
      }
    })
    .catch(function (fb_err) {
      console.error('初始化样例知识库失败：', fb_err);
    })
    .finally(function () {
      fb_app.listen(fb_port, () => {
        console.log(`Server running at http://localhost:${fb_port}`);
        console.log(`健康检查：http://localhost:${fb_port}/api/health`);
        console.log(`新闻接口：http://localhost:${fb_port}/api/news`);
        console.log(`图集接口：http://localhost:${fb_port}/api/gallery`);
        console.log(`聊天接口：http://localhost:${fb_port}/api/chat`);
        console.log(`知识库接口：http://localhost:${fb_port}/api/knowledge`);
        console.log(`RAG 问答接口：http://localhost:${fb_port}/api/rag/chat`);
        console.log(`图像识别接口：http://localhost:${fb_port}/api/vision`);
        console.log(`语音识别接口：http://localhost:${fb_port}/api/speech`);
      });
    });
}

module.exports = fb_app;
