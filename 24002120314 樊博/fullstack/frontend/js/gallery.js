// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：frontend/js/gallery.js —— 科技图集列表页逻辑

(function () {
  'use strict';

  var fb_apiUrl = '/api/gallery';
  var fb_apiLink = document.getElementById('fb_galleryApiLink');
  var fb_count = document.getElementById('fb_galleryCount');
  var fb_gridRoot = document.getElementById('fb_galleryGrid');

  // 封面加载失败时的本地占位图（不依赖任何网络资源）
  var fb_coverFallback = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">' +
    '<defs><linearGradient id="fb_g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#16214a"/><stop offset="1" stop-color="#123f46"/>' +
    '</linearGradient></defs>' +
    '<rect width="640" height="480" fill="url(#fb_g)"/>' +
    '<g stroke="#5eead4" stroke-opacity="0.25" stroke-width="2">' +
    '<path d="M0 120 H640 M0 240 H640 M0 360 H640"/>' +
    '<path d="M160 0 V480 M320 0 V480 M480 0 V480"/>' +
    '</g>' +
    '<circle cx="500" cy="140" r="80" fill="rgba(94,234,212,0.12)"/>' +
    '<text x="40" y="250" fill="#5eead4" font-family="Segoe UI, Microsoft YaHei, sans-serif" ' +
    'font-size="40" font-weight="700">科技图集</text>' +
    '<text x="42" y="290" fill="#93a0c9" font-family="Segoe UI, Microsoft YaHei, sans-serif" ' +
    'font-size="20">GALLERY</text>' +
    '</svg>'
  );

  // 功能：把接口地址补全为完整 URL，方便直接点开验证
  function fb_showApiUrl() {
    if (!fb_apiLink) {
      return;
    }
    fb_apiLink.textContent = window.location.origin + fb_apiUrl;
    fb_apiLink.href = fb_apiUrl;
  }

  // 功能：格式化创建时间，统一显示到分钟（YYYY-MM-DD HH:mm）
  function fb_formatTime(fb_value) {
    var fb_text = String(fb_value || '');
    return fb_text.replace('T', ' ').slice(0, 16);
  }

  // 功能：创建一张图文卡片，使用 DOM API 和 textContent 避免接口数据被当成 HTML 执行
  function fb_createGalleryCard(fb_item) {
    var fb_article = document.createElement('article');
    fb_article.className = 'fb_galleryCard';

    var fb_cover = document.createElement('img');
    fb_cover.className = 'fb_galleryCard__cover';
    fb_cover.src = fb_item.img_url || fb_coverFallback;
    fb_cover.alt = (fb_item.title || '科技图集') + ' 的配图';
    fb_cover.loading = 'lazy';

    // 功能：图片加载失败时换成占位色块，避免出现破图图标
    fb_cover.addEventListener('error', function () {
      if (fb_cover.getAttribute('data-fb-fallback') === '1') {
        return;
      }
      fb_cover.setAttribute('data-fb-fallback', '1');
      fb_cover.src = fb_coverFallback;
      fb_cover.classList.add('fb_galleryCard__cover--fallback');
      fb_cover.alt = '科技图集占位图';
    });

    var fb_body = document.createElement('div');
    fb_body.className = 'fb_galleryCard__body';

    var fb_meta = document.createElement('p');
    fb_meta.className = 'fb_galleryCard__meta';

    var fb_category = document.createElement('span');
    fb_category.className = 'fb_galleryCard__category';
    fb_category.textContent = fb_item.category || '未分类';

    var fb_time = document.createElement('time');
    fb_time.className = 'fb_galleryCard__time';
    fb_time.dateTime = String(fb_item.create_time || '').replace(' ', 'T');
    fb_time.textContent = fb_formatTime(fb_item.create_time);

    var fb_title = document.createElement('h2');
    fb_title.className = 'fb_galleryCard__title';
    fb_title.textContent = fb_item.title || '未命名图集';

    var fb_desc = document.createElement('p');
    fb_desc.className = 'fb_galleryCard__desc';
    fb_desc.textContent = fb_item.description || '暂无描述';

    fb_meta.appendChild(fb_category);
    fb_meta.appendChild(fb_time);
    fb_body.appendChild(fb_meta);
    fb_body.appendChild(fb_title);
    fb_body.appendChild(fb_desc);
    fb_article.appendChild(fb_cover);
    fb_article.appendChild(fb_body);

    return fb_article;
  }

  // 功能：渲染图文网格，并同步顶部数量提示
  function fb_renderGallery(fb_gallery) {
    fb_gridRoot.innerHTML = '';
    fb_gridRoot.setAttribute('aria-busy', 'false');

    if (!fb_gallery.length) {
      var fb_empty = document.createElement('p');
      fb_empty.className = 'fb_galleryEmpty';
      fb_empty.textContent = '数据库里还没有图文数据，请先执行 backend/fb_database.md 中的建表和插入语句。';
      fb_gridRoot.appendChild(fb_empty);
      fb_count.textContent = '共 0 条';
      return;
    }

    var fb_fragment = document.createDocumentFragment();
    for (var fb_i = 0; fb_i < fb_gallery.length; fb_i += 1) {
      fb_fragment.appendChild(fb_createGalleryCard(fb_gallery[fb_i]));
    }
    fb_gridRoot.appendChild(fb_fragment);
    fb_count.textContent = '共 ' + fb_gallery.length + ' 条';
  }

  // 功能：显示加载失败提示（红色），并保留控制台错误详情
  function fb_showError(fb_message) {
    fb_gridRoot.innerHTML = '';
    fb_gridRoot.setAttribute('aria-busy', 'false');

    var fb_error = document.createElement('div');
    fb_error.className = 'fb_galleryError';
    fb_error.textContent = fb_message;
    fb_gridRoot.appendChild(fb_error);
    fb_count.textContent = '加载失败';
  }

  // 功能：请求 /api/gallery，把完整响应和图文数组输出到控制台，再渲染网格
  function fb_loadGallery() {
    fetch(fb_apiUrl, { cache: 'no-store' })
      .then(function (fb_res) {
        if (!fb_res.ok) {
          throw new Error('HTTP ' + fb_res.status + ' ' + fb_res.statusText);
        }
        return fb_res.json();
      })
      .then(function (fb_json) {
        console.log('图集接口返回：', fb_json);

        if (fb_json.code !== 0) {
          throw new Error(fb_json.msg || '接口返回失败');
        }

        var fb_gallery = (fb_json.data && fb_json.data.list) || [];
        console.log('图文列表数据：', fb_gallery);
        fb_renderGallery(fb_gallery);
      })
      .catch(function (fb_err) {
        console.error('获取图文列表失败：', fb_err);
        fb_showError(
          '获取图文列表失败：' + fb_err.message +
          '。请确认后端服务已启动（双击 start.bat），并通过 http://localhost:8314/gallery.html 访问本页。'
        );
      });
  }

  fb_showApiUrl();
  fb_loadGallery();
})();
