# fanbo_prompt.md - 提示词记录文件

> 本文件记录所有执行过的提示词，采用追加方式写入，不覆盖之前的内容。

---

## 记录 1

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**：

> 在当前项目根目录创建 AGENTS.md，写入以下规则。
>
> ## 项目结构与技术栈
> - 前端：frontend/ 目录
>   - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
>   - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
>     fonts/ 存放 iconfont 图标文件（如果有）
> - 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
>   所有接口以 /api/ 为前缀，端口固定为 8xxx（xxx 为本人学号最后三位，示例：学号后 325，则端口为 8325）。
> - 使用 express.static 托管 frontend/ 静态资源目录。
> - 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
> - 后端依赖安装：预先将 npm 源切换为国内镜像：
>   npm config set registry https://registry.npmmirror.com
> - 后端依赖安装： npm i 包名
> - 数据库：MySQL（用户名 root、密码：****）
> - 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
>   不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
> - 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据
>
> ## 命名与注释
> - CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
>   一律以 fb_ 开头
> - 每个文件头部包含注释块：
>   姓名：【需修改：你的姓名】 | 学号：【需修改：你的学号】 |
>   时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}
>
> ## 记录文件（一律追加写入，禁止覆盖已有内容）
> - fanbo_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
>   追加记录：时间 | 提示词全文 | 大模型名称
> - backend/fb_interface.md：每次创建或修改接口后，追加：
>   接口路径 | HTTP 方法 | 请求参数（含示例）|
>   响应格式（含 JSON 示例）| 修改时间
> - backend/fb_database.md：每次建表、改表或插入数据后，
>   按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
>   要求仅凭此文件即可在新机器上完整重建数据库
> - 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
>   code=0 表示成功，非 0 表示失败
>
> ## 前端约定
> - 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
> - 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
>   文件名包含 detail 的页面除外

---

## 记录 2

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**：

> 我需要你在高级网页设计下面新建一个文件夹，命名为前端，然后删除你刚刚原本的制作，把你的制作全部移动到前端文件夹，也就是md文件

---

## 记录 3

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**：

> 我追加修改，把提示词记录文件统一命名为 fanbo，命名规则全部改为 fb_

---

## 记录 4

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**：

> 我需要
>
> 是，改写历史引文

---

## 记录 5

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**：

> 我需要你把前端改成后端

---

## 记录 6

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**（来源：fullstack-init-lesson 第 2 步）：

> 请初始化本项目：
> 1、git init + .gitignore（排除 node_modules、.env）+ 首次提交
> 2、按 AGENTS.md 规则创建前后端目录骨架、安装依赖、
> 3、创建前端首页 index.html，包括姓名**、学号**、项目名称、项目类别（自选、模仿），所有完成的 html 页面的超链接。有 canvas 背景动画。主体是页面链接导航。页面美观。
> 4、创建 readme.md，在根目录下，包括学号、姓名。
>
> 实际执行按本机情况替换：姓名=樊博、学号=24002120314、项目根目录=后端/、数据库=SQLite（node:sqlite）。

---

## 记录 7

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**（来源：fullstack-init-lesson 第 3 步）：

> 创建运行后台的 bat 文件，放在项目根目录：
> 1、自动切换到 backend 目录再启动（用 %~dp0，双击时不受当前路径影响）；
> 2、使用 chcp 65001 避免中文日志乱码；
> 3、启动命令与 package.json 中的脚本保持一致；
> 4、结尾加 pause，出错时窗口不关闭。
>
> 补充：允许少量优化，但不得超出课程要求（已增加 Node.js 检查、依赖自动补齐、访问地址提示）。

---

## 记录 8

- **时间**：2026-11-20
- **使用模型**：deepseek-flash
- **提示词内容**（来源：fullstack-init-lesson 第 4 步）：

