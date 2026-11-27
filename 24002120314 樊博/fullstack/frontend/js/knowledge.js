// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-25 | 大模型：deepseek-flash
// 文件：frontend/js/knowledge.js —— 知识库上传、列表和片段管理逻辑

(function () {
  'use strict';

  var fb_apiBase = '/api/knowledge';
  var fb_uploadUrl = fb_apiBase + '/upload';
  var fb_maxSize = 10 * 1024 * 1024;
  var fb_allowedExtensions = ['.txt', '.pdf', '.doc', '.docx', '.ppt', '.pptx'];

  var fb_drop = document.getElementById('fb_kbDrop');
  var fb_fileInput = document.getElementById('fb_kbFile');
  var fb_selectedLabel = document.getElementById('fb_kbSelectedFiles');
  var fb_uploadBtn = document.getElementById('fb_kbUploadBtn');
  var fb_uploadStatus = document.getElementById('fb_kbUploadStatus');
  var fb_list = document.getElementById('fb_kbList');
  var fb_fileCount = document.getElementById('fb_kbFileCount');
  var fb_chunkCount = document.getElementById('fb_kbChunkCount');
  var fb_refreshBtn = document.getElementById('fb_kbRefresh');
  var fb_modal = document.getElementById('fb_kbModal');
  var fb_modalTitle = document.getElementById('fb_kbModalTitle');
  var fb_modalBody = document.getElementById('fb_kbChunks');

  var fb_selectedFiles = [];
  var fb_uploading = false;

  // 功能：格式化文件大小
  function fb_formatSize(fb_bytes) {
    if (fb_bytes < 1024) {
      return fb_bytes + ' B';
    }
    if (fb_bytes < 1024 * 1024) {
      return (fb_bytes / 1024).toFixed(1) + ' KB';
    }
    return (fb_bytes / 1024 / 1024).toFixed(1) + ' MB';
  }

  // 功能：格式化上传时间
  function fb_formatDateTime(fb_value) {
    var fb_date = new Date(fb_value);
    if (isNaN(fb_date.getTime())) {
      return String(fb_value || '');
    }
    return fb_date.toLocaleString('zh-CN', { hour12: false });
  }

  // 功能：更新上传状态标签
  function fb_setUploadStatus(fb_text, fb_type) {
    fb_uploadStatus.textContent = fb_text;
    fb_uploadStatus.className = 'fb_kbStatus' + (fb_type ? ' is-' + fb_type : '');
  }

  // 功能：判断文件扩展名是否在允许列表内
  function fb_getExtension(fb_name) {
    var fb_pos = String(fb_name || '').lastIndexOf('.');
    return fb_pos === -1 ? '' : String(fb_name).slice(fb_pos).toLowerCase();
  }

  // 功能：重新显示已选文件
  function fb_renderSelected() {
    if (!fb_selectedFiles.length) {
      fb_selectedLabel.textContent = '尚未选择文件';
      return;
    }

    fb_selectedLabel.textContent = fb_selectedFiles.map(function (fb_file) {
      return fb_file.name + '（' + fb_formatSize(fb_file.size) + '）';
    }).join('、');
  }

  // 功能：接收文件选择，过滤不支持或超限的文件
  function fb_acceptFiles(fb_fileList) {
    var fb_files = Array.from(fb_fileList || []);
    var fb_errors = [];

    for (var fb_i = 0; fb_i < fb_files.length; fb_i += 1) {
      var fb_file = fb_files[fb_i];
      var fb_ext = fb_getExtension(fb_file.name);

      if (fb_allowedExtensions.indexOf(fb_ext) === -1) {
        fb_errors.push(fb_file.name + '：不支持的文件格式');
        continue;
      }

      if (fb_file.size > fb_maxSize) {
        fb_errors.push(fb_file.name + '：超过 10MB');
        continue;
      }

      var fb_duplicate = fb_selectedFiles.some(function (fb_item) {
        return fb_item.name === fb_file.name &&
          fb_item.size === fb_file.size &&
          fb_item.lastModified === fb_file.lastModified;
      });

      if (!fb_duplicate) {
        fb_selectedFiles.push(fb_file);
      }
    }

    fb_renderSelected();

    if (fb_errors.length) {
      fb_setUploadStatus(fb_errors.join('；'), 'error');
    } else if (fb_selectedFiles.length) {
      fb_setUploadStatus('已选择 ' + fb_selectedFiles.length + ' 个文件', '');
    }
  }

  // 功能：逐个上传选中的文件并输出请求/响应到控制台
  async function fb_uploadFiles() {
    if (fb_uploading || !fb_selectedFiles.length) {
      if (!fb_selectedFiles.length) {
        fb_setUploadStatus('请先选择文件', 'error');
      }
      return;
    }

    fb_uploading = true;
    fb_uploadBtn.disabled = true;

    var fb_files = fb_selectedFiles.slice();
    var fb_success = 0;
    var fb_failed = 0;
    var fb_firstError = '';

    for (var fb_i = 0; fb_i < fb_files.length; fb_i += 1) {
      var fb_file = fb_files[fb_i];
      var fb_formData = new FormData();
      fb_formData.append('file', fb_file);

      fb_setUploadStatus('正在上传 ' + (fb_i + 1) + '/' + fb_files.length + '：' + fb_file.name, 'busy');
      console.log('知识库上传请求：', {
        name: fb_file.name,
        size: fb_file.size,
        type: fb_file.type
      });

      try {
        var fb_res = await fetch(fb_uploadUrl, {
          method: 'POST',
          body: fb_formData
        });
        var fb_json = await fb_res.json();
        console.log('知识库上传响应：', fb_json);

        if (fb_json.code === 0 && fb_json.data && fb_json.data.file) {
          if (fb_json.data.file.status === 'ready') {
            fb_success += 1;
          } else {
            fb_failed += 1;
            fb_firstError = fb_firstError || (fb_json.data.file.error || fb_json.msg);
          }
        } else {
          fb_failed += 1;
          fb_firstError = fb_firstError || fb_json.msg || '上传失败';
        }
      } catch (fb_err) {
        console.error('知识库上传失败：', fb_err);
        fb_failed += 1;
        fb_firstError = fb_firstError || fb_err.message;
      }
    }

    fb_uploading = false;
    fb_uploadBtn.disabled = false;
    fb_selectedFiles = [];
    fb_fileInput.value = '';
    fb_renderSelected();

    await fb_loadKnowledge();

    if (fb_failed) {
      fb_setUploadStatus('上传完成：成功 ' + fb_success + ' 个，失败 ' + fb_failed + ' 个' +
        (fb_firstError ? '（' + fb_firstError + '）' : ''), 'error');
    } else {
      fb_setUploadStatus('上传完成：成功 ' + fb_success + ' 个', 'ok');
    }
  }

  // 功能：创建一条文件记录卡片
  function fb_createFileRow(fb_file) {
    var fb_row = document.createElement('article');
    fb_row.className = 'fb_kbFile';
    fb_row.setAttribute('data-fb-kb-name', fb_file.name);

    var fb_icon = document.createElement('span');
    fb_icon.className = 'fb_kbIcon';
    fb_icon.textContent = String(fb_file.type || '').toUpperCase();

    var fb_body = document.createElement('div');
    fb_body.className = 'fb_kbFile__body';

    var fb_name = document.createElement('h3');
    fb_name.className = 'fb_kbFile__name';
    fb_name.textContent = fb_file.name;

    var fb_badge = document.createElement('span');
    fb_badge.className = 'fb_kbBadge fb_kbBadge--' + (fb_file.status || 'processing');
    fb_badge.textContent = fb_file.status === 'ready'
      ? '已就绪'
      : (fb_file.status === 'error' ? '解析失败' : '解析中');
    fb_name.appendChild(fb_badge);

    var fb_meta = document.createElement('p');
    fb_meta.className = 'fb_kbFile__meta';
    fb_meta.textContent = String(fb_file.type || '').toUpperCase() + ' · ' +
      fb_formatSize(fb_file.size) + ' · ' + fb_file.chunks + ' 个片段 · ' +
      fb_formatDateTime(fb_file.createdAt);

    fb_body.appendChild(fb_name);
    fb_body.appendChild(fb_meta);

    if (fb_file.status === 'error' && fb_file.error) {
      var fb_error = document.createElement('p');
      fb_error.className = 'fb_kbFile__error';
      fb_error.textContent = '解析错误：' + fb_file.error;
      fb_body.appendChild(fb_error);
    }

    var fb_actions = document.createElement('div');
    fb_actions.className = 'fb_kbFile__actions';

    var fb_chunksBtn = document.createElement('button');
    fb_chunksBtn.type = 'button';
    fb_chunksBtn.className = 'fb_kbAction';
    fb_chunksBtn.textContent = '查看片段';
    fb_chunksBtn.setAttribute('data-fb-kb-action', 'chunks');
    fb_chunksBtn.setAttribute('data-fb-kb-id', String(fb_file.id));

    var fb_deleteBtn = document.createElement('button');
    fb_deleteBtn.type = 'button';
    fb_deleteBtn.className = 'fb_kbAction fb_kbAction--danger';
    fb_deleteBtn.textContent = '删除';
    fb_deleteBtn.setAttribute('data-fb-kb-action', 'delete');
    fb_deleteBtn.setAttribute('data-fb-kb-id', String(fb_file.id));

    fb_actions.appendChild(fb_chunksBtn);
    fb_actions.appendChild(fb_deleteBtn);

    fb_row.appendChild(fb_icon);
    fb_row.appendChild(fb_body);
    fb_row.appendChild(fb_actions);

    return fb_row;
  }

  // 功能：渲染知识库文件列表
  function fb_renderFiles(fb_files) {
    fb_list.innerHTML = '';

    if (!fb_files.length) {
      var fb_empty = document.createElement('p');
      fb_empty.className = 'fb_kbEmpty';
      fb_empty.textContent = '还没有知识库文件，先上传一个 DOCX、PPTX、PDF 或 TXT 吧。';
      fb_list.appendChild(fb_empty);
      return;
    }

    var fb_fragment = document.createDocumentFragment();
    for (var fb_i = 0; fb_i < fb_files.length; fb_i += 1) {
      fb_fragment.appendChild(fb_createFileRow(fb_files[fb_i]));
    }
    fb_list.appendChild(fb_fragment);
  }

  // 功能：加载知识库文件列表和统计
  async function fb_loadKnowledge() {
    try {
      var fb_res = await fetch(fb_apiBase, { cache: 'no-store' });
      var fb_json = await fb_res.json();
      console.log('知识库列表响应：', fb_json);

      if (fb_json.code !== 0) {
        throw new Error(fb_json.msg || '获取知识库失败');
      }

      var fb_data = fb_json.data || {};
      fb_fileCount.textContent = String(fb_data.total || 0);
      fb_chunkCount.textContent = String(fb_data.chunks || 0);

      var fb_readyCount = (fb_data.files || []).filter(function (fb_file) {
        return fb_file.status === 'ready';
      }).length;

      fb_setUploadStatus(
        fb_data.total ? ('共 ' + fb_data.total + ' 个文件，' + fb_readyCount + ' 个已就绪') : '知识库为空',
        fb_data.total && fb_readyCount === fb_data.total ? 'ok' : ''
      );

      fb_renderFiles(fb_data.files || []);
    } catch (fb_err) {
      console.error('加载知识库失败：', fb_err);
      fb_fileCount.textContent = '0';
      fb_chunkCount.textContent = '0';
      fb_setUploadStatus('加载失败：' + fb_err.message, 'error');
      fb_list.innerHTML = '';

      var fb_error = document.createElement('p');
      fb_error.className = 'fb_kbEmpty';
      fb_error.textContent = '加载知识库失败：' + fb_err.message;
      fb_list.appendChild(fb_error);
    }
  }

  // 功能：删除一个知识库文件
  async function fb_deleteFile(fb_id, fb_name) {
    if (!window.confirm('确定删除「' + fb_name + '」及其全部片段吗？')) {
      return;
    }

    try {
      var fb_res = await fetch(fb_apiBase + '/' + fb_id, { method: 'DELETE' });
      var fb_json = await fb_res.json();
      console.log('知识库删除响应：', fb_json);

      if (fb_json.code !== 0) {
        throw new Error(fb_json.msg || '删除失败');
      }

      await fb_loadKnowledge();
      fb_setUploadStatus('已删除：' + fb_name, 'ok');
    } catch (fb_err) {
      console.error('删除知识库文件失败：', fb_err);
      fb_setUploadStatus('删除失败：' + fb_err.message, 'error');
    }
  }

  // 功能：打开某个文件的片段预览
  async function fb_openChunks(fb_id, fb_name) {
    fb_modalTitle.textContent = fb_name + ' · 片段';
    fb_modalBody.innerHTML = '<p class="fb_kbEmpty">加载中…</p>';
    fb_modal.hidden = false;
    document.body.style.overflow = 'hidden';

    try {
      var fb_res = await fetch(fb_apiBase + '/' + fb_id + '/chunks', { cache: 'no-store' });
      var fb_json = await fb_res.json();
      console.log('知识库片段响应：', fb_json);

      if (fb_json.code !== 0) {
        throw new Error(fb_json.msg || '获取片段失败');
      }

      fb_modalBody.innerHTML = '';
      var fb_chunks = (fb_json.data && fb_json.data.chunks) || [];

      if (!fb_chunks.length) {
        fb_modalBody.innerHTML = '<p class="fb_kbEmpty">这个文件还没有片段。</p>';
        return;
      }

      for (var fb_i = 0; fb_i < fb_chunks.length; fb_i += 1) {
        var fb_chunk = fb_chunks[fb_i];
        var fb_article = document.createElement('article');
        fb_article.className = 'fb_kbChunk';

        var fb_index = document.createElement('p');
        fb_index.className = 'fb_kbChunk__index';
        fb_index.textContent = '片段 #' + (fb_chunk.index + 1);

        var fb_text = document.createElement('p');
        fb_text.className = 'fb_kbChunk__text';
        fb_text.textContent = fb_chunk.content;

        fb_article.appendChild(fb_index);
        fb_article.appendChild(fb_text);
        fb_modalBody.appendChild(fb_article);
      }
    } catch (fb_err) {
      console.error('获取知识库片段失败：', fb_err);
      fb_modalBody.innerHTML = '';
      var fb_error = document.createElement('p');
      fb_error.className = 'fb_kbEmpty';
      fb_error.textContent = '获取片段失败：' + fb_err.message;
      fb_modalBody.appendChild(fb_error);
    }
  }

  // 功能：关闭片段预览
  function fb_closeModal() {
    fb_modal.hidden = true;
    document.body.style.overflow = '';
  }

  // 功能：绑定拖拽、选择、上传、刷新和列表事件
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
      fb_acceptFiles(fb_event.dataTransfer && fb_event.dataTransfer.files);
    });

    fb_fileInput.addEventListener('change', function () {
      fb_acceptFiles(fb_fileInput.files);
    });

    fb_uploadBtn.addEventListener('click', fb_uploadFiles);
    fb_refreshBtn.addEventListener('click', fb_loadKnowledge);

    fb_list.addEventListener('click', function (fb_event) {
      var fb_button = fb_event.target.closest('[data-fb-kb-action]');
      if (!fb_button) {
        return;
      }

      var fb_id = Number(fb_button.getAttribute('data-fb-kb-id'));
      var fb_action = fb_button.getAttribute('data-fb-kb-action');
      var fb_row = fb_button.closest('.fb_kbFile');
      var fb_name = fb_row ? (fb_row.getAttribute('data-fb-kb-name') || '文件') : '文件';

      if (fb_action === 'chunks') {
        fb_openChunks(fb_id, fb_name);
      } else if (fb_action === 'delete') {
        fb_deleteFile(fb_id, fb_name);
      }
    });

    fb_modal.addEventListener('click', function (fb_event) {
      if (fb_event.target.closest('[data-fb-kb-close]')) {
        fb_closeModal();
      }
    });

    document.addEventListener('keydown', function (fb_event) {
      if (fb_event.key === 'Escape' && !fb_modal.hidden) {
        fb_closeModal();
      }
    });
  }

  fb_bindEvents();
  fb_loadKnowledge();
})();
