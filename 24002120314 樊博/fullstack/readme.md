# 科技资讯站 · 全栈项目

- 学号：24002120314
- 姓名：樊博
- 项目类别：自选
- 技术栈：原生 HTML / CSS / JavaScript + Node.js 24 + Express + SQLite（Node 内置 `node:sqlite`）+ 硅基流动 / 七牛云大模型 + 本地知识库 RAG + 视觉大模型 + 语音识别
- 后端端口：8314（学号后三位 314）

## 目录结构

```
后端/
├── AGENTS.md              # AI 开发规则
├── fanbo_prompt.md        # AI 提示词记录（只追加）
├── readme.md
├── frontend/              # 静态前端
│   ├── index.html         # 项目首页（导航 + canvas 动画）
│   ├── database.html      # 数据库连接测试页
│   ├── news.html          # 科技新闻列表页
│   ├── gallery.html       # 科技图集列表页
│   ├── chat.html          # AI 聊天页（硅基流动）
│   ├── service.html       # 中华美食街在线客服页（七牛云）
│   ├── knowledge.html     # 知识库文件上传与管理（RAG）
│   ├── rag.html           # 基于知识库的 RAG 问答
│   ├── vision.html        # 图像识别（上传图片返回中文描述）
│   ├── speech.html        # 语音识别（上传或录制语音转文字）
│   ├── guide.html         # 项目总览 / 操作流程 / 实测截图 / 综合检测
│   ├── css/               # style.css / database.css / news.css / gallery.css / chat.css / knowledge.css / rag.css / vision.css / speech.css / guide.css
│   ├── js/                # index.js / database.js / news.js / gallery.js / chat.js / knowledge.js / rag.js / vision.js / speech.js
│   ├── images/news/       # 新闻封面 SVG（本地资源）
│   ├── images/gallery/    # 图集插图 SVG（本地资源）
│   ├── images/guide/      # 10 张 1280px 实测截图（guide.html 使用）
│   └── fonts/             # iconfont 图标（如有）
└── backend/               # Express 后端
    ├── app.js             # 应用入口
    ├── .env               # 本地环境变量（不提交 git）
    ├── fb_database.md     # 建表与测试数据 SQL 记录
    ├── fb_interface.md    # 接口记录
    ├── fb_llm_test.md     # LLM 应用验收记录（客服 5 问 / 任务一至三 / 答辩）
    ├── knowledge-samples/ # 2 个样例知识库文件（DOCX + PPTX）与格式测试文件
    ├── uploads/knowledge/ # 运行时上传目录（已 gitignore）
    ├── routes/            # 路由
    ├── controllers/       # 控制器
    ├── services/          # 大模型调用、知识库解析与检索
    ├── middlewares/       # Multer 上传中间件
    └── models/            # 数据模型
```

## 本地启动

1. 安装依赖（在 `backend/` 目录下）：`npm install`（首次启动 bat 时会自动补齐）
2. 启动服务：双击根目录 `start.bat`（自动进入 `backend/`、执行 `npm run dev`，并在 2 秒后自动打开浏览器）
3. 如果浏览器没有自动打开，手动访问首页：<http://localhost:8314/>；请保持启动窗口开启，关闭窗口即停止服务
4. 新闻、图集、数据库、AI 聊天、在线客服、知识库、图像识别、语音识别、项目总览页面必须通过上面的地址访问，**不要直接双击对应的 HTML 文件**
5. 健康检查：<http://localhost:8314/api/health>

## 接口约定

统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，`code=0` 表示成功。