> 在 frontend/ 下创建 database.html：
> 1、页面有用户名、密码两个输入框，默认用户名 root，密码默认 xxxx，一个"测试连接"按钮；
> 2、点击后调用后端接口 /api/db-test，把用户名密码发给后端；
> 3、后端用 mysql2 尝试连接 MySQL，成功返回 { code:0, msg:"数据库连接成功", data:{ 数据库版本 } }，失败返回 code 非 0 和错误信息；
> 4、前端把结果显示在页面上：成功用绿色，失败用红色，同时在控制台输出；
> 5、数据库凭据从 backend/.env 读取，不要写死在代码里；
> 6、完成后在 frontend/index.html 加上本页面的超链接入口。
>
> 本机适配：无 MySQL Server，改用 SQLite（node:sqlite）；用户名/密码输入框替换为「数据库文件路径」输入框（默认 DB_FILE），成功/失败提示与控制台输出保持不变。

---

## 记录 9

- **时间**：2026-11-20 14:42
- **使用模型**：deepseek-flash
- **提示词内容**（来源：fullstack-init-lesson 第 5 步）：

> https://spontaneous-valkyrie-4e4229.netlify.app/fullstack-init-lesson，后端文件夹是你刚刚制作的，你现在需要制作第五步，结合上面网页的要求
>
> 课程第 5 步要求（按本项目规则适配为 SQLite / fb_ 前缀）：
> 完成科技新闻列表页面：
> 1、在 SQLite 中建表 fb_news，字段包含：id、title、summary、content、source、publish_time、cover_img；
> 2、插入至少 8 条真实的科技新闻测试数据；
> 3、后端提供 GET /api/news 接口，返回全部新闻（按发布时间倒序），统一 JSON 格式 { code, msg, data }；
> 4、新建 frontend/news.html，页面顶部显示当前调用的接口地址，下方以列表展示新闻标题、摘要、来源、时间；
> 5、数据用 fetch 获取，控制台输出返回数据；
> 6、把建表与插入数据的 SQL 追加写入 backend/fb_database.md，接口信息追加写入 backend/fb_interface.md，本次提示词追加写入 fanbo_prompt.md；
> 7、在 frontend/index.html 增加入口链接。

---

## 记录 10

- **时间**：2026-11-20 14:53
- **使用模型**：deepseek-flash
- **提示词内容**（来源：fullstack-init-lesson 第 6 步）：

> 帮我继续完成全部内容
>
> 课程第 6 步要求（按本项目规则适配为 SQLite / fb_ 前缀）：
> 完成图文列表页面：
> 1、在 SQLite 中新建表 fb_gallery，字段：id、title、description、img_url、category、create_time，插入至少 8 条测试数据；
> 2、后端提供 GET /api/gallery 接口，返回全部图文数据；
> 3、新建 frontend/gallery.html，页面顶部显示接口地址，下方用网格布局展示“上图下文”卡片：图片、标题、描述；
> 4、图片加载失败时显示占位色块，不要出现破图图标；
> 5、页面适配手机宽度；
> 6、记录写入 backend/fb_database.md、backend/fb_interface.md 和 fanbo_prompt.md，并在首页加入口。

---

## 记录 11

- **时间**：2026-11-20 15:03
- **使用模型**：deepseek-flash
- **提示词内容**：

> 为什么我打不开，我们老师说做出了就像网页一样就打开其中内容，我双击启动应该怎么做

---

## 记录 12

- **时间**：2026-11-25 13:40
- **使用模型**：deepseek-flash
- **提示词内容**：

> https://spontaneous-valkyrie-4e4229.netlify.app/llm-app-lesson，我需要你学习这个网页的内容，上述的注册部分我已经完成，你需要做第二部分，你先学习和了解，完成后发我给我1，我知道后会给你key让你开始操作

---

## 记录 13

- **时间**：2026-11-25 13:42
- **使用模型**：deepseek-flash
- **提示词内容**：

> 用户提供硅基流动 API Key：sk-****（按课程安全规范脱敏；原文仅写入 backend/.env，不记录到仓库文件）

---

## 实现备注（LLM 应用第 2 步：AI 聊天）

