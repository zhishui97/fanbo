<!-- 姓名：樊博 | 学号：24002120314 | 时间：2026-11-20 | 大模型：deepseek-flash -->

# fb_database.md —— 数据库记录（只追加，不覆盖）

> 数据库：SQLite（Node.js 内置 `node:sqlite`）
> 数据库文件：`backend/fb_database.db`，路径由 `backend/.env` 的 `DB_FILE` 指定。
> 以下 SQL 按执行顺序记录，仅凭本文件即可在新机器上重建数据库。
> 说明：后端启动时会自动建表；`fb_news` 为空时自动写入下面的 8 条测试数据。

---

## 2026-11-20 14:42 | 创建 fb_news 表并插入测试数据

### 1. 建表与索引

```sql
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
```

### 2. 插入 8 条科技新闻测试数据

```sql
INSERT INTO fb_news (title, summary, content, source, publish_time, cover_img) VALUES
('国产大模型推理成本再降三成，云厂商跟进调整价格', '模型压缩与推理调度持续优化，企业调用大模型的门槛进一步降低，多个行业开始把 AI 能力嵌入日常业务。', '记者从多家云服务商获悉，新一轮推理优化方案已经上线，单位 Token 成本较上一季度下降约三成。业内认为，成本下降将推动大模型从试点走向规模化落地，制造、金融和医疗成为订单增长最快的领域。', '科技日报', '2026-11-19 09:20:00', 'images/news/news-01.svg'),
('我国首条 8 英寸硅基光电子芯片中试线通线', '中试线覆盖设计、流片、封装与测试环节，将为高速光互连、数据中心和智能传感提供关键器件支撑。', '该中试线由高校、科研院所与企业联合建设，重点解决硅基光电子芯片在良率、封装和测试方面的工程化难题。相关负责人表示，平台将面向产业链开放，缩短从实验室样品到量产产品的周期。', '新华社', '2026-11-18 15:40:00', 'images/news/news-02.svg'),
('开源社区发布新一代分布式数据库，主打混合负载场景', '新版本在事务处理与分析查询之间取得更好平衡，支持弹性扩缩容和跨地域容灾，已有多家企业参与测试。', '该项目采用计算存储分离架构，通过智能路由把在线事务与实时分析分流到不同执行引擎。社区负责人介绍，新版本在多租户隔离和故障自愈方面进行了重点改进，后续将完善生态工具链。', 'InfoQ', '2026-11-17 11:05:00', 'images/news/news-03.svg'),
('人形机器人进入汽车工厂实训，重复工位效率明显提升', '在总装与物料搬运环节，人形机器人完成多轮连续作业测试，工厂计划扩大试点范围。', '试点团队为机器人搭建了数字孪生训练环境，使其能够适应不同车型和工位变化。现场数据显示，机器人在重复搬运任务中的节拍稳定性已接近人工水平，但在复杂装配和异常处理上仍需人工协助。', '澎湃新闻', '2026-11-16 08:30:00', 'images/news/news-04.svg'),
('量子计算云平台开放千比特级模拟服务', '科研团队将大规模量子线路模拟能力搬到云端，高校和中小企业可按需申请算力，用于算法验证与教学实验。', '平台提供可视化线路编辑、噪声模拟和结果分析工具，并针对不同硬件架构提供多种模拟后端。团队表示，开放模拟服务有助于降低量子计算研究门槛，也为真实量子硬件的任务调度积累经验。', '中国新闻网', '2026-11-14 17:10:00', 'images/news/news-05.svg'),
('端侧 AI 芯片出货量创新高，手机厂商加速布局', '新一代端侧芯片强化了图像、语音和本地大模型推理能力，隐私保护与低时延成为主要卖点。', '多家手机厂商在新机中引入独立 AI 处理单元，把照片编辑、实时翻译和语音助手等能力放到本地运行。分析机构预计，随着模型压缩技术成熟，端侧 AI 将成为中高端手机的标配。', 'IT之家', '2026-11-13 10:00:00', 'images/news/news-06.svg'),
('数据要素流通新指引发布，强调安全合规与权责清晰', '新指引对数据登记、授权运营和收益分配提出更细要求，鼓励在可信环境中开展跨行业数据合作。', '业内人士认为，指引有助于解决数据不敢流、不愿流的问题。下一步，多地公共数据平台将开展授权运营试点，通过隐私计算和区块链存证等技术保障数据使用全过程可追溯。', '经济日报', '2026-11-12 14:25:00', 'images/news/news-07.svg'),
('开发者调查报告：TypeScript 与 Rust 使用率继续上升', '调查显示，类型系统和内存安全成为开发者选择技术栈的重要因素，AI 辅助编程工具的普及率也明显提高。', '报告覆盖全球数万名开发者，前端项目中 TypeScript 的采用率继续保持领先，系统级开发领域 Rust 的关注度持续升温。同时，越来越多团队把 AI 代码助手纳入日常评审流程，但代码质量和安全审查仍是重点。', '36氪', '2026-11-10 09:45:00', 'images/news/news-08.svg');
```