- `POST /api/db-test`：测试 SQLite 数据库文件是否可连接。
- `GET /api/news`：返回全部科技新闻，按发布时间倒序。
- `GET /api/gallery`：返回全部科技图集数据，按创建时间倒序。
- `POST /api/chat`：接收 `provider` 和 `messages` 数组，按平台转发给硅基流动或七牛云并返回 AI 回答。
- `GET /api/knowledge`：知识库文件列表与片段统计。
- `POST /api/knowledge/upload`：上传并解析知识库文件（multipart/form-data，字段名 `file`）。
- `GET /api/knowledge/:id/chunks`：查看某个文件的解析片段。
- `DELETE /api/knowledge/:id`：删除知识库文件、片段和物理文件。
- `POST /api/rag/chat`：检索知识片段并调用大模型进行 RAG 问答，返回答案和引用来源。
- `POST /api/vision`：上传图片，调用视觉模型返回中文描述（multipart/form-data，字段名 `image`）。
- `POST /api/speech`：上传或录制音频，调用七牛 Qwen-Audio-3.0-ASR-Flash 转写成文字（multipart/form-data，字段名 `audio`）。

## 大模型配置

在 `backend/.env` 中配置（`.env` 已加入 `.gitignore`，不要提交）：

```
SILICONFLOW_API_KEY=sk-你的硅基流动Key
SILICONFLOW_BASE_URL=https://api.siliconflow.cn/v1
SILICONFLOW_MODEL=deepseek-ai/DeepSeek-V4-Flash

QINIU_API_KEY=sk-你的七牛Key
QINIU_BASE_URL=https://api.qnaigc.com/v1
QINIU_MODEL=qiniu/conatus-free
QINIU_SPEECH_MODEL=qwen/qwen-audio-3.0-asr-flash

DEFAULT_LLM_PROVIDER=siliconflow

VISION_PROVIDER=siliconflow
SILICONFLOW_VISION_MODEL=Qwen/Qwen3-VL-8B-Instruct
```

Key 只保存在后端 `.env`，前端和接口响应里都不会出现。修改 `.env` 后需要重启后端服务（关闭 `start.bat` 窗口再重新双击）。

`POST /api/chat` 的 `provider` 可选 `siliconflow` / `qiniu`，不传时使用 `DEFAULT_LLM_PROVIDER`。AI 聊天页默认硅基流动，在线客服页默认七牛云；两个页面顶部都可以下拉切换平台，切换后保留对话历史。

## 在线客服（第 3 步）

- 页面：`service.html`，默认请求 `provider: "qiniu"`，模型为 `qiniu/conatus-free`；顶部下拉框可切到硅基流动演示客服人设。
- system 提示词只允许回答营业时间、招牌菜、配送范围三类问题，其他问题礼貌引导留言。
- 测试 5 个问题：营业时间？招牌菜有哪些？配送范围多大？（应回答）；写一段 Python 快排？今天天气怎么样？（应礼貌拒绝并引导留言）。
- 七牛免费模型首次使用需要完成实名认证；若页面提示 403，请到 <https://portal.qiniu.com/developer/user/identity> 完成认证；若提示 429，说明免费模型正在限流，请稍后重试。
- 完整的 system 提示词、5 问测试结果、任务一/二/三、答辩三问和报错速查见 [backend/fb_llm_test.md](backend/fb_llm_test.md)。

## 知识库 RAG

- **页面**：
  - `knowledge.html`：上传、解析、查看片段、删除知识库文件；
  - `rag.html`：输入问题，先检索知识片段，再交给大模型回答，回答下方可展开“引用来源”。
- **支持格式**：TXT、PDF、DOC、DOCX、PPT、PPTX；单个文件不超过 10MB。
- **解析依赖**：`mammoth`（DOCX）、`pdf-parse`（PDF）、`adm-zip` + XML（PPTX）、`word-extractor`（DOC）、`iconv-lite`（中文文件名）、`multer`（上传）。
- **样例知识库**：`backend/knowledge-samples/科技资讯站客服FAQ.docx` 和 `backend/knowledge-samples/中华美食街客服培训.pptx`。后端首次启动且知识库为空时自动导入并解析，当前为 2 个文件、4 个片段。
- **存储**：文件元数据和片段分别写入 `fb_knowledge_files`、`fb_knowledge_chunks`；上传文件保存在 `backend/uploads/knowledge/`（已 gitignore），样例文件保留在 `backend/knowledge-samples/`。
- **检索方式**：本地关键词相关度（中文二元组 + 英文/数字词），默认取 Top 5 片段，不依赖外部向量数据库；回答必须基于片段，找不到时明确提示“知识库中没有找到相关内容”。
- **控制台日志**：每次 RAG 问答，后端控制台会打印
  `[知识库问答] 发送给大模型的数据`（含 model、messages、temperature、max_tokens）和
  `[知识库问答] 接收自大模型的数据`（上游原始 JSON）；前端控制台会打印知识库问答请求和响应。日志不会打印 API Key。

