<!-- 姓名：樊博 | 学号：24002120314 | 时间：2026-11-20 | 大模型：deepseek-flash -->

# fb_interface.md —— 接口记录（只追加，不覆盖）

> 每次创建或修改接口后，按执行顺序追加：接口路径 | HTTP 方法 | 请求参数（含示例）| 响应格式（含 JSON 示例）| 修改时间

---

## 2026-11-20 14:40 | POST /api/db-test

- **接口路径**：`/api/db-test`
- **HTTP 方法**：POST
- **请求参数**（JSON，字段可选）：

  ```json
  { "dbFile": "./fb_database.db" }
  ```

  说明：`dbFile` 留空或不传时，使用 `backend/.env` 中的 `DB_FILE`；相对路径以 `backend/` 目录为基准。

- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "数据库连接成功",
    "data": {
      "driver": "SQLite",
      "version": "3.50.4",
      "file": "E:\\高级网页设计\\后端\\backend\\fb_database.db",
      "tables": 0
    }
  }
  ```

- **响应格式（失败）**：

  ```json
  {
    "code": 1,
    "msg": "数据库连接失败：unable to open database file",
    "data": null
  }
  ```

- **修改时间**：2026-11-20

---

## 2026-11-20 14:42 | GET /api/news

- **接口路径**：`/api/news`
- **HTTP 方法**：GET
- **请求参数**：无

- **响应格式（成功）**：

  > `data.total` 为新闻总数，`data.list` 为新闻数组，按 `publish_time` 倒序排列；下面只展示其中一条，实际返回 8 条。

  ```json
  {
    "code": 0,
    "msg": "获取新闻列表成功",
    "data": {
      "total": 8,
      "list": [
        {
          "id": 1,
          "title": "国产大模型推理成本再降三成，云厂商跟进调整价格",
          "summary": "模型压缩与推理调度持续优化，企业调用大模型的门槛进一步降低，多个行业开始把 AI 能力嵌入日常业务。",
          "content": "记者从多家云服务商获悉，新一轮推理优化方案已经上线，单位 Token 成本较上一季度下降约三成。业内认为，成本下降将推动大模型从试点走向规模化落地，制造、金融和医疗成为订单增长最快的领域。",
          "source": "科技日报",
          "publish_time": "2026-11-19 09:20:00",
          "cover_img": "images/news/news-01.svg"
        }
      ]
    }
  }
  ```

- **响应格式（失败）**：

  ```json
  {
    "code": 1,
    "msg": "获取新闻列表失败：数据库错误信息",
    "data": null
  }
  ```

- **修改时间**：2026-11-20

---

## 2026-11-20 14:53 | GET /api/gallery

- **接口路径**：`/api/gallery`
- **HTTP 方法**：GET
- **请求参数**：无

- **响应格式（成功）**：

  > `data.total` 为图文总数，`data.list` 为图文数组，按 `create_time` 倒序排列；下面只展示其中一条，实际返回 8 条。

  ```json
  {
    "code": 0,
    "msg": "获取图文列表成功",
    "data": {
      "total": 8,
      "list": [
        {
          "id": 1,
          "title": "实验室里的 AI 推理集群",
          "description": "研发团队在机房调试新一代推理集群，通过液冷与智能调度降低单位算力能耗。",
          "img_url": "images/gallery/gallery-01.svg",
          "category": "人工智能",
          "create_time": "2026-11-20 09:10:00"
        }
      ]
    }
  }
  ```

- **响应格式（失败）**：

  ```json
  {
    "code": 1,
    "msg": "获取图文列表失败：数据库错误信息",
    "data": null
  }
  ```

- **修改时间**：2026-11-20

---

## 2026-11-25 13:42 | POST /api/chat

- **接口路径**：`/api/chat`
- **HTTP 方法**：POST
- **请求参数**（JSON）：

  ```json
  {
    "messages": [
      { "role": "system", "content": "你是科技资讯站的 AI 助手" },
      { "role": "user", "content": "你好" }
    ]
  }
  ```

  说明：`messages` 必须是非空数组，`role` 只能是 `system` / `user` / `assistant`；多轮对话时前端要把完整历史一起发过来。API Key 只保存在 `backend/.env`，不会出现在请求或响应中。

- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "AI 回复成功",
    "data": {
      "role": "assistant",
      "content": "你好！我是科技资讯站的 AI 助手，很高兴为你服务。",
      "model": "deepseek-ai/DeepSeek-V4-Flash",
      "usage": {
        "prompt_tokens": 20,
        "completion_tokens": 30,
        "total_tokens": 50
      }
    }
  }
  ```