- Key 只写入 `backend/.env`（已被 `.gitignore` 排除），没有进入前端源码、AGENTS.md、接口文档或 Git 跟踪文件。
- 完成 `POST /api/chat`、`frontend/chat.html`、`frontend/css/chat.css`、`frontend/js/chat.js` 和首页入口。
- 实测：单轮返回“收到”；追问“我刚才告诉你我最喜欢什么颜色”正确回答“蓝色”；无效 Key 返回友好错误；390px 手机视口无横向溢出。

---

## 记录 14

- **时间**：2026-11-25 13:54
- **使用模型**：deepseek-flash
- **提示词内容**：

> 用户提供七牛云配置：Model ID=qiniu/conatus-free，OpenAI BaseURL=https://api.qnaigc.com/v1，API Key=sk-****（按课程安全规范脱敏；原文仅写入 backend/.env，不记录到仓库文件）

---

## 实现备注（LLM 应用第 3 步：在线客服）

- 完成 `POST /api/chat` 的 `provider` 路由（siliconflow / qiniu）、`frontend/service.html`、客服 system 提示词、首页入口和接口记录。
- 客服人设 5 问测试（同一接口和提示词，硅基流动执行）：营业时间、招牌菜、配送范围 3 问正常回答；Python 快排、天气 2 问均礼貌拒绝并引导留言。
- 七牛 `qiniu/conatus-free` 当前返回 403（需实名认证）或 429（免费模型全局限流）；页面和接口已显示友好提示，完成认证后可重试。

---

## 实现备注（任务三：多平台热切换）

- `chat.html` / `service.html` 顶部新增平台下拉框（siliconflow / qiniu），切换后插入提示，下一条消息使用新平台，对话历史保留。
- 实测：service.html 默认七牛 → 切硅基流动回答营业时间正确 → 切回七牛返回 429 限流提示；390px 视口无横向溢出。
- 任务一/二/三的完整记录、客服 5 问结果、答辩三问和报错表见 `backend/fb_llm_test.md`。

---

## 记录 15

- **时间**：2026-11-25 14:52
- **使用模型**：deepseek-flash
- **提示词内容**：

> 完成知识库文件上传功能，构建2个知识库文件，完成基于知识库的问答，支持doc和docx，ppt，完成知识库管理（RAG）：基于本地文件（如 PDF/TXT）上传、解析，构建专属自动客服或问答系统，包括知识库文件上传模块。在控制台输出发送给大模型的数据和接受自大模型的数据。

---

## 实现备注（知识库上传 + RAG 问答）

- 支持 TXT / PDF / DOC / DOCX / PPT / PPTX；DOCX 用 mammoth，PDF 用 pdf-parse v2，PPTX 用 adm-zip 解析 `ppt/slides/slide*.xml`，DOC 用 word-extractor，PPT 用兼容文本提取。
- 自动导入 2 个样例知识库文件（科技资讯站客服 FAQ DOCX + 中华美食街客服培训 PPTX），当前 2 个文件、4 个片段；上传文件保存在 `backend/uploads/knowledge/`（已 gitignore），样例文件在 `backend/knowledge-samples/`。
- 新增接口：`GET /api/knowledge`、`POST /api/knowledge/upload`、`GET /api/knowledge/:id/chunks`、`DELETE /api/knowledge/:id`、`POST /api/rag/chat`。
- RAG：本地中文二元组 + 英文/数字词关键词检索 Top 5，拼入 system 提示词后调用大模型；回答附文件、片段序号、相关度和摘要。
- 实测：上传 TXT/PDF/DOCX/PPTX 成功；中文 multipart 文件名已修复；RAG 命中 DOCX/PPTX，无关问题返回“知识库中没有找到相关内容”；知识库上传、片段预览、问答和 390px 手机布局通过；后端控制台已确认输出“发送给大模型的数据”和“接收自大模型的数据”。
- 说明：旧版 DOC/PPT 为兼容解析，建议优先使用 DOCX/PPTX。

---

## 记录 16

- **时间**：2026-11-27 13:11
- **使用模型**：deepseek-flash
- **提示词内容**：

> 完成图像识别功能，上传图片，返回该图片的描述，使用已有的api-key和模型。

---

## 实现备注（图像识别）

