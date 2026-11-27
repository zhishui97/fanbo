// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：backend/services/llmService.js —— 大模型平台统一调用服务

// 功能：集中维护两个大模型平台的配置，换平台只改 .env 或这里的三项
const fb_providers = {
  siliconflow: {
    label: '硅基流动',
    apiKeyEnv: 'SILICONFLOW_API_KEY',
    baseUrlEnv: 'SILICONFLOW_BASE_URL',
    modelEnv: 'SILICONFLOW_MODEL',
    defaultBaseUrl: 'https://api.siliconflow.cn/v1',
    defaultModel: 'deepseek-ai/DeepSeek-V4-Flash'
  },
  qiniu: {
    label: '七牛云',
    apiKeyEnv: 'QINIU_API_KEY',
    baseUrlEnv: 'QINIU_BASE_URL',
    modelEnv: 'QINIU_MODEL',
    defaultBaseUrl: 'https://api.qnaigc.com/v1',
    defaultModel: 'qiniu/conatus-free'
  }
};

// 功能：创建带业务错误码的 Error，方便控制器统一返回 { code, msg }
function fb_createError(fb_code, fb_message) {
  const fb_err = new Error(fb_message);
  fb_err.fbCode = fb_code;
  fb_err.fbMessage = fb_message;
  return fb_err;
}

// 功能：解析本次请求使用的平台配置，provider 缺省时读取 DEFAULT_LLM_PROVIDER
function fb_resolveProvider(fb_input) {
  const fb_name = (fb_input && String(fb_input).trim()) ||
    process.env.DEFAULT_LLM_PROVIDER ||
    'siliconflow';
  const fb_config = fb_providers[fb_name];

  if (!fb_config) {
    return null;
  }

  return {
    name: fb_name,
    label: fb_config.label,
    apiKey: process.env[fb_config.apiKeyEnv] || '',
    baseUrl: (process.env[fb_config.baseUrlEnv] || fb_config.defaultBaseUrl).replace(/\/+$/, ''),
    model: process.env[fb_config.modelEnv] || fb_config.defaultModel,
    apiKeyEnv: fb_config.apiKeyEnv,
    baseUrlEnv: fb_config.baseUrlEnv,
    modelEnv: fb_config.modelEnv
  };
}

// 功能：把上游 HTTP 状态码映射成前端可以直接展示的友好提示
function fb_mapUpstreamError(fb_status, fb_provider) {
  if (fb_status === 400) {
    return '大模型请求参数错误，请检查模型名或消息内容。';
  }
  if (fb_status === 401) {
    return 'API Key 无效或已过期，请检查 backend/.env 中的 ' + fb_provider.apiKeyEnv + '。';
  }
  if (fb_status === 402) {
    return fb_provider.label + '账户余额不足，请先领取免费额度或充值后再试。';
  }
  if (fb_status === 403) {
    if (fb_provider.name === 'qiniu') {
      return '七牛云要求先完成实名认证才能使用该免费模型，请到 https://portal.qiniu.com/developer/user/identity 完成认证后重试。';
    }
    return fb_provider.label + '账户没有访问该模型的权限，请检查账号权限或实名认证状态。';
  }
  if (fb_status === 404) {
    return '模型名或接口地址不正确，请检查 ' + fb_provider.modelEnv + ' 与 ' + fb_provider.baseUrlEnv + '。';
  }
  if (fb_status === 429) {
    return '当前模型请求过于频繁或免费额度正在限流，请稍后再试。';
  }
  return fb_provider.label + '服务暂时不可用（HTTP ' + fb_status + '），请稍后重试。';
}

