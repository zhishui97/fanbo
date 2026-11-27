// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：frontend/js/rag.js —— 知识库问答（RAG）页面逻辑

(function () {
  'use strict';

  var fb_apiUrl = '/api/rag/chat';
  var fb_knowledgeApi = '/api/knowledge';
  var fb_apiLabel = document.getElementById('fb_ragApiLink');
  var fb_providerSelect = document.getElementById('fb_ragProvider');
  var fb_status = document.getElementById('fb_ragStatus');
  var fb_messagesRoot = document.getElementById('fb_ragMessages');
  var fb_form = document.getElementById('fb_ragForm');
  var fb_input = document.getElementById('fb_ragInput');
  var fb_sendBtn = document.getElementById('fb_ragSend');
  var fb_kbInfo = document.getElementById('fb_ragKbInfo');

  var fb_provider = (fb_providerSelect && fb_providerSelect.value) || 'siliconflow';
  var fb_busy = false;

  // 功能：显示完整接口地址
  function fb_showApiUrl() {
    if (!fb_apiLabel) {
      return;
    }
    fb_apiLabel.textContent = 'POST ' + window.location.origin + fb_apiUrl;
  }

  // 功能：把消息区滚动到底部
  function fb_scrollToBottom() {
    fb_messagesRoot.scrollTop = fb_messagesRoot.scrollHeight;
  }

  // 功能：创建普通消息（用户 / 助手 / 错误 / 提示）
  function fb_appendMessage(fb_role, fb_content, fb_isTyping) {
    var fb_row = document.createElement('div');
    fb_row.className = 'fb_chatMsg fb_chatMsg--' + fb_role;
    if (fb_isTyping) {
      fb_row.classList.add('fb_chatMsg--typing');
    }

    var fb_avatar = document.createElement('span');
    fb_avatar.className = 'fb_chatAvatar';
    fb_avatar.textContent = fb_role === 'user' ? '你' : (fb_role === 'error' ? '!' : 'AI');

    var fb_bubble = document.createElement('div');
    fb_bubble.className = 'fb_chatBubble';

    if (fb_isTyping) {
      fb_bubble.innerHTML = '<span class="fb_chatDots"><i></i><i></i><i></i></span>' +
        '<span class="fb_chatTypingText">正在检索并思考…</span>';
    } else {
      fb_bubble.textContent = fb_content;
    }

    if (fb_role !== 'notice') {
      fb_row.appendChild(fb_avatar);
    }
    fb_row.appendChild(fb_bubble);
    fb_messagesRoot.appendChild(fb_row);
    fb_scrollToBottom();

    return fb_row;
  }

  // 功能：创建带引用来源的助手回答
  function fb_appendAnswer(fb_answer, fb_sources) {
    var fb_row = document.createElement('div');
    fb_row.className = 'fb_chatMsg fb_chatMsg--assistant';

    var fb_avatar = document.createElement('span');
    fb_avatar.className = 'fb_chatAvatar';
    fb_avatar.textContent = 'AI';

    var fb_body = document.createElement('div');
    fb_body.className = 'fb_ragBody';

    var fb_bubble = document.createElement('div');
    fb_bubble.className = 'fb_chatBubble';
    fb_bubble.textContent = String(fb_answer || '')
      .replace(/<\/?think>/gi, '')
      .replace(/<\/?analysis>/gi, '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/`/g, '')
      .replace(/^#{1,6}\s*/gm, '');
    fb_body.appendChild(fb_bubble);

    if (fb_sources && fb_sources.length) {
      var fb_details = document.createElement('details');
      fb_details.className = 'fb_ragSources';

      var fb_summary = document.createElement('summary');
      fb_summary.textContent = '引用来源（' + fb_sources.length + '）';
      fb_details.appendChild(fb_summary);

      var fb_list = document.createElement('ol');
      fb_list.className = 'fb_ragSourceList';

      for (var fb_i = 0; fb_i < fb_sources.length; fb_i += 1) {
        var fb_source = fb_sources[fb_i];
        var fb_item = document.createElement('li');
        fb_item.className = 'fb_ragSource';

        var fb_head = document.createElement('div');
        fb_head.className = 'fb_ragSource__head';

        var fb_name = document.createElement('span');
        fb_name.className = 'fb_ragSource__name';
        fb_name.textContent = fb_source.fileName;

        var fb_meta = document.createElement('span');
        fb_meta.className = 'fb_ragSource__meta';
        fb_meta.textContent = '第 ' + (fb_source.chunkIndex + 1) + ' 段 · 相关度 ' + fb_source.score;

        var fb_snippet = document.createElement('p');
        fb_snippet.className = 'fb_ragSource__snippet';
        fb_snippet.textContent = fb_source.snippet || '';

        fb_head.appendChild(fb_name);
        fb_head.appendChild(fb_meta);
        fb_item.appendChild(fb_head);
        fb_item.appendChild(fb_snippet);
        fb_list.appendChild(fb_item);
      }

      fb_details.appendChild(fb_list);
      fb_body.appendChild(fb_details);
    }

    fb_row.appendChild(fb_avatar);
    fb_row.appendChild(fb_body);
    fb_messagesRoot.appendChild(fb_row);
    fb_scrollToBottom();
  }

  // 功能：切换“检索中”状态，禁用发送按钮和平台选择
  function fb_setBusy(fb_newBusy) {
    fb_busy = fb_newBusy;
    fb_sendBtn.disabled = fb_newBusy;
    if (fb_providerSelect) {
      fb_providerSelect.disabled = fb_newBusy;
    }
    fb_status.textContent = fb_newBusy ? '检索并思考中…' : '就绪';
    fb_status.classList.toggle('is-busy', fb_newBusy);
  }

  // 功能：输入框随内容自动增高，最高 120px
  function fb_autoResize() {
    fb_input.style.height = 'auto';
    fb_input.style.height = Math.min(fb_input.scrollHeight, 120) + 'px';
  }

  // 功能：把网络/接口错误转换成适合页面展示的中文提示
  function fb_friendlyError(fb_err) {
    var fb_text = fb_err && fb_err.message ? fb_err.message : '未知错误';

    if (fb_text === 'Failed to fetch' || fb_text === 'NetworkError when attempting to fetch resource.') {
      return '无法连接后端，请确认已双击 start.bat 启动服务，并通过 http://localhost:8314/rag.html 访问本页。';
    }

    return fb_text;
  }

  // 功能：发送知识库问题，请求检索 + 大模型回答
  function fb_sendQuestion() {
    var fb_question = String(fb_input.value || '').trim();

    if (!fb_question || fb_busy) {
      return;
    }

    fb_appendMessage('user', fb_question, false);
    fb_input.value = '';
    fb_autoResize();
    fb_setBusy(true);

    var fb_typingRow = fb_appendMessage('assistant', '', true);
    var fb_request = {
      question: fb_question,
      provider: fb_provider,
      topK: 5
    };

    console.log('知识库问答请求：', fb_request);

    fetch(fb_apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(fb_request),
      cache: 'no-store'
    })
      // 功能：检查 HTTP 状态并解析接口 JSON
      .then(function (fb_res) {
        if (!fb_res.ok) {
          throw new Error('HTTP ' + fb_res.status + ' ' + fb_res.statusText);
        }
        return fb_res.json();
      })
      // 功能：读取回答和引用来源并渲染
      .then(function (fb_json) {
        console.log('知识库问答响应：', fb_json);

        if (fb_json.code !== 0) {
          throw new Error(fb_json.msg || '知识库问答失败');
        }

        var fb_answer = fb_json.data && fb_json.data.answer;
        var fb_sources = (fb_json.data && fb_json.data.sources) || [];

        if (!fb_answer) {
          throw new Error('接口没有返回有效回答');
        }

        fb_typingRow.remove();
        fb_appendAnswer(fb_answer, fb_sources);
      })
      // 功能：处理失败情况，移除“正在思考”并显示友好错误
      .catch(function (fb_err) {
        console.error('知识库问答失败：', fb_err);
        fb_typingRow.remove();
        fb_appendMessage('error', '问答失败：' + fb_friendlyError(fb_err), false);
      })
      // 功能：请求结束后恢复按钮和输入框状态
      .finally(function () {
        fb_setBusy(false);
        fb_input.focus();
        fb_scrollToBottom();
      });
  }

  // 功能：加载知识库文件数量和片段数量
  function fb_loadKbInfo() {
    fetch(fb_knowledgeApi, { cache: 'no-store' })
      .then(function (fb_res) {
        return fb_res.json();
      })
      .then(function (fb_json) {
        console.log('知识库状态响应：', fb_json);

        if (fb_json.code !== 0 || !fb_json.data) {
          throw new Error(fb_json.msg || '获取知识库状态失败');
        }

        var fb_total = fb_json.data.total || 0;
        var fb_chunks = fb_json.data.chunks || 0;
        fb_kbInfo.textContent = fb_total
          ? '知识库：' + fb_total + ' 个文件 · ' + fb_chunks + ' 个片段'
          : '知识库为空，请先到「管理知识库」上传文件';
        fb_kbInfo.classList.toggle('is-empty', fb_total === 0);
        fb_kbInfo.classList.remove('is-error');
      })
      .catch(function (fb_err) {
        console.error('获取知识库状态失败：', fb_err);
        fb_kbInfo.textContent = '知识库状态获取失败：' + fb_err.message;
        fb_kbInfo.classList.add('is-error');
      });
  }

  // 功能：切换大模型平台并提示
  function fb_changeProvider() {
    if (!fb_providerSelect) {
      return;
    }

    fb_provider = fb_providerSelect.value;
    var fb_label = fb_providerSelect.options[fb_providerSelect.selectedIndex].text;
    fb_appendMessage('notice', '已切换到「' + fb_label + '」，下一条问题将使用该平台。', false);
    console.log('知识库问答切换平台：', fb_provider);
    fb_input.focus();
  }

  // 功能：页面初始化
  function fb_init() {
    fb_showApiUrl();
    fb_appendMessage('assistant', '你好，我是知识库问答助手。请先在知识库管理页上传文件，然后提问；回答会附上引用来源。', false);
    fb_loadKbInfo();
    fb_autoResize();
  }

  // 功能：提交表单时发送问题
  fb_form.addEventListener('submit', function (fb_event) {
    fb_event.preventDefault();
    fb_sendQuestion();
  });

  // 功能：Enter 提问，Shift+Enter 换行
  fb_input.addEventListener('keydown', function (fb_event) {
    if (fb_event.key === 'Enter' && !fb_event.shiftKey && !fb_event.isComposing) {
      fb_event.preventDefault();
      fb_form.requestSubmit();
    }
  });

  // 功能：输入时自动调整输入框高度
  fb_input.addEventListener('input', fb_autoResize);

  // 功能：切换平台下拉框
  if (fb_providerSelect) {
    fb_providerSelect.addEventListener('change', fb_changeProvider);
  }

  fb_init();
})();
