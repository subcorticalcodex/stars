/* Yıldızlar — mobil menü, kaydırmalı görünme, parıldayan yıldızlar, test. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobil menü */
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Menüyü kapat" : "Menüyü aç");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* Kaydırmalı görünme */
  var items = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    Array.prototype.forEach.call(items, function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(items, function (el) { io.observe(el); });
  }

  /* Hero görseli üzerinde parıldayan yıldızlar */
  var canvas = document.getElementById("starfield");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var stars = [];
    var W = 0;
    var H = 0;

    var seed = function () {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(40, Math.round((W * H) / 7000));
      stars = [];
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * W,
          y: Math.random() * H,
          r: Math.random() * 1.2 + 0.35,
          p: Math.random() * Math.PI * 2,
          s: 0.5 + Math.random() * 1.3
        });
      }
    };

    var draw = function (t) {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var a = reduce ? 0.75 : 0.45 + 0.45 * Math.sin(st.p + t * 0.001 * st.s);
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
        ctx.fill();
      }
    };

    var loop = function (t) {
      draw(t);
      window.requestAnimationFrame(loop);
    };

    seed();
    if (reduce) {
      draw(0);
    } else {
      window.requestAnimationFrame(loop);
    }

    var timer;
    window.addEventListener("resize", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        seed();
        draw(0);
      }, 150);
    });
  }

  /* Test */
  var quiz = document.getElementById("quiz-box");
  if (quiz) {
    var scoreEl = document.getElementById("quiz-score");
    var resetEl = document.getElementById("quiz-reset");
    var questions = Array.prototype.slice.call(quiz.querySelectorAll(".question"));
    var right = 0;

    var showScore = function () {
      if (scoreEl) scoreEl.textContent = right + " / " + questions.length;
    };

    questions.forEach(function (q) {
      var answer = parseInt(q.dataset.answer, 10);
      var reply = q.querySelector(".reply");
      var options = Array.prototype.slice.call(q.querySelectorAll(".option"));

      options.forEach(function (btn, i) {
        btn.addEventListener("click", function () {
          if (q.classList.contains("done")) return;
          q.classList.add("done");
          options.forEach(function (b) { b.disabled = true; });
          if (i === answer) {
            right++;
            btn.classList.add("right");
            reply.textContent = "Doğru. " + q.dataset.why;
          } else {
            btn.classList.add("wrong");
            options[answer].classList.add("right");
            reply.textContent = "Olmadı. " + q.dataset.why;
          }
          reply.hidden = false;
          showScore();
        });
      });
    });

    if (resetEl) {
      resetEl.addEventListener("click", function () {
        right = 0;
        questions.forEach(function (q) {
          q.classList.remove("done");
          Array.prototype.forEach.call(q.querySelectorAll(".option"), function (b) {
            b.disabled = false;
            b.classList.remove("right", "wrong");
          });
          var reply = q.querySelector(".reply");
          reply.hidden = true;
          reply.textContent = "";
        });
        showScore();
      });
    }

    showScore();
  }

  /* Alt bilgide yıl */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