- **响应格式（失败）**：

  ```json
  {
    "code": 1,
    "msg": "API Key 无效或已过期，请检查 backend/.env 中的 SILICONFLOW_API_KEY。",
    "data": null
  }
  ```

  其他失败码：`400` 请求参数错误；`500` 后端未配置 Key；`1` 上游接口错误、余额不足、限流或超时。

- **修改时间**：2026-11-25

---

## 2026-11-25 13:54 | POST /api/chat（新增 provider 参数）

- **接口路径**：`/api/chat`
- **HTTP 方法**：POST
- **新增请求参数**：`provider`，可选值 `siliconflow` / `qiniu`；不传时使用 `backend/.env` 的 `DEFAULT_LLM_PROVIDER`（当前为 `siliconflow`）。
- **请求参数示例（七牛在线客服）**：

  ```json
  {
    "provider": "qiniu",
    "messages": [
      { "role": "system", "content": "你是中华美食街的在线客服，只回答营业时间、招牌菜、配送范围。" },
      { "role": "user", "content": "你们营业到几点？" }
    ]
  }
  ```

- **响应格式（成功，七牛）**：

  ```json
  {
    "code": 0,
    "msg": "AI 回复成功",
    "data": {
      "provider": "qiniu",
      "providerLabel": "七牛云",
      "role": "assistant",
      "content": "我们的营业时间是每天 10:00-22:00，节假日照常营业。",
      "model": "qiniu/conatus-free",
      "usage": null
    }
  }
  ```

- **响应格式（七牛免费模型受限）**：

  ```json
  {
    "code": 1,
    "msg": "七牛云要求先完成实名认证才能使用该免费模型，请到 https://portal.qiniu.com/developer/user/identity 完成认证后重试。",
    "data": null
  }
  ```

  七牛免费模型还可能出现 `429` 全局限流，提示为“当前模型请求过于频繁或免费额度正在限流，请稍后再试。”

- **修改时间**：2026-11-25

---

## 2026-11-25 14:52 | GET /api/knowledge

- **接口路径**：`/api/knowledge`
- **HTTP 方法**：GET
- **请求参数**：无
- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "获取知识库成功",
    "data": {
      "total": 2,
      "chunks": 4,
      "supported": [".txt", ".pdf", ".doc", ".docx", ".ppt", ".pptx"],
      "files": [
        {
          "id": 1,
          "name": "科技资讯站客服FAQ.docx",
          "type": "docx",
          "size": 38382,
          "status": "ready",
          "error": "",
          "chunks": 3,
          "createdAt": "2026-11-25T06:58:36.000Z"
        }
      ]
    }
  }
  ```

- **修改时间**：2026-11-25

---

## 2026-11-25 14:52 | POST /api/knowledge/upload

- **接口路径**：`/api/knowledge/upload`
- **HTTP 方法**：POST
- **请求格式**：`multipart/form-data`，字段名 `file`
- **支持格式**：TXT / PDF / DOC / DOCX / PPT / PPTX
- **大小限制**：单个文件 10MB
- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "上传并解析成功",
    "data": {
      "file": {
        "id": 3,
        "name": "知识库格式测试.txt",
        "type": "txt",
        "size": 221,
        "status": "ready",
        "error": "",
        "chunks": 1,
        "createdAt": "2026-11-25T07:01:00.000Z"
      }
    }
  }
  ```

  如果文件上传成功但解析失败，`code` 仍为 0，`msg` 为“文件已上传，但解析失败”，`data.file.status` 为 `error`，`error` 字段给出原因。

