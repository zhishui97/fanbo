// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：backend/controllers/dbController.js —— 数据库连接测试控制器（SQLite）

const path = require('path');
const { DatabaseSync } = require('node:sqlite');

// backend 根目录（.env 中的相对路径以此为基准）
const fb_backendRoot = path.join(__dirname, '..');

// 解析数据库文件路径：优先取请求传入值，留空时用 .env 的 DB_FILE
function fb_resolveDbFile(fb_input) {
  const fb_file = (fb_input && String(fb_input).trim()) || process.env.DB_FILE || './fb_database.db';
  return path.isAbsolute(fb_file) ? fb_file : path.join(fb_backendRoot, fb_file);
}

// POST /api/db-test：测试 SQLite 数据库连接
function fb_dbTest(req, res) {
  const fb_file = fb_resolveDbFile(req.body && req.body.dbFile);
  let fb_db = null;

  try {
    fb_db = new DatabaseSync(fb_file);
    const fb_versionRow = fb_db.prepare('SELECT sqlite_version() AS version').get();
    const fb_tableRow = fb_db
      .prepare("SELECT COUNT(*) AS total FROM sqlite_master WHERE type = 'table'")
      .get();

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        driver: 'SQLite',
        version: fb_versionRow.version,
        file: fb_file,
        tables: fb_tableRow.total
      }
    });
  } catch (fb_err) {
    res.json({
      code: 1,
      msg: '数据库连接失败：' + fb_err.message,
      data: null
    });
  } finally {
    if (fb_db) {
      try {
        fb_db.close();
      } catch (fb_closeErr) {
        // 关闭失败不影响本次结果，仅记录日志
        console.error('关闭数据库连接出错：', fb_closeErr);
      }
    }
  }
}

module.exports = { fb_dbTest };
