/* Stars — mobile menu, reveal on scroll, twinkling stars, quiz. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Mobile menu */
  var toggle = document.getElementById("menu-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    };
    toggle.addEventListener("click", function () {
      setMenu(!nav.classList.contains("open"));
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
  }

  /* Header state + reading progress */
  var head = document.querySelector(".site-head");
  var bar = document.getElementById("progress");
  var ticking = false;
  var onScroll = function () {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset || 0;
      if (head) head.classList.toggle("scrolled", y > 24);
      if (bar) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.min(Math.max(y / max, 0), 1) : 0;
        bar.style.transform = "scaleX(" + p.toFixed(4) + ")";
      }
      ticking = false;
    });
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* Reveal on scroll */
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

  /* Twinkling stars over the hero image */
  var canvas = document.getElementById("starfield");
  if (canvas && canvas.getContext) {
    var ctx = canvas.getContext("2d");
    var stars = [];
    var W = 0;
    var H = 0;
    var lastT = 0;
    var nextMeteor = -1;
    var meteor = null;
    var rafId = 0;
    var heroVisible = true;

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
      lastT = t;
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        var a = reduce ? 0.75 : 0.45 + 0.45 * Math.sin(st.p + t * 0.001 * st.s);
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(255,255,255," + a.toFixed(3) + ")";
        ctx.fill();
      }
      if (reduce) return;

      if (!meteor) {
        if (nextMeteor < 0) nextMeteor = t + 4000 + Math.random() * 3000;
        else if (t > nextMeteor) {
          var dx = 110 + Math.random() * 150;
          meteor = {
            x: W * (0.2 + Math.random() * 0.65),
            y: H * (0.04 + Math.random() * 0.3),
            dx: dx,
            dy: dx * 0.45,
            dur: 520 + Math.random() * 320,
            t0: t
          };
        }
      }
      if (meteor) {
        var p = (t - meteor.t0) / meteor.dur;
        if (p >= 1) {
          meteor = null;
          nextMeteor = t + 7000 + Math.random() * 8000;
        } else if (p >= 0) {
          var hx = meteor.x + meteor.dx * p;
          var hy = meteor.y + meteor.dy * p;
          var tx = hx - meteor.dx * 0.22;
          var ty = hy - meteor.dy * 0.22;
          var g = ctx.createLinearGradient(hx, hy, tx, ty);
          g.addColorStop(0, "rgba(255,255,255," + (0.85 * Math.sin(Math.PI * p)).toFixed(3) + ")");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.5;
          ctx.lineCap = "round";
          ctx.beginPath();
          ctx.moveTo(hx, hy);
          ctx.lineTo(tx, ty);
          ctx.stroke();
        }
      }
    };

    var loop = function (t) {
      draw(t);
      rafId = window.requestAnimationFrame(loop);
    };
    var start = function () {
      if (rafId || reduce) return;
      rafId = window.requestAnimationFrame(loop);
    };
    var stop = function () {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    seed();
    if (reduce) {
      draw(0);
    } else {
      start();
      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          heroVisible = entries[0].isIntersecting;
          if (heroVisible && !document.hidden) start();
          else stop();
        }).observe(canvas);
      }
      document.addEventListener("visibilitychange", function () {
        if (document.hidden) stop();
        else if (heroVisible) start();
      });
    }

    var timer;
    window.addEventListener("resize", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        seed();
        draw(reduce ? 0 : (window.performance ? window.performance.now() : lastT));
      }, 150);
    });
  }

  /* Quiz */
  var quiz = document.getElementById("quiz-box");
  if (quiz) {
    var scoreEl = document.getElementById("quiz-score");
    var resetEl = document.getElementById("quiz-reset");
    var doneEl = document.getElementById("quiz-done");
    var questions = Array.prototype.slice.call(quiz.querySelectorAll(".question"));
    var right = 0;
    var answered = 0;
    var notes = [
      "No correct answers yet. Take a look at the sections above, then try again.",
      "One correct. A good start; try once more.",
      "Two correct. Almost there.",
      "All three correct. You will look at the sky with different eyes now."
    ];

    var showScore = function () {
      if (scoreEl) scoreEl.textContent = right + " / " + questions.length;
      if (doneEl) {
        var all = answered === questions.length;
        doneEl.hidden = !all;
        if (all) {
          doneEl.textContent = notes[Math.min(right, notes.length - 1)];
          doneEl.classList.toggle("perfect", right === questions.length);
        }
      }
    };

    questions.forEach(function (q) {
      var answer = parseInt(q.dataset.answer, 10);
      var reply = q.querySelector(".reply");
      var options = Array.prototype.slice.call(q.querySelectorAll(".option"));

      options.forEach(function (btn, i) {
        btn.addEventListener("click", function () {
          if (q.classList.contains("done")) return;
          q.classList.add("done");
          answered++;
          options.forEach(function (b) { b.disabled = true; });
          if (i === answer) {
            right++;
            btn.classList.add("right");
            reply.classList.add("ok");
            reply.textContent = "Correct. " + q.dataset.why;
          } else {
            btn.classList.add("wrong");
            options[answer].classList.add("right");
            reply.classList.add("no");
            reply.textContent = "Not quite. " + q.dataset.why;
          }
          reply.hidden = false;
          showScore();
        });
      });
    });

    if (resetEl) {
      resetEl.addEventListener("click", function () {
        right = 0;
        answered = 0;
        questions.forEach(function (q) {
          q.classList.remove("done");
          Array.prototype.forEach.call(q.querySelectorAll(".option"), function (b) {
            b.disabled = false;
            b.classList.remove("right", "wrong");
          });
          var reply = q.querySelector(".reply");
          reply.hidden = true;
          reply.textContent = "";
          reply.classList.remove("ok", "no");
        });
        showScore();
      });
    }

    showScore();
  }

  /* Footer year */
  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());
})();
