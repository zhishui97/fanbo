// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：frontend/js/news.js —— 科技新闻列表页逻辑

(function () {
  'use strict';

  var fb_apiUrl = '/api/news';
  var fb_apiLink = document.getElementById('fb_newsApiLink');
  var fb_count = document.getElementById('fb_newsCount');
  var fb_listRoot = document.getElementById('fb_newsList');

  // 封面加载失败时的本地占位图（不依赖任何网络资源）
  var fb_coverFallback = 'data:image/svg+xml;charset=UTF-8,' + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400">' +
    '<defs><linearGradient id="fb_g" x1="0" y1="0" x2="1" y2="1">' +
    '<stop offset="0" stop-color="#16214a"/><stop offset="1" stop-color="#123f46"/>' +
    '</linearGradient></defs>' +
    '<rect width="640" height="400" fill="url(#fb_g)"/>' +
    '<circle cx="520" cy="90" r="90" fill="rgba(94,234,212,0.12)"/>' +
    '<circle cx="90" cy="330" r="60" fill="rgba(129,140,248,0.14)"/>' +
    '<text x="40" y="210" fill="#5eead4" font-family="Segoe UI, Microsoft YaHei, sans-serif" ' +
    'font-size="40" font-weight="700">科技新闻</text>' +
    '<text x="42" y="250" fill="#93a0c9" font-family="Segoe UI, Microsoft YaHei, sans-serif" ' +
    'font-size="20">TECH NEWS</text>' +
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

  // 功能：格式化发布时间，统一显示到分钟（YYYY-MM-DD HH:mm）
  function fb_formatTime(fb_value) {
    var fb_text = String(fb_value || '');
    return fb_text.replace('T', ' ').slice(0, 16);
  }

  // 功能：创建一条新闻卡片，使用 DOM API 和 textContent 避免接口数据被当成 HTML 执行
  function fb_createNewsItem(fb_item) {
    var fb_article = document.createElement('article');
    fb_article.className = 'fb_newsItem';

    var fb_cover = document.createElement('img');
    fb_cover.className = 'fb_newsItem__cover';
    fb_cover.src = fb_item.cover_img || fb_coverFallback;
    fb_cover.alt = (fb_item.title || '科技新闻') + ' 的配图';
    fb_cover.loading = 'lazy';

    // 功能：配图加载失败时换成渐变占位图，避免出现破图图标
    fb_cover.addEventListener('error', function () {
      if (fb_cover.getAttribute('data-fb-fallback') === '1') {
        return;
      }
      fb_cover.setAttribute('data-fb-fallback', '1');
      fb_cover.src = fb_coverFallback;
      fb_cover.alt = '科技新闻占位图';
    });

    var fb_body = document.createElement('div');
    fb_body.className = 'fb_newsItem__body';

    var fb_title = document.createElement('h2');
    fb_title.className = 'fb_newsItem__title';
    fb_title.textContent = fb_item.title || '未命名新闻';

    var fb_summary = document.createElement('p');
    fb_summary.className = 'fb_newsItem__summary';
    fb_summary.textContent = fb_item.summary || '暂无摘要';

    var fb_meta = document.createElement('p');
    fb_meta.className = 'fb_newsItem__meta';

    var fb_source = document.createElement('span');
    fb_source.className = 'fb_newsItem__source';
    fb_source.textContent = fb_item.source || '未知来源';

    var fb_time = document.createElement('time');
    fb_time.className = 'fb_newsItem__time';
    fb_time.dateTime = String(fb_item.publish_time || '').replace(' ', 'T');
    fb_time.textContent = fb_formatTime(fb_item.publish_time);

    fb_meta.appendChild(fb_source);
    fb_meta.appendChild(fb_time);
    fb_body.appendChild(fb_title);
    fb_body.appendChild(fb_summary);
    fb_body.appendChild(fb_meta);
    fb_article.appendChild(fb_cover);
    fb_article.appendChild(fb_body);

    return fb_article;
  }

  // 功能：渲染新闻列表，并同步顶部数量提示
  function fb_renderNews(fb_news) {
    fb_listRoot.innerHTML = '';
    fb_listRoot.setAttribute('aria-busy', 'false');

    if (!fb_news.length) {
      var fb_empty = document.createElement('p');
      fb_empty.className = 'fb_newsEmpty';
      fb_empty.textContent = '数据库里还没有新闻，请先执行 backend/fb_database.md 中的建表和插入语句。';
      fb_listRoot.appendChild(fb_empty);
      fb_count.textContent = '共 0 条';
      return;
    }

    var fb_fragment = document.createDocumentFragment();
    for (var fb_i = 0; fb_i < fb_news.length; fb_i += 1) {
      fb_fragment.appendChild(fb_createNewsItem(fb_news[fb_i]));
    }
    fb_listRoot.appendChild(fb_fragment);
    fb_count.textContent = '共 ' + fb_news.length + ' 条';
  }

  // 功能：显示加载失败提示（红色），并保留控制台错误详情
  function fb_showError(fb_message) {
    fb_listRoot.innerHTML = '';
    fb_listRoot.setAttribute('aria-busy', 'false');

    var fb_error = document.createElement('div');
    fb_error.className = 'fb_newsError';
    fb_error.textContent = fb_message;
    fb_listRoot.appendChild(fb_error);
    fb_count.textContent = '加载失败';
  }

  // 功能：请求 /api/news，把完整响应和新闻数组输出到控制台，再渲染列表
  function fb_loadNews() {
    fetch(fb_apiUrl, { cache: 'no-store' })
      .then(function (fb_res) {
        if (!fb_res.ok) {
          throw new Error('HTTP ' + fb_res.status + ' ' + fb_res.statusText);
        }
        return fb_res.json();
      })
      .then(function (fb_json) {
        console.log('新闻接口返回：', fb_json);

        if (fb_json.code !== 0) {
          throw new Error(fb_json.msg || '接口返回失败');
        }

        var fb_news = (fb_json.data && fb_json.data.list) || [];
        console.log('新闻列表数据：', fb_news);
        fb_renderNews(fb_news);
      })
      .catch(function (fb_err) {
        console.error('获取新闻列表失败：', fb_err);
        fb_showError(
          '获取新闻列表失败：' + fb_err.message +
          '。请确认后端服务已启动（双击 start.bat），并通过 http://localhost:8314/news.html 访问本页。'
        );
      });
  }

  fb_showApiUrl();
  fb_loadNews();
})();