### 3. 验证查询

```sql
-- 应返回 8
SELECT COUNT(*) AS total FROM fb_news;

-- 应按发布时间倒序返回新闻
SELECT id, title, source, publish_time FROM fb_news ORDER BY publish_time DESC;
```

---

## 2026-11-20 14:53 | 创建 fb_gallery 表并插入测试数据

### 1. 建表与索引

```sql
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
```

### 2. 插入 8 条图文测试数据

```sql
INSERT INTO fb_gallery (title, description, img_url, category, create_time) VALUES
('实验室里的 AI 推理集群', '研发团队在机房调试新一代推理集群，通过液冷与智能调度降低单位算力能耗。', 'images/gallery/gallery-01.svg', '人工智能', '2026-11-20 09:10:00'),
('8 英寸硅基光电子晶圆', '中试线上的晶圆正在进行光刻与检测，硅基光电子芯片可将电信号转换为高速光信号。', 'images/gallery/gallery-02.svg', '芯片制造', '2026-11-19 16:35:00'),
('汽车工厂里的人形机器人', '人形机器人在总装车间完成物料搬运实训，工程师正在记录每一次抓取的成功率与节拍。', 'images/gallery/gallery-03.svg', '机器人', '2026-11-18 10:20:00'),
('量子计算低温实验平台', '稀释制冷机内部的多层线路将量子芯片冷却到接近绝对零度，为稳定运行提供环境。', 'images/gallery/gallery-04.svg', '量子计算', '2026-11-17 14:05:00'),
('模块化数据中心机房', '机柜按模块化方式部署，配合液冷背板与能耗监测系统，可根据业务负载弹性扩容。', 'images/gallery/gallery-05.svg', '数据中心', '2026-11-16 08:50:00'),
('低轨卫星互联网在轨测试', '测试团队通过地面站跟踪低轨卫星，验证星间链路与终端切换时的网络稳定性。', 'images/gallery/gallery-06.svg', '航天科技', '2026-11-15 19:30:00'),
('钙钛矿光伏组件生产线', '新型光伏组件在自动化产线上完成涂布、封装与功率检测，转换效率持续提升。', 'images/gallery/gallery-07.svg', '新能源', '2026-11-14 11:15:00'),
('开发者大会现场', '开发者围绕类型系统、内存安全与 AI 辅助编程展开交流，现场演示了多个开源项目。', 'images/gallery/gallery-08.svg', '开发者', '2026-11-13 15:40:00');
```

### 3. 验证查询

```sql
-- 应返回 8
SELECT COUNT(*) AS total FROM fb_gallery;

-- 应按创建时间倒序返回图文数据
SELECT id, title, category, create_time FROM fb_gallery ORDER BY create_time DESC;
```

---

## 2026-11-25 14:52 | 创建知识库文件表与片段表（RAG）

### 1. 建表与索引

```sql
CREATE TABLE IF NOT EXISTS fb_knowledge_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  original_name TEXT NOT NULL,
  stored_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'processing',
  error_message TEXT NOT NULL DEFAULT '',
  chunk_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS fb_knowledge_chunks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  file_id INTEGER NOT NULL,
  chunk_index INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS fb_idx_knowledge_files_created
  ON fb_knowledge_files (created_at DESC);

CREATE INDEX IF NOT EXISTS fb_idx_knowledge_chunks_file
  ON fb_knowledge_chunks (file_id);
```

### 2. 样例知识库文件

后端首次启动且 `fb_knowledge_files` 为空时，会自动读取并解析：

- `backend/knowledge-samples/科技资讯站客服FAQ.docx`
- `backend/knowledge-samples/中华美食街客服培训.pptx`

解析后的片段自动写入 `fb_knowledge_chunks`（当前为 4 段：DOCX 3 段 + PPTX 1 段），不需要手工 INSERT。保留样例文件和上面的表结构即可在新机器上重建知识库。

### 3. 验证查询

```sql
-- 应返回 2 个样例文件
SELECT id, original_name, file_type, status, chunk_count
FROM fb_knowledge_files
ORDER BY id ASC;

-- 应返回 4 个片段
SELECT COUNT(*) AS total FROM fb_knowledge_chunks;
```