// 功能：把日志里的图片 data URL 替换成简短占位，避免控制台被 base64 淹没
function fb_sanitizeMessagesForLog(fb_messages) {
  return (fb_messages || []).map(function (fb_msg) {
    if (!fb_msg || !Array.isArray(fb_msg.content)) {
      return fb_msg;
    }

    const fb_content = fb_msg.content.map(function (fb_part) {
      if (fb_part && fb_part.type === 'image_url' && fb_part.image_url &&
          typeof fb_part.image_url.url === 'string' && fb_part.image_url.url.indexOf('data:') === 0) {
        const fb_match = fb_part.image_url.url.match(/^data:([^;]+);base64,(.*)$/);
        return {
          ...fb_part,
          image_url: {
            ...fb_part.image_url,
            url: '<图片 data URL: ' + (fb_match ? fb_match[1] : 'image') + ', ' +
              (fb_match ? fb_match[2].length : 0) + ' base64 chars>'
          }
        };
      }
      return fb_part;
    });

    return {
      ...fb_msg,
      content: fb_content
    };
  });
}

// 功能：带 Key 调用大模型，并在控制台打印发送/接收的完整数据（不打印 Key）
async function fb_callChat(fb_options) {
  const fb_label = fb_options.label || '大模型';
  const fb_provider = fb_resolveProvider(fb_options.provider);

  if (!fb_provider) {
    throw fb_createError(400, '不支持的 provider，可选值：siliconflow / qiniu。');
  }

  if (!fb_provider.apiKey) {
    throw fb_createError(500, '后端未配置 ' + fb_provider.apiKeyEnv + '，请检查 backend/.env。');
  }

  const fb_model = fb_options.model || fb_provider.model;
  const fb_payload = {
    model: fb_model,
    messages: fb_options.messages,
    temperature: typeof fb_options.temperature === 'number' ? fb_options.temperature : 0.7,
    max_tokens: typeof fb_options.maxTokens === 'number' ? fb_options.maxTokens : 1024,
    stream: false
  };

  console.log('\n========== [' + fb_label + '] 发送给大模型的数据 ==========');
  console.log(JSON.stringify({
    provider: fb_provider.name,
    providerLabel: fb_provider.label,
    model: fb_payload.model,
    messages: fb_sanitizeMessagesForLog(fb_payload.messages),
    temperature: fb_payload.temperature,
    max_tokens: fb_payload.max_tokens
  }, null, 2));
  console.log('========================================================\n');

  let fb_upstream;

  try {
    fb_upstream = await fetch(fb_provider.baseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + fb_provider.apiKey
      },
      body: JSON.stringify(fb_payload),
      signal: AbortSignal.timeout(60000)
    });
  } catch (fb_err) {
    console.error('[' + fb_label + '] 请求大模型失败：', fb_err.message);
    throw fb_createError(
      1,
      fb_err.name === 'TimeoutError'
        ? '大模型响应超时，请稍后重试。'
        : '调用大模型接口失败，请检查网络连接或后端日志。'
    );
  }

  const fb_text = await fb_upstream.text();

  console.log('\n========== [' + fb_label + '] 接收自大模型的数据 ==========');
  console.log(fb_text);
  console.log('========================================================\n');

  if (!fb_upstream.ok) {
    throw fb_createError(1, fb_mapUpstreamError(fb_upstream.status, fb_provider));
  }

  let fb_json = null;
  try {
    fb_json = JSON.parse(fb_text);
  } catch (fb_parseErr) {
    throw fb_createError(1, '大模型返回的数据格式无法解析，请稍后重试。');
  }

  const fb_choice = fb_json && fb_json.choices && fb_json.choices[0];
  const fb_content = fb_choice && fb_choice.message && fb_choice.message.content;

  if (typeof fb_content !== 'string' || !fb_content.trim()) {
    throw fb_createError(1, '大模型没有返回有效回答，请换一种问法后重试。');
  }

  return {
    provider: fb_provider.name,
    providerLabel: fb_provider.label,
    content: fb_content,
    model: fb_json.model || fb_model,
    usage: fb_json.usage || null,
    raw: fb_json
  };
}

module.exports = { fb_callChat, fb_resolveProvider, fb_mapUpstreamError };
