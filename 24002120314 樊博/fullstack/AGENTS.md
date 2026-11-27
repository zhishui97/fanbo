# 新作业：前后端分离项目（frontend/ + backend/）

> 本文件是 AI 开发规则，作用于新作业的 `frontend/`、`backend/` 目录。
> 与原课程模板的唯一改动：本机未安装 MySQL Server（仅有 MySQL Workbench 客户端），数据库改用 SQLite（Node.js 内置 `node:sqlite`）。本机 Node v24.18.0 已内置支持，无需安装数据库软件、无需账号密码、无需额外 npm 包。

## 项目结构与技术栈
- 前端：`frontend/` 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：`frontend/` 下建 `css/`、`js/`、`fonts/`、`images/` 子目录；
    `fonts/` 存放 iconfont 图标文件（如果有）
- 后端：`backend/` 目录，Node.js + Express（依赖 express、cors、dotenv），RESTful+MVC 风格，
  所有接口以 `/api/` 为前缀，端口固定为 8314（学号 24002120314 后三位为 314）。
- 使用 `express.static` 托管 `frontend/` 静态资源目录。
- 后端通过 `cors` 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  `npm config set registry https://registry.npmmirror.com`
- 后端依赖安装：`npm i 包名`
- 数据库：SQLite（替代原模板中的 MySQL），使用 Node.js 内置模块 `node:sqlite`，
  无需安装数据库服务器、无需用户名密码。
- 数据库文件为 `backend/fb_database.db`，文件路径通过 `backend/.env` 的 `DB_FILE` 变量读取
  （示例：`DB_FILE=./fb_database.db`），代码中不得写死路径。
- 数据库与环境配置写入 `backend/.env`（变量名：`DB_FILE`、`PORT`），
  不得出现在代码或 AGENTS.md 中；`.env` 同时加入 `.gitignore`。
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据。
- SQL 采用 SQLite 语法（自增主键用 `INTEGER PRIMARY KEY AUTOINCREMENT`，日期时间用 TEXT 存 ISO 字符串）；
  简单建表与增删改查写法与 MySQL 基本通用，日后若安装了 MySQL，只需替换数据库连接代码。

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 `fb_` 开头
- 每个文件头部包含注释块：
  姓名：樊博 | 学号：24002120314 | 时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- `fanbo_prompt.md`（与本文件同目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- `backend/fb_interface.md`：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- `backend/fb_database.md`：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`，
  code=0 表示成功，非 0 表示失败

## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 `frontend/index.html` 中追加超链接入口；
  文件名包含 detail 的页面除外