- **响应格式（失败）**：

  ```json
  {
    "code": 400,
    "msg": "不支持的文件格式，仅支持 TXT / PDF / DOC / DOCX / PPT / PPTX。",
    "data": null
  }
  ```

- **修改时间**：2026-11-25

---

## 2026-11-25 14:52 | GET /api/knowledge/:id/chunks

- **接口路径**：`/api/knowledge/:id/chunks`
- **HTTP 方法**：GET
- **请求参数**：路径参数 `id`，知识库文件 id
- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "获取知识片段成功",
    "data": {
      "file": {
        "id": 1,
        "name": "科技资讯站客服FAQ.docx",
        "type": "docx",
        "size": 38382,
        "status": "ready",
        "error": "",
        "chunks": 3,
        "createdAt": "2026-11-25T06:58:36.000Z"
      },
      "chunks": [
        {
          "id": 1,
          "index": 0,
          "content": "科技资讯站客服知识库……",
          "createdAt": "2026-11-25T06:58:36.000Z"
        }
      ]
    }
  }
  ```

- **修改时间**：2026-11-25

---

## 2026-11-25 14:52 | DELETE /api/knowledge/:id

- **接口路径**：`/api/knowledge/:id`
- **HTTP 方法**：DELETE
- **请求参数**：路径参数 `id`
- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "删除成功",
    "data": { "id": 3, "name": "知识库格式测试.txt" }
  }
  ```

- **响应格式（失败）**：

  ```json
  { "code": 404, "msg": "知识库文件不存在。", "data": null }
  ```

- **修改时间**：2026-11-25

---

## 2026-11-25 14:52 | POST /api/rag/chat

- **接口路径**：`/api/rag/chat`
- **HTTP 方法**：POST
- **请求参数**（JSON）：

  ```json
  {
    "question": "科技资讯站有哪些页面？",
    "provider": "siliconflow",
    "topK": 5
  }
  ```

  说明：`question` 必填；`provider` 可选 `siliconflow` / `qiniu`；`topK` 可选 1–8，默认 5。后端先用本地关键词相关度检索知识片段，再把片段和问题一起发给大模型。

- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "知识库问答成功",
    "data": {
      "answer": "根据知识库内容，科技资讯站包含以下页面：……来源：科技资讯站客服FAQ.docx",
      "sources": [
        {
          "fileId": 1,
          "fileName": "科技资讯站客服FAQ.docx",
          "fileType": "docx",
          "chunkIndex": 0,
          "score": 5.152,
          "snippet": "科技资讯站客服知识库……"
        }
      ],
      "provider": "siliconflow",
      "providerLabel": "硅基流动",
      "model": "deepseek-ai/DeepSeek-V4-Flash",
      "usage": { "prompt_tokens": 1000, "completion_tokens": 200, "total_tokens": 1200 }
    }
  }
  ```

  如果知识库中没有命中片段，`code` 仍为 0，`data.answer` 为“知识库中没有找到相关内容……”，`sources` 为空数组，不会调用大模型。

- **控制台日志**：后端在调用大模型前后会打印

  ```text
  ========== [知识库问答] 发送给大模型的数据 ==========
  { provider, model, messages, temperature, max_tokens }
  ========== [知识库问答] 接收自大模型的数据 ==========
  { choices: [...] }
  ```

  `messages` 中包含检索到的知识片段；日志不会打印 API Key。

- **修改时间**：2026-11-25

---

## 2026-11-27 13:11 | POST /api/vision

- **接口路径**：`/api/vision`
- **HTTP 方法**：POST
- **请求格式**：`multipart/form-data`，字段名 `image`
- **支持格式**：JPG / PNG / WebP / GIF / BMP
- **大小限制**：单张图片 10MB
- **平台与模型**：复用 `SILICONFLOW_API_KEY`；视觉模型由 `backend/.env` 的 `VISION_PROVIDER` 和 `SILICONFLOW_VISION_MODEL` 指定（当前为 `Qwen/Qwen3-VL-8B-Instruct`）。
- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "图像识别成功",
    "data": {
      "description": "这张图片是一个简洁的图形设计，包含红色圆形、蓝色矩形和两行文字……",
      "provider": "siliconflow",
      "providerLabel": "硅基流动",
      "model": "Qwen/Qwen3-VL-8B-Instruct",
      "usage": {
        "prompt_tokens": 279,
        "completion_tokens": 156,
        "total_tokens": 435
      },
      "image": {
        "name": "fb_vision_test.png",
        "type": "image/png",
        "size": 3073
      }
    }
  }
  ```

