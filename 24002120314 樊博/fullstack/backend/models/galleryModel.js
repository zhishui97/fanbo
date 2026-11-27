// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：backend/models/galleryModel.js —— 科技图集数据模型（SQLite）

const path = require('path');
const { DatabaseSync } = require('node:sqlite');

// backend 根目录（.env 中的相对路径以此为基准）
const fb_backendRoot = path.join(__dirname, '..');

// 功能：解析 SQLite 数据库文件路径，优先读取 .env 中的 DB_FILE
function fb_resolveDbFile() {
  const fb_file = process.env.DB_FILE || './fb_database.db';
  return path.isAbsolute(fb_file) ? fb_file : path.join(fb_backendRoot, fb_file);
}

// 功能：打开 SQLite 数据库连接，由调用方负责关闭
function fb_openDb() {
  return new DatabaseSync(fb_resolveDbFile());
}

// 功能：提供 8 条科技图集测试数据，字段与 fb_gallery 表保持一致
const fb_gallerySeed = [
  {
    title: '实验室里的 AI 推理集群',
    description: '研发团队在机房调试新一代推理集群，通过液冷与智能调度降低单位算力能耗。',
    img_url: 'images/gallery/gallery-01.svg',
    category: '人工智能',
    create_time: '2026-11-20 09:10:00'
  },
  {
    title: '8 英寸硅基光电子晶圆',
    description: '中试线上的晶圆正在进行光刻与检测，硅基光电子芯片可将电信号转换为高速光信号。',
    img_url: 'images/gallery/gallery-02.svg',
    category: '芯片制造',
    create_time: '2026-11-19 16:35:00'
  },
  {
    title: '汽车工厂里的人形机器人',
    description: '人形机器人在总装车间完成物料搬运实训，工程师正在记录每一次抓取的成功率与节拍。',
    img_url: 'images/gallery/gallery-03.svg',
    category: '机器人',
    create_time: '2026-11-18 10:20:00'
  },
  {
    title: '量子计算低温实验平台',
    description: '稀释制冷机内部的多层线路将量子芯片冷却到接近绝对零度，为稳定运行提供环境。',
    img_url: 'images/gallery/gallery-04.svg',
    category: '量子计算',
    create_time: '2026-11-17 14:05:00'
  },
  {
    title: '模块化数据中心机房',
    description: '机柜按模块化方式部署，配合液冷背板与能耗监测系统，可根据业务负载弹性扩容。',
    img_url: 'images/gallery/gallery-05.svg',
    category: '数据中心',
    create_time: '2026-11-16 08:50:00'
  },
  {
    title: '低轨卫星互联网在轨测试',
    description: '测试团队通过地面站跟踪低轨卫星，验证星间链路与终端切换时的网络稳定性。',
    img_url: 'images/gallery/gallery-06.svg',
    category: '航天科技',
    create_time: '2026-11-15 19:30:00'
  },
  {
    title: '钙钛矿光伏组件生产线',
    description: '新型光伏组件在自动化产线上完成涂布、封装与功率检测，转换效率持续提升。',
    img_url: 'images/gallery/gallery-07.svg',
    category: '新能源',
    create_time: '2026-11-14 11:15:00'
  },
  {
    title: '开发者大会现场',
    description: '开发者围绕类型系统、内存安全与 AI 辅助编程展开交流，现场演示了多个开源项目。',
    img_url: 'images/gallery/gallery-08.svg',
    category: '开发者',
    create_time: '2026-11-13 15:40:00'
  }
];

// 功能：创建 fb_gallery 表；表为空时写入测试数据，保证新机器首次运行也有数据
function fb_initGalleryTable() {
  const fb_db = fb_openDb();

  try {
    fb_db.exec(`
      CREATE TABLE IF NOT EXISTS fb_gallery (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        description TEXT NOT NULL,
        img_url TEXT NOT NULL,
        category TEXT NOT NULL,
        create_time TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS fb_idx_gallery_create_time
        ON fb_gallery (create_time DESC);
    `);

    const fb_countRow = fb_db.prepare('SELECT COUNT(*) AS total FROM fb_gallery').get();
    if (fb_countRow.total > 0) {
      return;
    }

    const fb_insert = fb_db.prepare(`
      INSERT INTO fb_gallery (title, description, img_url, category, create_time)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const fb_item of fb_gallerySeed) {
      fb_insert.run(
        fb_item.title,
        fb_item.description,
        fb_item.img_url,
        fb_item.category,
        fb_item.create_time
      );
    }
  } finally {
    fb_db.close();
  }
}

// 功能：查询全部图文数据，按创建时间倒序返回（时间相同再按 id 倒序）
function fb_getAllGallery() {
  const fb_db = fb_openDb();

  try {
    return fb_db.prepare(`
      SELECT id, title, description, img_url, category, create_time
      FROM fb_gallery
      ORDER BY create_time DESC, id DESC
    `).all();
  } finally {
    fb_db.close();
  }
}

module.exports = { fb_initGalleryTable, fb_getAllGallery };
