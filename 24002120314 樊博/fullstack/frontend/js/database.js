// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：frontend/js/database.js —— 数据库连接测试页逻辑

(function () {
  'use strict';

  var fb_form = document.getElementById('fb_dbForm');
  var fb_input = document.getElementById('fb_dbFile');
  var fb_btn = document.getElementById('fb_testBtn');
  var fb_result = document.getElementById('fb_result');
  var fb_apiLink = document.getElementById('fb_apiLink');
  var fb_apiUrl = '/api/db-test';

  // 显示接口完整地址，方便直接点开验证
  if (fb_apiLink) {
    fb_apiLink.textContent = window.location.origin + fb_apiUrl;
    fb_apiLink.href = fb_apiUrl;
  }

  // 渲染结果区：成功绿色、失败红色
  function fb_showResult(fb_ok, fb_text) {
    fb_result.className = 'fb_dbResult ' + (fb_ok ? 'fb_dbResult--ok' : 'fb_dbResult--err');
    fb_result.innerHTML = '';
    var fb_p = document.createElement('p');
    fb_p.className = 'fb_dbResult__text';
    fb_p.textContent = fb_text;
    fb_result.appendChild(fb_p);
  }

  // 提交测试请求：调用 /api/db-test，并把数据输出到控制台
  function fb_testConnection(fb_event) {
    fb_event.preventDefault();
    fb_btn.disabled = true;
    fb_showResult(true, '正在连接数据库...');

    fetch(fb_apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dbFile: fb_input.value.trim() })
    })
      .then(function (fb_res) {
        return fb_res.json();
      })
      .then(function (fb_json) {
        console.log('数据库测试接口返回：', fb_json);
        if (fb_json.code === 0) {
          var fb_data = fb_json.data || {};
          fb_showResult(
            true,
            '连接成功：SQLite ' + fb_data.version +
            '\n文件：' + fb_data.file +
            '\n数据表数量：' + fb_data.tables
          );
        } else {
          console.error('数据库连接失败：', fb_json.msg);
          fb_showResult(false, '连接失败：' + fb_json.msg);
        }
      })
      .catch(function (fb_err) {
        console.error('请求数据库测试接口出错：', fb_err);
        fb_showResult(
          false,
          '请求失败：' + fb_err.message +
          '\n请确认后端服务已启动（双击 start.bat），并通过 http://localhost:8314/database.html 访问本页。'
        );
      })
      .finally(function () {
        fb_btn.disabled = false;
      });
  }

  fb_form.addEventListener('submit', fb_testConnection);
})();