使用流程：双击 `start.bat` → 首页点「知识库管理」上传文件（或使用自动导入的 2 个样例）→ 首页点「知识库问答」提问 → 展开回答下方的“引用来源”查看文件、片段序号和相关度。

## 图像识别

- **页面**：`vision.html`，拖拽或选择图片，点击「识别图片」，右侧显示中文描述和模型信息。
- **接口**：`POST /api/vision`，multipart/form-data，字段名 `image`。
- **支持格式**：JPG / PNG / WebP / GIF / BMP，单张不超过 10MB。
- **平台与模型**：复用已有的 `SILICONFLOW_API_KEY`；视觉模型由 `VISION_PROVIDER` 和 `SILICONFLOW_VISION_MODEL` 指定，当前为 `Qwen/Qwen3-VL-8B-Instruct`（原文本模型 `deepseek-ai/DeepSeek-V4-Flash` 不支持图片输入）。
- **图片处理**：Multer 内存存储，不写入磁盘；请求结束后释放。
- **控制台日志**：后端打印 `[图像识别] 发送给大模型的数据` 和 `[图像识别] 接收自大模型的数据`；图片 data URL 会显示为 `<图片 data URL: image/png, N base64 chars>` 占位，不会输出完整 base64，也不会输出 Key。
- **错误提示**：无图片、格式不支持、超过 10MB、Key 无效或视觉模型不可用时，页面显示红色友好提示。

## 语音识别

- **页面**：`speech.html`，支持上传音频或使用浏览器麦克风录音；顶部可选择自动识别 / 中文 / 英文 / 日语。
- **接口**：`POST /api/speech`，multipart/form-data：
  - `audio`：音频文件；
  - `language`：可选，`auto` / `zh` / `en` / `ja`。
- **平台与模型**：复用 `QINIU_API_KEY` 和 `QINIU_BASE_URL`，模型由 `QINIU_SPEECH_MODEL` 指定，当前为 `qwen/qwen-audio-3.0-asr-flash`，调用七牛 OpenAI 兼容的 `/audio/transcriptions`。
- **支持格式**：WAV / MP3 / M4A / WebM / OGG / FLAC，单个不超过 25MB（模型单次最多约 5 分钟）。
- **图片/音频处理**：Multer 内存存储，不写入磁盘；请求结束后释放。
- **录音**：使用浏览器 MediaRecorder；需要允许麦克风权限，录音结束后在浏览器内转换为 16kHz 单声道 WAV 再上传，自动进入待识别状态。
- **结果**：显示识别文字、模型、服务商、音频时长，支持一键复制。
- **控制台日志**：后端打印 `[语音识别] 发送给七牛 ASR 的数据`（model、url、fileName、mimeType、size、language）和 `[语音识别] 接收自七牛 ASR 的数据`（原始 JSON）；不打印音频二进制，也不打印 API Key。
- **费用提示**：七牛语音识别按音频时长计费；示例音频 6 秒，返回 `usage.seconds = 6`。

## 项目总览与综合检测

- **页面**：`guide.html`，浅色教学风，包含全局链路、启动步骤、10 个功能模块的操作流程、10 张实测截图、控制台与 Key 安全说明、综合检测表、常见问题和验收清单。
- **截图**：`frontend/images/guide/`，统一 1280px 宽度，全部在 `http://localhost:8314/` 实际运行状态下截取。
- **入口**：首页新增「项目总览」卡片；`start.bat` 输出 `Guide: http://localhost:8314/guide.html`。
- **用途**：交作业前按综合检测表和验收清单逐项核对，也可以直接照着页面步骤复现每个功能。
