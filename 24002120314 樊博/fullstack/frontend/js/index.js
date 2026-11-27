// 姓名：樊博 | 学号：24002120314
// 时间：2026-11-20 | 大模型：deepseek-flash
// 文件：frontend/js/index.js —— 首页 canvas 粒子背景动画

(function () {
  'use strict';

  var fb_canvas = document.getElementById('fb_canvas');
  if (!fb_canvas) {
    return;
  }

  var fb_ctx = fb_canvas.getContext('2d');
  var fb_dpr = Math.min(window.devicePixelRatio || 1, 2);
  var fb_width = 0;
  var fb_height = 0;
  var fb_particles = [];
  var fb_rafId = 0;
  var fb_resizeTimer = 0;
  var fb_reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 创建一个粒子：随机位置、缓慢速度、随机半径
  function fb_createParticle() {
    return {
      x: Math.random() * fb_width,
      y: Math.random() * fb_height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1 + Math.random() * 1.8
    };
  }

  // 按画布面积重建粒子群，控制粒子密度
  function fb_resetParticles() {
    var fb_count = Math.min(96, Math.max(36, Math.round((fb_width * fb_height) / 22000)));
    fb_particles = [];
    for (var fb_i = 0; fb_i < fb_count; fb_i += 1) {
      fb_particles.push(fb_createParticle());
    }
  }

  // 同步画布尺寸与设备像素比，保证高分屏下线条清晰
  function fb_resize() {
    fb_width = window.innerWidth;
    fb_height = window.innerHeight;
    fb_canvas.width = Math.round(fb_width * fb_dpr);
    fb_canvas.height = Math.round(fb_height * fb_dpr);
    fb_canvas.style.width = fb_width + 'px';
    fb_canvas.style.height = fb_height + 'px';
    fb_ctx.setTransform(fb_dpr, 0, 0, fb_dpr, 0, 0);
    fb_resetParticles();
    fb_drawFrame();
  }

  // 绘制一帧画面：粒子之间按距离连线，再绘制粒子点
  function fb_drawFrame() {
    fb_ctx.clearRect(0, 0, fb_width, fb_height);

    var fb_linkDist = 130;
    for (var fb_i = 0; fb_i < fb_particles.length; fb_i += 1) {
      var fb_a = fb_particles[fb_i];
      for (var fb_j = fb_i + 1; fb_j < fb_particles.length; fb_j += 1) {
        var fb_b = fb_particles[fb_j];
        var fb_dx = fb_a.x - fb_b.x;
        var fb_dy = fb_a.y - fb_b.y;
        var fb_dist = Math.hypot(fb_dx, fb_dy);
        if (fb_dist < fb_linkDist) {
          var fb_alpha = ((1 - fb_dist / fb_linkDist) * 0.32).toFixed(3);
          fb_ctx.strokeStyle = 'rgba(129, 140, 248, ' + fb_alpha + ')';
          fb_ctx.lineWidth = 1;
          fb_ctx.beginPath();
          fb_ctx.moveTo(fb_a.x, fb_a.y);
          fb_ctx.lineTo(fb_b.x, fb_b.y);
          fb_ctx.stroke();
        }
      }
    }

    for (var fb_k = 0; fb_k < fb_particles.length; fb_k += 1) {
      var fb_p = fb_particles[fb_k];
      fb_ctx.fillStyle = 'rgba(94, 234, 212, 0.75)';
      fb_ctx.beginPath();
      fb_ctx.arc(fb_p.x, fb_p.y, fb_p.r, 0, Math.PI * 2);
      fb_ctx.fill();
    }
  }

  // 每帧推进粒子位置，越界后从另一侧回绕，形成缓慢漂浮
  function fb_step() {
    for (var fb_i = 0; fb_i < fb_particles.length; fb_i += 1) {
      var fb_p = fb_particles[fb_i];
      fb_p.x += fb_p.vx;
      fb_p.y += fb_p.vy;
      if (fb_p.x < -10) {
        fb_p.x = fb_width + 10;
      }
      if (fb_p.x > fb_width + 10) {
        fb_p.x = -10;
      }
      if (fb_p.y < -10) {
        fb_p.y = fb_height + 10;
      }
      if (fb_p.y > fb_height + 10) {
        fb_p.y = -10;
      }
    }
    fb_drawFrame();
    fb_rafId = window.requestAnimationFrame(fb_step);
  }

  // 启动动画；用户开启「减少动态效果」时只绘制静态一帧
  function fb_start() {
    fb_resize();
    if (fb_reduced) {
      return;
    }
    window.cancelAnimationFrame(fb_rafId);
    fb_rafId = window.requestAnimationFrame(fb_step);
  }

  // 窗口尺寸变化做 150ms 防抖，避免拖动窗口时频繁重建
  window.addEventListener('resize', function () {
    window.clearTimeout(fb_resizeTimer);
    fb_resizeTimer = window.setTimeout(fb_resize, 150);
  });

  fb_start();
})();
