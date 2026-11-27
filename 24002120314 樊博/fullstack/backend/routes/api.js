// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/routes/api.js —— /api 路由汇总

const express = require('express');
const { fb_health } = require('../controllers/healthController');
const { fb_dbTest } = require('../controllers/dbController');
const { fb_newsList } = require('../controllers/newsController');
const { fb_galleryList } = require('../controllers/galleryController');
const { fb_chat } = require('../controllers/chatController');
const {
  fb_listKnowledge,
  fb_uploadKnowledge,
  fb_getKnowledgeFileChunks,
  fb_deleteKnowledgeFile
} = require('../controllers/knowledgeController');
const { fb_ragChat } = require('../controllers/ragController');
const { fb_describeImage } = require('../controllers/visionController');
const { fb_transcribeSpeech } = require('../controllers/speechController');
const fb_knowledgeUpload = require('../middlewares/knowledgeUpload');
const fb_visionUpload = require('../middlewares/visionUpload');
const fb_speechUpload = require('../middlewares/speechUpload');

const fb_router = express.Router();

// GET /api/health：服务健康检查
fb_router.get('/health', fb_health);

// POST /api/db-test：数据库连接测试（SQLite）
fb_router.post('/db-test', fb_dbTest);

// GET /api/news：科技新闻列表（按发布时间倒序）
fb_router.get('/news', fb_newsList);

// GET /api/gallery：科技图集列表（按创建时间倒序）
fb_router.get('/gallery', fb_galleryList);

// POST /api/chat：AI 聊天 / 在线客服，后端带 Key 转发给大模型
fb_router.post('/chat', fb_chat);

// GET /api/knowledge：知识库文件列表与统计
fb_router.get('/knowledge', fb_listKnowledge);

// POST /api/knowledge/upload：上传知识库文件（multipart/form-data，字段名 file）
fb_router.post('/knowledge/upload', function (req, res, next) {
  fb_knowledgeUpload.single('file')(req, res, function (fb_err) {
    if (fb_err) {
      let fb_msg = fb_err.message || '文件上传失败。';
      if (fb_err.code === 'LIMIT_FILE_SIZE') {
        fb_msg = '文件超过 10MB 限制。';
      }
      res.json({ code: 400, msg: fb_msg, data: null });
      return;
    }
    next();
  });
}, fb_uploadKnowledge);

// GET /api/knowledge/:id/chunks：查看某个文件的解析片段
fb_router.get('/knowledge/:id/chunks', fb_getKnowledgeFileChunks);

// DELETE /api/knowledge/:id：删除知识库文件
fb_router.delete('/knowledge/:id', fb_deleteKnowledgeFile);

// POST /api/rag/chat：基于知识库的 RAG 问答
fb_router.post('/rag/chat', fb_ragChat);

// POST /api/vision：上传图片，调用视觉模型返回中文描述
fb_router.post('/vision', function (req, res, next) {
  fb_visionUpload.single('image')(req, res, function (fb_err) {
    if (fb_err) {
      let fb_msg = fb_err.message || '图片上传失败。';
      if (fb_err.code === 'LIMIT_FILE_SIZE') {
        fb_msg = '图片超过 10MB 限制。';
      }
      res.json({ code: 400, msg: fb_msg, data: null });
      return;
    }
    next();
  });
}, fb_describeImage);

// POST /api/speech：上传或录制语音，调用七牛 Qwen-Audio ASR 返回文字
fb_router.post('/speech', function (req, res, next) {
  fb_speechUpload.single('audio')(req, res, function (fb_err) {
    if (fb_err) {
      let fb_msg = fb_err.message || '音频上传失败。';
      if (fb_err.code === 'LIMIT_FILE_SIZE') {
        fb_msg = '音频超过 25MB 限制。';
      }
      res.json({ code: 400, msg: fb_msg, data: null });
      return;
    }
    next();
  });
}, fb_transcribeSpeech);

module.exports = fb_router;
