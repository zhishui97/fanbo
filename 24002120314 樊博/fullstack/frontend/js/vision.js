// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-27 | 大模型：deepseek-flash
// 文件：frontend/js/vision.js —— 图像识别页逻辑

(function () {
  'use strict';

  var fb_apiUrl = '/api/vision';
  var fb_maxSize = 10 * 1024 * 1024;
  var fb_allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/bmp'];

  var fb_drop = document.getElementById('fb_visDrop');
  var fb_fileInput = document.getElementById('fb_visFile');
  var fb_previewWrap = document.getElementById('fb_visPreviewWrap');
  var fb_preview = document.getElementById('fb_visPreview');
  var fb_fileName = document.getElementById('fb_visFileName');
  var fb_submitBtn = document.getElementById('fb_visSubmit');
  var fb_clearBtn = document.getElementById('fb_visClear');
  var fb_status = document.getElementById('fb_visStatus');
  var fb_result = document.getElementById('fb_visResult');
  var fb_meta = document.getElementById('fb_visMeta');

  var fb_file = null;
  var fb_objectUrl = '';
  var fb_busy = false;

  // 功能：格式化图片大小
  function fb_formatSize(fb_bytes) {
    if (fb_bytes < 1024) {
      return fb_bytes + ' B';
    }
    if (fb_bytes < 1024 * 1024) {
      return (fb_bytes / 1024).toFixed(1) + ' KB';
    }
    return (fb_bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  // 功能：更新状态标签
  function fb_setStatus(fb_text, fb_type) {
    fb_status.textContent = fb_text;
    fb_status.className = 'fb_visStatus' + (fb_type ? ' is-' + fb_type : '');
  }

  // 功能：清空结果区
  function fb_resetResult() {
    fb_result.innerHTML = '';
    var fb_empty = document.createElement('p');
    fb_empty.className = 'fb_visEmpty';
    fb_empty.textContent = '上传图片后点击「识别图片」。';
    fb_result.appendChild(fb_empty);
    fb_meta.textContent = '—';
  }

  // 功能：释放上一张预览图的 object URL
  function fb_revokePreview() {
    if (fb_objectUrl) {
      URL.revokeObjectURL(fb_objectUrl);
      fb_objectUrl = '';
    }
  }

  // 功能：设置待识别图片并显示预览
  function fb_setFile(fb_selected) {
    if (!fb_selected || fb_busy) {
      return;
    }

    if (fb_allowedTypes.indexOf(fb_selected.type) === -1) {
      fb_setStatus('仅支持 JPG / PNG / WebP / GIF / BMP 图片', 'error');
      return;
    }

    if (fb_selected.size > fb_maxSize) {
      fb_setStatus('图片超过 10MB 限制', 'error');
      return;
    }

    fb_file = fb_selected;
    fb_revokePreview();
    fb_objectUrl = URL.createObjectURL(fb_selected);
    fb_preview.src = fb_objectUrl;
    fb_previewWrap.hidden = false;
    fb_fileName.textContent = fb_selected.name + '（' + fb_formatSize(fb_selected.size) + '）';
    fb_submitBtn.disabled = false;
    fb_clearBtn.disabled = false;
    fb_resetResult();
    fb_setStatus('已选择图片', '');
  }

  // 功能：清除图片、预览和结果
  function fb_clear() {
    if (fb_busy) {
      return;
    }

    fb_file = null;
    fb_fileInput.value = '';
    fb_revokePreview();
    fb_preview.removeAttribute('src');
    fb_previewWrap.hidden = true;
    fb_fileName.textContent = '尚未选择图片';
    fb_submitBtn.disabled = true;
    fb_clearBtn.disabled = true;
    fb_resetResult();
    fb_setStatus('等待上传', '');
  }

  // 功能：切换识别中状态，禁用按钮
  function fb_setBusy(fb_newBusy) {
    fb_busy = fb_newBusy;
    fb_submitBtn.disabled = fb_newBusy || !fb_file;
    fb_clearBtn.disabled = fb_newBusy || !fb_file;
    fb_submitBtn.textContent = fb_newBusy ? '识别中…' : '识别图片';
  }

  // 功能：显示识别中的加载状态
  function fb_showLoading() {
    fb_result.innerHTML = '';
    var fb_loading = document.createElement('div');
    fb_loading.className = 'fb_visLoading';
    var fb_spinner = document.createElement('span');
    fb_spinner.className = 'fb_visSpinner';
    var fb_text = document.createElement('span');
    fb_text.textContent = '正在识别图片，请稍候…';
    fb_loading.appendChild(fb_spinner);
    fb_loading.appendChild(fb_text);
    fb_result.appendChild(fb_loading);
    fb_meta.textContent = '识别中…';
  }

  // 功能：把网络错误转成中文提示
  function fb_friendlyError(fb_err) {
    var fb_text = fb_err && fb_err.message ? fb_err.message : '未知错误';

    if (fb_text === 'Failed to fetch' || fb_text === 'NetworkError when attempting to fetch resource.') {
      return '无法连接后端，请确认已双击 start.bat 启动服务，并通过 http://localhost:8314/vision.html 访问本页。';
    }

    return fb_text;
  }

  // 功能：渲染识别结果
  function fb_renderResult(fb_data) {
    var fb_description = String(fb_data.description || '')
      .replace(/\*\*(.*?)\*\*/g, '$1')
      .replace(/`/g, '');

    fb_result.innerHTML = '';

    var fb_text = document.createElement('div');
    fb_text.className = 'fb_visDescription';
    fb_text.textContent = fb_description;

    var fb_usage = fb_data.usage && typeof fb_data.usage.total_tokens === 'number'
      ? fb_data.usage.total_tokens
      : null;

    var fb_resultMeta = document.createElement('p');
    fb_resultMeta.className = 'fb_visResultMeta';
    fb_resultMeta.textContent = '模型：' + (fb_data.model || '—') +
      ' · 服务商：' + (fb_data.providerLabel || fb_data.provider || '—') +
      (fb_usage !== null ? ' · tokens：' + fb_usage : '');

    fb_result.appendChild(fb_text);
    fb_result.appendChild(fb_resultMeta);

    fb_meta.textContent = fb_data.model || '识别完成';
    fb_setStatus('识别完成', 'ok');
  }

  // 功能：显示识别错误
  function fb_showError(fb_message) {
    fb_result.innerHTML = '';
    var fb_error = document.createElement('div');
    fb_error.className = 'fb_visError';
    fb_error.textContent = fb_message;
    fb_result.appendChild(fb_error);
    fb_meta.textContent = '识别失败';
    fb_setStatus('识别失败', 'error');
  }

  // 功能：上传图片并请求视觉模型描述
  async function fb_recognize() {
    if (!fb_file || fb_busy) {
      return;
    }

    var fb_formData = new FormData();
    fb_formData.append('image', fb_file);

    console.log('图像识别请求：', {
      name: fb_file.name,
      type: fb_file.type,
      size: fb_file.size
    });

    fb_setBusy(true);
    fb_setStatus('识别中…', 'busy');
    fb_showLoading();

    try {
      var fb_res = await fetch(fb_apiUrl, {
        method: 'POST',
        body: fb_formData
      });
      var fb_json = await fb_res.json();
      console.log('图像识别响应：', fb_json);

      if (fb_json.code !== 0) {
        throw new Error(fb_json.msg || '图像识别失败');
      }

      if (!fb_json.data || !fb_json.data.description) {
        throw new Error('接口没有返回图片描述');
      }

      fb_renderResult(fb_json.data);
    } catch (fb_err) {
      console.error('图像识别失败：', fb_err);
      fb_showError('识别失败：' + fb_friendlyError(fb_err));
    } finally {
      fb_setBusy(false);
    }
  }

  // 功能：绑定拖拽、选择、识别和清除事件
  function fb_bindEvents() {
    fb_drop.addEventListener('click', function (fb_event) {
      if (fb_event.target === fb_fileInput) {
        return;
      }
      fb_fileInput.click();
    });

    fb_drop.addEventListener('keydown', function (fb_event) {
      if (fb_event.key === 'Enter' || fb_event.key === ' ') {
        fb_event.preventDefault();
        fb_fileInput.click();
      }
    });

    fb_drop.addEventListener('dragover', function (fb_event) {
      fb_event.preventDefault();
      fb_drop.classList.add('is-dragover');
    });

    fb_drop.addEventListener('dragleave', function () {
      fb_drop.classList.remove('is-dragover');
    });

    fb_drop.addEventListener('drop', function (fb_event) {
      fb_event.preventDefault();
      fb_drop.classList.remove('is-dragover');
      if (fb_event.dataTransfer && fb_event.dataTransfer.files.length) {
        fb_setFile(fb_event.dataTransfer.files[0]);
      }
    });

    fb_fileInput.addEventListener('change', function () {
      if (fb_fileInput.files && fb_fileInput.files.length) {
        fb_setFile(fb_fileInput.files[0]);
      }
    });

    fb_submitBtn.addEventListener('click', fb_recognize);
    fb_clearBtn.addEventListener('click', fb_clear);

    window.addEventListener('beforeunload', fb_revokePreview);
  }

  fb_bindEvents();
  fb_resetResult();
})();