- 复用已有的 `SILICONFLOW_API_KEY`；原文本模型 `deepseek-ai/DeepSeek-V4-Flash` 不支持图片输入，因此新增视觉模型 `Qwen/Qwen3-VL-8B-Instruct`（同一硅基流动 Key）。
- 新增 `POST /api/vision`：Multer 内存接收 JPG/PNG/WebP/GIF/BMP，单张 10MB，不写入磁盘；后端把图片转 data URL 后发给视觉模型，返回中文描述。
- 新增 `frontend/vision.html` / `vision.css` / `vision.js`：上传预览、识别中状态、中文描述、模型和 tokens 信息、友好错误。
- 控制台日志：`[图像识别] 发送给大模型的数据` 中的图片 data URL 会替换为 `<图片 data URL: image/png, N base64 chars>`，不打印完整 base64，也不打印 Key；接收数据照常打印。
- 实测：3073 字节测试图返回正确描述；无图片/错误格式返回 400；浏览器上传、预览、识别成功；390px 视口无横向溢出；知识库上传回归通过。

---

## 记录 17

- **时间**：2026-11-27 13:20
- **使用模型**：deepseek-flash
- **提示词内容**：

> 实现一个语音识别的功能，使用七牛的Qwen-Audio-3.0-ASR-Flash模型，输入语音，输出文字。

---

## 实现备注（语音识别）

- 使用七牛 `qwen/qwen-audio-3.0-asr-flash`，接口为 `POST {QINIU_BASE_URL}/audio/transcriptions`；复用 `QINIU_API_KEY` 和 `QINIU_BASE_URL`。
- 新增 `POST /api/speech`：Multer 内存接收 WAV/MP3/M4A/WebM/OGG/FLAC，单文件 25MB，不写入磁盘；支持 `language=auto/zh/en/ja`。
- 新增 `frontend/speech.html` / `speech.css` / `speech.js`：上传或录音、音频播放预览、自动/中文/英文/日语、识别文字、复制结果、友好错误。
- 录音使用 MediaRecorder，停止后在浏览器内解码并转换为 16kHz 单声道 WAV 再上传，避免格式不兼容；需要麦克风权限。
- 后端打印 `[语音识别] 发送给七牛 ASR 的数据`（model、url、fileName、mimeType、size、language）和 `[语音识别] 接收自七牛 ASR 的数据`（原始 JSON）；不打印音频二进制，也不打印 Key。
- 实测：6 秒中文 SAPI WAV 自动识别成功；16kHz WAV 识别成功；假麦克风纯音返回 `ASR_RESPONSE_HAVE_NO_WORDS` 并映射为“没有识别到有效语音内容”；无文件/错误格式返回 400；页面上传、录音转 WAV、识别和 390px 布局通过。

---

## 记录 18

- **时间**：2026-11-27 13:33
- **使用模型**：deepseek-flash
- **提示词内容**：

> 接下来需要你制作一个总和检测的页面，其中包括我们刚刚做的部分，还有对应部分的截图，这是我的要求我会给你一个类似的页面，我的想法就是和这个页面一样，https://15241336863.github.io/lixingda/lxd-frontend/guide.html

---

## 实现备注（项目总览与综合检测）

- 新增 `frontend/guide.html` + `frontend/css/guide.css`，结构参考课程提供的 guide 页面：浅色教学风、编号步骤、流程图、提示框、实测截图、检测表、FAQ、验收清单。
- 新增 `frontend/images/guide/` 下 10 张 1280px 实测截图：首页、数据库、新闻、图集、AI 聊天、在线客服、知识库、RAG、图像识别、语音识别；全部在 8314 实际运行状态截取。
- 首页新增「项目总览」卡片，`start.bat` 增加 Guide 地址；guide 页面包含全部功能的页面/接口/实测结果对照。
- 实测：10 张截图全部加载；桌面与 390px 手机端无横向溢出；导航锚点可用。

---

## 记录 19

- **时间**：2026-11-27 13:45
- **使用模型**：deepseek-flash
- **提示词内容**：

> 这样，你把你刚刚生成的作业地址给我，就是电脑中的地址，我通过别的方式打包提交GitHub
