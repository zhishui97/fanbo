// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：frontend/js/chat.js —— AI 聊天页逻辑

(function () {
  'use strict';

  var fb_apiUrl = '/api/chat';
  var fb_apiLabel = document.getElementById('fb_chatApiLink');
  var fb_status = document.getElementById('fb_chatStatus');
  var fb_messagesRoot = document.getElementById('fb_chatMessages');
  var fb_form = document.getElementById('fb_chatForm');
  var fb_input = document.getElementById('fb_chatInput');
  var fb_sendBtn = document.getElementById('fb_chatSend');
  var fb_providerSelect = document.getElementById('fb_chatProvider');

  // 页面根节点上的 data 属性决定使用哪个平台和哪种人设，chat.html / service.html 共用本文件
  var fb_root = document.querySelector('.fb_chatShell');
  var fb_pageProvider = (fb_root && fb_root.getAttribute('data-fb-provider')) || 'siliconflow';
  var fb_provider = fb_pageProvider;
  var fb_persona = (fb_root && fb_root.getAttribute('data-fb-persona')) || 'chat';

  if (fb_providerSelect) {
    fb_providerSelect.value = fb_provider;
  }

  var fb_personaConfigs = {
    chat: {
      systemPrompt: '你是科技资讯站的 AI 助手，回答简洁、准确、友好；遇到不清楚的问题先追问。',
      welcome: '你好，我是科技资讯站的 AI 助手。可以问我科技、学习或项目相关的问题。'
    },
    service: {
      systemPrompt: '你是“中华美食街”的在线客服，只回答以下三类问题：\n' +
        '1. 营业时间：每天 10:00-22:00，节假日照常营业。\n' +
        '2. 招牌菜：麻辣香锅、炭火烤鱼、手工酸辣粉。\n' +
        '3. 配送范围：门店周边 3 公里内，满 30 元起送。\n' +
        '其他问题（包括编程、天气、新闻、闲聊等）一律礼貌拒绝，并引导用户留言：' +
        '“这个问题我暂时无法回答，您可以留下联系方式，我们会尽快回复。”\n' +
        '回答要简洁、礼貌，不要编造菜单、价格、优惠活动或配送承诺。',
      welcome: '您好，欢迎来到中华美食街！我可以回答营业时间、招牌菜和配送范围；其他问题请留言，我们会尽快回复您。'
    }
  };

  var fb_personaConfig = fb_personaConfigs[fb_persona] || fb_personaConfigs.chat;
  var fb_messages = [{ role: 'system', content: fb_personaConfig.systemPrompt }];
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

  // 功能：创建并插入一条消息（role 为 user / assistant / error）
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
        '<span class="fb_chatTypingText">正在思考…</span>';
    } else {
      fb_bubble.textContent = fb_content;
    }

    fb_row.appendChild(fb_avatar);
    fb_row.appendChild(fb_bubble);
    fb_messagesRoot.appendChild(fb_row);
    fb_scrollToBottom();

    return fb_row;
  }

  // 功能：切换“思考中”状态，同时禁用发送按钮和平台选择
  function fb_setBusy(fb_newBusy) {
    fb_busy = fb_newBusy;
    fb_sendBtn.disabled = fb_newBusy;
    if (fb_providerSelect) {
      fb_providerSelect.disabled = fb_newBusy;
    }
    fb_status.textContent = fb_newBusy ? '思考中…' : '就绪';
    fb_status.classList.toggle('is-busy', fb_newBusy);
  }

  // 功能：切换模型平台，保留当前对话历史，下一条消息改用新平台
  function fb_changeProvider() {
    if (!fb_providerSelect) {
      return;
    }

    fb_provider = fb_providerSelect.value;
    var fb_label = fb_providerSelect.options[fb_providerSelect.selectedIndex].text;
    fb_appendMessage('notice', '已切换到「' + fb_label + '」，下一条消息将使用该平台。', false);
    console.log('切换模型平台：', fb_provider);
    fb_input.focus();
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
      return '无法连接后端，请确认已双击 start.bat 启动服务，并通过 http://localhost:8314/chat.html 访问本页。';
    }

    return fb_text;
  }

  // 功能：发送一条消息，维护完整 messages 历史并渲染 AI 回复
  function fb_sendMessage(fb_text) {
    var fb_content = String(fb_text || '').trim();

    if (!fb_content || fb_busy) {
      return;
    }

    fb_appendMessage('user', fb_content, false);
    fb_messages.push({ role: 'user', content: fb_content });

    fb_input.value = '';
    fb_autoResize();
    fb_setBusy(true);

    var fb_typingRow = fb_appendMessage('assistant', '', true);

    fetch(fb_apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: fb_provider, messages: fb_messages }),
      cache: 'no-store'
    })
      // 功能：检查 HTTP 状态并解析接口 JSON
      .then(function (fb_res) {
        if (!fb_res.ok) {
          throw new Error('HTTP ' + fb_res.status + ' ' + fb_res.statusText);
        }
        return fb_res.json();
      })
      // 功能：读取 AI 回答，追加到消息区并写入多轮历史
      .then(function (fb_json) {
        console.log('聊天接口返回：', fb_json);

        if (fb_json.code !== 0) {
          throw new Error(fb_json.msg || 'AI 回复失败');
        }

        var fb_reply = String((fb_json.data && fb_json.data.content) || '')
          .replace(/<\/?think>/gi, '')
          .replace(/<\/?analysis>/gi, '')
          .trim();

        if (!fb_reply) {
          throw new Error('大模型没有返回有效回答');
        }

        fb_messages.push({ role: 'assistant', content: fb_reply });
        fb_typingRow.remove();
        fb_appendMessage('assistant', fb_reply, false);
      })
      // 功能：处理失败情况，移除“正在思考”并显示友好错误
      .catch(function (fb_err) {
        console.error('AI 聊天失败：', fb_err);
        fb_typingRow.remove();

        // 失败时撤回这一轮用户消息，避免下一轮重复带入失败的问题
        if (fb_messages.length && fb_messages[fb_messages.length - 1].role === 'user') {
          fb_messages.pop();
        }

        fb_appendMessage('error', '发送失败：' + fb_friendlyError(fb_err), false);
      })
      // 功能：请求结束后恢复发送按钮和输入框状态
      .finally(function () {
        fb_setBusy(false);
        fb_input.focus();
        fb_scrollToBottom();
      });
  }

  // 功能：页面初始化，显示接口地址和当前人设的欢迎语
  function fb_init() {
    fb_showApiUrl();
    fb_appendMessage('assistant', fb_personaConfig.welcome, false);
    fb_autoResize();
  }

  // 功能：提交表单时发送输入框内容
  fb_form.addEventListener('submit', function (fb_event) {
    fb_event.preventDefault();
    fb_sendMessage(fb_input.value);
  });

  // 功能：Enter 发送消息，Shift+Enter 保留换行
  fb_input.addEventListener('keydown', function (fb_event) {
    if (fb_event.key === 'Enter' && !fb_event.shiftKey && !fb_event.isComposing) {
      fb_event.preventDefault();
      fb_form.requestSubmit();
    }
  });

  // 功能：输入内容变化时自动调整输入框高度
  fb_input.addEventListener('input', fb_autoResize);

  // 功能：下拉框切换平台时更新 provider 并给出提示
  if (fb_providerSelect) {
    fb_providerSelect.addEventListener('change', fb_changeProvider);
  }

  fb_init();
})();
