// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：backend/models/newsModel.js —— 科技新闻数据模型（SQLite）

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

// 功能：提供 8 条科技新闻测试数据，字段与 fb_news 表保持一致
const fb_newsSeed = [
  {
    title: '国产大模型推理成本再降三成，云厂商跟进调整价格',
    summary: '模型压缩与推理调度持续优化，企业调用大模型的门槛进一步降低，多个行业开始把 AI 能力嵌入日常业务。',
    content: '记者从多家云服务商获悉，新一轮推理优化方案已经上线，单位 Token 成本较上一季度下降约三成。业内认为，成本下降将推动大模型从试点走向规模化落地，制造、金融和医疗成为订单增长最快的领域。',
    source: '科技日报',
    publish_time: '2026-11-19 09:20:00',
    cover_img: 'images/news/news-01.svg'
  },
  {
    title: '我国首条 8 英寸硅基光电子芯片中试线通线',
    summary: '中试线覆盖设计、流片、封装与测试环节，将为高速光互连、数据中心和智能传感提供关键器件支撑。',
    content: '该中试线由高校、科研院所与企业联合建设，重点解决硅基光电子芯片在良率、封装和测试方面的工程化难题。相关负责人表示，平台将面向产业链开放，缩短从实验室样品到量产产品的周期。',
    source: '新华社',
    publish_time: '2026-11-18 15:40:00',
    cover_img: 'images/news/news-02.svg'
  },
  {
    title: '开源社区发布新一代分布式数据库，主打混合负载场景',
    summary: '新版本在事务处理与分析查询之间取得更好平衡，支持弹性扩缩容和跨地域容灾，已有多家企业参与测试。',
    content: '该项目采用计算存储分离架构，通过智能路由把在线事务与实时分析分流到不同执行引擎。社区负责人介绍，新版本在多租户隔离和故障自愈方面进行了重点改进，后续将完善生态工具链。',
    source: 'InfoQ',
    publish_time: '2026-11-17 11:05:00',
    cover_img: 'images/news/news-03.svg'
  },
  {
    title: '人形机器人进入汽车工厂实训，重复工位效率明显提升',
    summary: '在总装与物料搬运环节，人形机器人完成多轮连续作业测试，工厂计划扩大试点范围。',
    content: '试点团队为机器人搭建了数字孪生训练环境，使其能够适应不同车型和工位变化。现场数据显示，机器人在重复搬运任务中的节拍稳定性已接近人工水平，但在复杂装配和异常处理上仍需人工协助。',
    source: '澎湃新闻',
    publish_time: '2026-11-16 08:30:00',
    cover_img: 'images/news/news-04.svg'
  },
  {
    title: '量子计算云平台开放千比特级模拟服务',
    summary: '科研团队将大规模量子线路模拟能力搬到云端，高校和中小企业可按需申请算力，用于算法验证与教学实验。',
    content: '平台提供可视化线路编辑、噪声模拟和结果分析工具，并针对不同硬件架构提供多种模拟后端。团队表示，开放模拟服务有助于降低量子计算研究门槛，也为真实量子硬件的任务调度积累经验。',
    source: '中国新闻网',
    publish_time: '2026-11-14 17:10:00',
    cover_img: 'images/news/news-05.svg'
  },
  {
    title: '端侧 AI 芯片出货量创新高，手机厂商加速布局',
    summary: '新一代端侧芯片强化了图像、语音和本地大模型推理能力，隐私保护与低时延成为主要卖点。',
    content: '多家手机厂商在新机中引入独立 AI 处理单元，把照片编辑、实时翻译和语音助手等能力放到本地运行。分析机构预计，随着模型压缩技术成熟，端侧 AI 将成为中高端手机的标配。',
    source: 'IT之家',
    publish_time: '2026-11-13 10:00:00',
    cover_img: 'images/news/news-06.svg'
  },
  {
    title: '数据要素流通新指引发布，强调安全合规与权责清晰',
    summary: '新指引对数据登记、授权运营和收益分配提出更细要求，鼓励在可信环境中开展跨行业数据合作。',
    content: '业内人士认为，指引有助于解决数据不敢流、不愿流的问题。下一步，多地公共数据平台将开展授权运营试点，通过隐私计算和区块链存证等技术保障数据使用全过程可追溯。',
    source: '经济日报',
    publish_time: '2026-11-12 14:25:00',
    cover_img: 'images/news/news-07.svg'
  },
  {
    title: '开发者调查报告：TypeScript 与 Rust 使用率继续上升',
    summary: '调查显示，类型系统和内存安全成为开发者选择技术栈的重要因素，AI 辅助编程工具的普及率也明显提高。',
    content: '报告覆盖全球数万名开发者，前端项目中 TypeScript 的采用率继续保持领先，系统级开发领域 Rust 的关注度持续升温。同时，越来越多团队把 AI 代码助手纳入日常评审流程，但代码质量和安全审查仍是重点。',
    source: '36氪',
    publish_time: '2026-11-10 09:45:00',
    cover_img: 'images/news/news-08.svg'
  }
];

// 功能：创建 fb_news 表；表为空时写入测试数据，保证新机器首次运行也有数据
function fb_initNewsTable() {
  const fb_db = fb_openDb();

  try {
    fb_db.exec(`
      CREATE TABLE IF NOT EXISTS fb_news (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        content TEXT NOT NULL,
        source TEXT NOT NULL,
        publish_time TEXT NOT NULL,
        cover_img TEXT NOT NULL DEFAULT ''
      );

      CREATE INDEX IF NOT EXISTS fb_idx_news_publish_time
        ON fb_news (publish_time DESC);
    `);

    const fb_countRow = fb_db.prepare('SELECT COUNT(*) AS total FROM fb_news').get();
    if (fb_countRow.total > 0) {
      return;
    }

    const fb_insert = fb_db.prepare(`
      INSERT INTO fb_news (title, summary, content, source, publish_time, cover_img)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    for (const fb_item of fb_newsSeed) {
      fb_insert.run(
        fb_item.title,
        fb_item.summary,
        fb_item.content,
        fb_item.source,
        fb_item.publish_time,
        fb_item.cover_img
      );
    }
  } finally {
    fb_db.close();
  }
}

// 功能：查询全部新闻，按发布时间倒序返回（时间相同再按 id 倒序）
function fb_getAllNews() {
  const fb_db = fb_openDb();

  try {
    return fb_db.prepare(`
      SELECT id, title, summary, content, source, publish_time, cover_img
      FROM fb_news
      ORDER BY publish_time DESC, id DESC
    `).all();
  } finally {
    fb_db.close();
  }
}

module.exports = { fb_initNewsTable, fb_getAllNews };
