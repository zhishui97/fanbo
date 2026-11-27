// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-27 | 大模型：deepseek-flash
// 文件：frontend/js/speech.js —— 语音识别页逻辑

(function () {
  'use strict';

  var fb_apiUrl = '/api/speech';
  var fb_maxSize = 25 * 1024 * 1024;
  var fb_allowedMimeTypes = [
    'audio/wav', 'audio/x-wav', 'audio/wave', 'audio/mpeg', 'audio/mp3',
    'audio/mp4', 'audio/x-m4a', 'audio/m4a', 'audio/webm', 'audio/ogg',
    'audio/flac', 'audio/x-flac'
  ];
  var fb_allowedExtensions = ['.wav', '.mp3', '.m4a', '.webm', '.ogg', '.flac'];

  var fb_drop = document.getElementById('fb_speechDrop');
  var fb_fileInput = document.getElementById('fb_speechFile');
  var fb_audioWrap = document.getElementById('fb_speechAudioWrap');
  var fb_audio = document.getElementById('fb_speechAudio');
  var fb_fileName = document.getElementById('fb_speechFileName');
  var fb_recordBtn = document.getElementById('fb_speechRecord');
  var fb_submitBtn = document.getElementById('fb_speechSubmit');
  var fb_clearBtn = document.getElementById('fb_speechClear');
  var fb_language = document.getElementById('fb_speechLanguage');
  var fb_status = document.getElementById('fb_speechStatus');
  var fb_result = document.getElementById('fb_speechResult');
  var fb_meta = document.getElementById('fb_speechMeta');
  var fb_copyBtn = document.getElementById('fb_speechCopy');

  var fb_audioFile = null;
  var fb_objectUrl = '';
  var fb_busy = false;
  var fb_recording = false;
  var fb_mediaRecorder = null;
  var fb_mediaStream = null;
  var fb_recordChunks = [];
  var fb_recordTimer = 0;
  var fb_recordSeconds = 0;
  var fb_currentText = '';

  // 功能：格式化音频大小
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
    fb_status.className = 'fb_speechStatus' + (fb_type ? ' is-' + fb_type : '');
  }

  // 功能：清空识别结果
  function fb_resetResult() {
    fb_currentText = '';
    fb_result.innerHTML = '';
    var fb_empty = document.createElement('p');
    fb_empty.className = 'fb_speechEmpty';
    fb_empty.textContent = '上传或录制语音后点击「识别语音」。';
    fb_result.appendChild(fb_empty);
    fb_meta.textContent = '—';
    fb_copyBtn.disabled = true;
  }

  // 功能：释放音频预览的 object URL
  function fb_revokeAudioUrl() {
    if (fb_objectUrl) {
      URL.revokeObjectURL(fb_objectUrl);
      fb_objectUrl = '';
    }
  }

  // 功能：判断音频扩展名
  function fb_getExtension(fb_name) {
    var fb_pos = String(fb_name || '').lastIndexOf('.');
    return fb_pos === -1 ? '' : String(fb_name).slice(fb_pos).toLowerCase();
  }

  // 功能：设置待识别音频并显示播放器
  function fb_setAudioFile(fb_file) {
    if (!fb_file || fb_busy || fb_recording) {
      return;
    }

    var fb_ext = fb_getExtension(fb_file.name);
    var fb_typeOk = fb_allowedMimeTypes.indexOf(fb_file.type) !== -1;
    var fb_extOk = fb_allowedExtensions.indexOf(fb_ext) !== -1;

    if (!fb_typeOk && !fb_extOk) {
      fb_setStatus('仅支持 WAV / MP3 / M4A / WebM / OGG / FLAC 音频', 'error');
      return;
    }

    if (fb_file.size > fb_maxSize) {
      fb_setStatus('音频超过 25MB 限制', 'error');
      return;
    }

    fb_audioFile = fb_file;
    fb_revokeAudioUrl();
    fb_objectUrl = URL.createObjectURL(fb_file);
    fb_audio.src = fb_objectUrl;
    fb_audioWrap.hidden = false;
    fb_audio.load();
    fb_fileName.textContent = fb_file.name + '（' + fb_formatSize(fb_file.size) + '）';
    fb_submitBtn.disabled = false;
    fb_clearBtn.disabled = false;
    fb_resetResult();
    fb_setStatus('已选择音频', '');
  }

  // 功能：清除音频、播放器和识别结果
  function fb_clear() {
    if (fb_busy || fb_recording) {
      return;
    }

    fb_audioFile = null;
    fb_fileInput.value = '';
    fb_audio.pause();
    fb_audio.removeAttribute('src');
    fb_audio.load();
    fb_audioWrap.hidden = true;
    fb_revokeAudioUrl();
    fb_fileName.textContent = '尚未选择音频';
    fb_submitBtn.disabled = true;
    fb_clearBtn.disabled = true;
    fb_resetResult();
    fb_setStatus('等待上传', '');
  }

  // 功能：切换识别中状态
  function fb_setBusy(fb_newBusy) {
    fb_busy = fb_newBusy;
    fb_submitBtn.disabled = fb_newBusy || !fb_audioFile || fb_recording;
    fb_clearBtn.disabled = fb_newBusy || !fb_audioFile || fb_recording;
    fb_recordBtn.disabled = fb_newBusy || fb_recording;
    fb_submitBtn.textContent = fb_newBusy ? '识别中…' : '识别语音';
  }

  // 功能：显示识别中的加载状态
  function fb_showLoading() {
    fb_result.innerHTML = '';
    var fb_loading = document.createElement('div');
    fb_loading.className = 'fb_speechLoading';
    var fb_spinner = document.createElement('span');
    fb_spinner.className = 'fb_speechSpinner';
    var fb_text = document.createElement('span');
    fb_text.textContent = '正在识别语音，请稍候…';
    fb_loading.appendChild(fb_spinner);
    fb_loading.appendChild(fb_text);
    fb_result.appendChild(fb_loading);
    fb_meta.textContent = '识别中…';
    fb_copyBtn.disabled = true;
  }

  // 功能：把网络错误转成中文提示
  function fb_friendlyError(fb_err) {
    var fb_text = fb_err && fb_err.message ? fb_err.message : '未知错误';

    if (fb_text === 'Failed to fetch' || fb_text === 'NetworkError when attempting to fetch resource.') {
      return '无法连接后端，请确认已双击 start.bat 启动服务，并通过 http://localhost:8314/speech.html 访问本页。';
    }

    return fb_text;
  }

  // 功能：渲染语音识别文字和元信息
  function fb_renderResult(fb_data) {
    fb_currentText = String(fb_data.text || '');
    fb_result.innerHTML = '';

    var fb_text = document.createElement('div');
    fb_text.className = 'fb_speechText';
    fb_text.textContent = fb_currentText;

    var fb_seconds = fb_data.usage && typeof fb_data.usage.seconds === 'number'
      ? fb_data.usage.seconds
      : null;

    var fb_resultMeta = document.createElement('p');
    fb_resultMeta.className = 'fb_speechResultMeta';
    fb_resultMeta.textContent = '模型：' + (fb_data.model || '—') +
      ' · 服务商：' + (fb_data.providerLabel || fb_data.provider || '—') +
      (fb_seconds !== null ? ' · 音频时长：' + fb_seconds + ' 秒' : '');

    fb_result.appendChild(fb_text);
    fb_result.appendChild(fb_resultMeta);

    fb_meta.textContent = fb_data.model || '识别完成';
    fb_copyBtn.disabled = !fb_currentText;
    fb_setStatus('识别完成', 'ok');
  }

  // 功能：显示识别错误
  function fb_showError(fb_message) {
    fb_currentText = '';
    fb_result.innerHTML = '';
    var fb_error = document.createElement('div');
    fb_error.className = 'fb_speechError';
    fb_error.textContent = fb_message;
    fb_result.appendChild(fb_error);
    fb_meta.textContent = '识别失败';
    fb_copyBtn.disabled = true;
    fb_setStatus('识别失败', 'error');
  }

  // 功能：上传音频并请求七牛语音识别
  async function fb_recognize() {
    if (!fb_audioFile || fb_busy || fb_recording) {
      return;
    }

    var fb_formData = new FormData();
    fb_formData.append('audio', fb_audioFile);

    var fb_languageValue = fb_language ? fb_language.value : 'auto';
    if (fb_languageValue && fb_languageValue !== 'auto') {
      fb_formData.append('language', fb_languageValue);
    }

    console.log('语音识别请求：', {
      name: fb_audioFile.name,
      type: fb_audioFile.type,
      size: fb_audioFile.size,
      language: fb_languageValue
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
      console.log('语音识别响应：', fb_json);

      if (fb_json.code !== 0) {
        throw new Error(fb_json.msg || '语音识别失败');
      }

      if (!fb_json.data || !fb_json.data.text) {
        throw new Error('接口没有返回识别文字');
      }

      fb_renderResult(fb_json.data);
    } catch (fb_err) {
      console.error('语音识别失败：', fb_err);
      fb_showError('识别失败：' + fb_friendlyError(fb_err));
    } finally {
      fb_setBusy(false);
    }
  }

  // 功能：把 AudioBuffer 编码成 16-bit PCM WAV Blob
  function fb_encodeWav(fb_audioBuffer) {
    var fb_channels = fb_audioBuffer.numberOfChannels;
    var fb_sampleRate = fb_audioBuffer.sampleRate;
    var fb_frames = fb_audioBuffer.length;
    var fb_blockAlign = fb_channels * 2;
    var fb_dataSize = fb_frames * fb_blockAlign;
    var fb_buffer = new ArrayBuffer(44 + fb_dataSize);
    var fb_view = new DataView(fb_buffer);

    // 功能：在 DataView 指定位置写入 ASCII 字符串
    function fb_writeString(fb_offset, fb_text) {
      for (var fb_i = 0; fb_i < fb_text.length; fb_i += 1) {
        fb_view.setUint8(fb_offset + fb_i, fb_text.charCodeAt(fb_i));
      }
    }

    fb_writeString(0, 'RIFF');
    fb_view.setUint32(4, 36 + fb_dataSize, true);
    fb_writeString(8, 'WAVE');
    fb_writeString(12, 'fmt ');
    fb_view.setUint32(16, 16, true);
    fb_view.setUint16(20, 1, true);
    fb_view.setUint16(22, fb_channels, true);
    fb_view.setUint32(24, fb_sampleRate, true);
    fb_view.setUint32(28, fb_sampleRate * fb_blockAlign, true);
    fb_view.setUint16(32, fb_blockAlign, true);
    fb_view.setUint16(34, 16, true);
    fb_writeString(36, 'data');
    fb_view.setUint32(40, fb_dataSize, true);

    var fb_channelData = [];
    for (var fb_c = 0; fb_c < fb_channels; fb_c += 1) {
      fb_channelData.push(fb_audioBuffer.getChannelData(fb_c));
    }

    var fb_offset = 44;
    for (var fb_frame = 0; fb_frame < fb_frames; fb_frame += 1) {
      for (var fb_ch = 0; fb_ch < fb_channels; fb_ch += 1) {
        var fb_sample = Math.max(-1, Math.min(1, fb_channelData[fb_ch][fb_frame]));
        fb_view.setInt16(fb_offset, fb_sample < 0 ? fb_sample * 0x8000 : fb_sample * 0x7FFF, true);
        fb_offset += 2;
      }
    }

    return new Blob([fb_buffer], { type: 'audio/wav' });
  }

  // 功能：把 MediaRecorder 录制的 WebM/OGG 转成 16kHz 单声道 WAV
  async function fb_convertRecordingToWav(fb_blob) {
    var fb_arrayBuffer = await fb_blob.arrayBuffer();
    var fb_AudioContext = window.AudioContext || window.webkitAudioContext;

    if (!fb_AudioContext) {
      throw new Error('浏览器不支持音频转换');
    }

    var fb_context = new fb_AudioContext();

    try {
      var fb_decoded = await fb_context.decodeAudioData(fb_arrayBuffer);
      var fb_OfflineContext = window.OfflineAudioContext || window.webkitOfflineAudioContext;

      if (!fb_OfflineContext) {
        return fb_encodeWav(fb_decoded);
      }

      var fb_targetRate = 16000;
      var fb_targetLength = Math.max(1, Math.ceil(fb_decoded.duration * fb_targetRate));
      var fb_offline = new fb_OfflineContext(1, fb_targetLength, fb_targetRate);
      var fb_source = fb_offline.createBufferSource();
      fb_source.buffer = fb_decoded;
      fb_source.connect(fb_offline.destination);
      fb_source.start(0);

      var fb_rendered = await fb_offline.startRendering();
      return fb_encodeWav(fb_rendered);
    } finally {
      if (typeof fb_context.close === 'function') {
        await fb_context.close();
      }
    }
  }

  // 功能：开始或停止麦克风录音
  async function fb_toggleRecording() {
    if (fb_busy) {
      return;
    }

    if (fb_recording) {
      fb_stopRecording();
      return;
    }

    if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function' ||
        typeof window.MediaRecorder === 'undefined') {
      fb_setStatus('当前浏览器不支持录音，请直接上传音频文件', 'error');
      return;
    }

    try {
      fb_mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (fb_err) {
      console.error('获取麦克风失败：', fb_err);
      fb_setStatus('无法使用麦克风，请允许麦克风权限或直接上传音频', 'error');
      return;
    }

    var fb_mimeType = '';
    var fb_candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus'];

    for (var fb_i = 0; fb_i < fb_candidates.length; fb_i += 1) {
      if (typeof MediaRecorder.isTypeSupported === 'function' &&
          MediaRecorder.isTypeSupported(fb_candidates[fb_i])) {
        fb_mimeType = fb_candidates[fb_i];
        break;
      }
    }

    try {
      fb_mediaRecorder = fb_mimeType
        ? new MediaRecorder(fb_mediaStream, { mimeType: fb_mimeType })
        : new MediaRecorder(fb_mediaStream);
    } catch (fb_err) {
      console.error('创建录音器失败：', fb_err);
      fb_mediaStream.getTracks().forEach(function (fb_track) { fb_track.stop(); });
      fb_mediaStream = null;
      fb_setStatus('创建录音器失败，请直接上传音频', 'error');
      return;
    }

    fb_recordChunks = [];
    fb_recordSeconds = 0;
    fb_recording = true;

    fb_mediaRecorder.addEventListener('dataavailable', function (fb_event) {
      if (fb_event.data && fb_event.data.size > 0) {
        fb_recordChunks.push(fb_event.data);
      }
    });

    fb_mediaRecorder.addEventListener('stop', async function () {
      window.clearInterval(fb_recordTimer);
      fb_recordTimer = 0;

      if (fb_mediaStream) {
        fb_mediaStream.getTracks().forEach(function (fb_track) { fb_track.stop(); });
        fb_mediaStream = null;
      }

      fb_recording = false;
      fb_recordBtn.classList.remove('is-recording');
      fb_recordBtn.textContent = '开始录音';
      fb_recordBtn.disabled = false;

      if (!fb_recordChunks.length) {
        fb_clearBtn.disabled = !fb_audioFile;
        fb_submitBtn.disabled = !fb_audioFile;
        fb_setStatus('没有录到声音，请重试', 'error');
        return;
      }

      var fb_type = (fb_mediaRecorder && fb_mediaRecorder.mimeType) || fb_mimeType || 'audio/webm';
      var fb_blob = new Blob(fb_recordChunks, { type: fb_type });
      fb_recordChunks = [];
      fb_mediaRecorder = null;
      fb_recordBtn.disabled = true;
      fb_setStatus('正在转换录音…', 'busy');

      try {
        var fb_wavBlob = await fb_convertRecordingToWav(fb_blob);
        var fb_file = new File([fb_wavBlob], '录音-' + Date.now() + '.wav', { type: 'audio/wav' });
        fb_setAudioFile(fb_file);
        fb_setStatus('录音完成，可以识别', '');
      } catch (fb_err) {
        console.error('录音转换为 WAV 失败：', fb_err);
        fb_setStatus('录音转换失败，请直接上传 WAV / MP3', 'error');
      } finally {
        fb_recordBtn.disabled = false;
      }
    });

    fb_recordBtn.textContent = '停止录音';
    fb_recordBtn.classList.add('is-recording');
    fb_clearBtn.disabled = true;
    fb_submitBtn.disabled = true;
    fb_setStatus('录音中… 00:00', 'recording');

    fb_recordTimer = window.setInterval(function () {
      fb_recordSeconds += 1;
      var fb_minutes = String(Math.floor(fb_recordSeconds / 60)).padStart(2, '0');
      var fb_rest = String(fb_recordSeconds % 60).padStart(2, '0');
      fb_setStatus('录音中… ' + fb_minutes + ':' + fb_rest, 'recording');
    }, 1000);

    fb_mediaRecorder.start();
  }

  // 功能：停止录音并触发保存
  function fb_stopRecording() {
    if (!fb_recording || !fb_mediaRecorder) {
      return;
    }

    fb_recordBtn.disabled = true;
    fb_setStatus('正在结束录音…', 'busy');

    try {
      fb_mediaRecorder.stop();
    } catch (fb_err) {
      console.error('停止录音失败：', fb_err);
      fb_recording = false;
      fb_recordBtn.disabled = false;
      fb_recordBtn.textContent = '开始录音';
      fb_recordBtn.classList.remove('is-recording');
      fb_setStatus('停止录音失败，请重试', 'error');
    }
  }

  // 功能：复制识别文字
  async function fb_copyText() {
    if (!fb_currentText) {
      return;
    }

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(fb_currentText);
      } else {
        var fb_textarea = document.createElement('textarea');
        fb_textarea.value = fb_currentText;
        fb_textarea.style.position = 'fixed';
        fb_textarea.style.opacity = '0';
        document.body.appendChild(fb_textarea);
        fb_textarea.select();
        document.execCommand('copy');
        document.body.removeChild(fb_textarea);
      }
      fb_setStatus('已复制文字', 'ok');
    } catch (fb_err) {
      console.error('复制失败：', fb_err);
      fb_setStatus('复制失败，请手动选择文字', 'error');
    }
  }

  // 功能：绑定拖拽、选择、录音、识别、清除和复制事件
  function fb_bindEvents() {
    fb_drop.addEventListener('click', function (fb_event) {
      if (fb_event.target === fb_fileInput || fb_event.target.closest('.fb_speechAudioWrap')) {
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
        fb_setAudioFile(fb_event.dataTransfer.files[0]);
      }
    });

    fb_fileInput.addEventListener('change', function () {
      if (fb_fileInput.files && fb_fileInput.files.length) {
        fb_setAudioFile(fb_fileInput.files[0]);
      }
    });

    fb_recordBtn.addEventListener('click', fb_toggleRecording);
    fb_submitBtn.addEventListener('click', fb_recognize);
    fb_clearBtn.addEventListener('click', fb_clear);
    fb_copyBtn.addEventListener('click', fb_copyText);

    window.addEventListener('beforeunload', function () {
      if (fb_mediaStream) {
        fb_mediaStream.getTracks().forEach(function (fb_track) { fb_track.stop(); });
      }
      fb_revokeAudioUrl();
    });
  }

  // 功能：页面初始化
  function fb_init() {
    fb_resetResult();
    fb_setStatus('等待上传', '');
    fb_copyBtn.disabled = true;

    if (!navigator.mediaDevices || typeof window.MediaRecorder === 'undefined') {
      fb_recordBtn.disabled = true;
      fb_recordBtn.title = '当前浏览器不支持录音，请直接上传音频文件';
    }
  }

  fb_bindEvents();
  fb_init();
})();