- **响应格式（失败）**：

  ```json
  {
    "code": 400,
    "msg": "仅支持 JPG / PNG / WebP / GIF / BMP 图片。",
    "data": null
  }
  ```

  其他失败：`400` 没有收到图片或图片超过 10MB；`code=1` 视觉模型接口错误、余额不足或超时。

- **图片处理**：图片使用 Multer 内存存储，不写入磁盘；请求结束后即释放。

- **控制台日志**：后端会打印

  ```text
  ========== [图像识别] 发送给大模型的数据 ==========
  { provider, model, messages, temperature, max_tokens }
  ========== [图像识别] 接收自大模型的数据 ==========
  { choices: [...] }
  ```

  日志中的图片 data URL 会替换成 `<图片 data URL: image/png, N base64 chars>`，不会输出完整 base64，也不会输出 API Key。

- **修改时间**：2026-11-27

---

## 2026-11-27 13:20 | POST /api/speech

- **接口路径**：`/api/speech`
- **HTTP 方法**：POST
- **请求格式**：`multipart/form-data`
  - `audio`：音频文件（必填）
  - `language`：可选，`auto` / `zh` / `en` / `ja` 等；不传或 `auto` 时由模型自动识别
- **支持格式**：WAV / MP3 / M4A / WebM / OGG / FLAC
- **大小限制**：单个音频 25MB（模型单次最多约 5 分钟）
- **平台与模型**：复用 `QINIU_API_KEY` 和 `QINIU_BASE_URL`，模型为 `QINIU_SPEECH_MODEL`（当前 `qwen/qwen-audio-3.0-asr-flash`），接口为七牛 OpenAI 兼容的 `/audio/transcriptions`。
- **响应格式（成功）**：

  ```json
  {
    "code": 0,
    "msg": "语音识别成功",
    "data": {
      "text": "你好，欢迎使用语音识别功能。今天天气不错。",
      "provider": "qiniu",
      "providerLabel": "七牛云",
      "model": "qwen/qwen-audio-3.0-asr-flash",
      "usage": { "seconds": 6, "type": "duration" },
      "audio": {
        "name": "fb_speech_test.wav",
        "type": "audio/wav",
        "size": 279760
      }
    }
  }
  ```

- **响应格式（失败）**：

  ```json
  {
    "code": 400,
    "msg": "没有收到音频，请选择或录制一段语音后重试。",
    "data": null
  }
  ```

  其他失败：`400` 没有文件/格式不支持/超过 25MB；`code=1` Key 无效、余额不足、限流、音频无有效语音或上游超时。

- **音频处理**：Multer 内存存储，不写入磁盘；请求结束后释放。

- **控制台日志**：后端会打印

  ```text
  ========== [语音识别] 发送给七牛 ASR 的数据 ==========
  { model, url, fileName, mimeType, size, language }
  ========== [语音识别] 接收自七牛 ASR 的数据 ==========
  { "text": "...", "usage": { "seconds": 6, "type": "duration" } }
  ```

  只打印音频元信息，不打印音频二进制，也不打印 API Key。

- **修改时间**：2026-11-27
