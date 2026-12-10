(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (window.lucide) { lucide.createIcons(); }

  /* Topographic contour lines */
  var NS = "http://www.w3.org/2000/svg";
  document.querySelectorAll(".topo").forEach(function (svg, k) {
    var rings = +svg.dataset.rings || 7;
    svg.setAttribute("viewBox", "-100 -100 200 200");
    for (var r = 1; r <= rings; r++) {
      var d = "";
      for (var i = 0; i <= 48; i++) {
        var a = (i / 48) * Math.PI * 2;
        var rad = r * (90 / rings) * (1 + 0.16 * Math.sin(3 * a + k + r * 0.35) + 0.09 * Math.cos(5 * a - r * 0.2));
        d += (i ? "L" : "M") + (Math.cos(a) * rad).toFixed(1) + " " + (Math.sin(a) * rad).toFixed(1);
      }
      var p = document.createElementNS(NS, "path");
      p.setAttribute("d", d + "Z");
      p.setAttribute("stroke-linejoin", "round");
      svg.appendChild(p);
    }
  });

  /* Navbar state + active link */
  var nav = document.getElementById("nav");
  var links = document.querySelectorAll(".links a");
  var secs = document.querySelectorAll("main section");
  var topos = document.querySelectorAll(".topo");
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    nav.classList.toggle("scrolled", y > 20);
    var cur = secs[0].id;
    secs.forEach(function (s) {
      if (y + window.innerHeight * 0.4 >= s.offsetTop) { cur = s.id; }
    });
    links.forEach(function (a) {
      a.classList.toggle("active", a.getAttribute("href") === "#" + cur);
    });
    if (!reduce) {
      topos.forEach(function (t) {
        t.style.transform = "translateY(" + (y * parseFloat(t.dataset.speed)).toFixed(1) + "px)";
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* Scroll reveal + progress bars */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) { return; }
      e.target.classList.add("in");
      e.target.querySelectorAll(".fill").forEach(function (f) { f.style.width = f.dataset.w + "%"; });
      io.unobserve(e.target);
    });
  }, { threshold: 0.2 });
  document.querySelectorAll(".reveal").forEach(function (el) { io.observe(el); });

  /* 3D tilt on skill cards */
  if (!reduce) {
    document.querySelectorAll(".card").forEach(function (c) {
      c.addEventListener("mousemove", function (e) {
        var b = c.getBoundingClientRect();
        var x = (e.clientX - b.left) / b.width - 0.5;
        var y = (e.clientY - b.top) / b.height - 0.5;
        c.style.setProperty("--ry", (x * 12).toFixed(1) + "deg");
        c.style.setProperty("--rx", (-y * 12).toFixed(1) + "deg");
      });
      c.addEventListener("mouseleave", function () {
        c.style.setProperty("--rx", "0deg");
        c.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* Contact form */
  var form = document.getElementById("form");
  var status = document.getElementById("status");
  function check(id, test, msg) {
    var el = document.getElementById(id);
    var box = el.parentNode;
    var ok = test(el.value.trim());
    box.classList.toggle("bad", !ok);
    box.querySelector(".err").textContent = ok ? "" : msg;
    return ok;
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var a = check("fn", function (v) { return v.length >= 2; }, "Enter your name (at least 2 characters).");
    var b = check("fe", function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }, "Enter a valid email, like name@example.com.");
    var c = check("fm", function (v) { return v.length >= 10; }, "Write a message of at least 10 characters.");
    status.className = "status";
    if (!(a && b && c)) {
      status.classList.add("no");
      status.textContent = "Please fix the highlighted fields.";
      return;
    }
    var body = document.getElementById("fm").value.trim() + "\n\nFrom: " + document.getElementById("fn").value.trim() + " <" + document.getElementById("fe").value.trim() + ">";
    window.location.href = "mailto:nasietsohaimy@gmail.com?subject=" + encodeURIComponent("Portfolio message from " + document.getElementById("fn").value.trim()) + "&body=" + encodeURIComponent(body);
    status.classList.add("ok");
    status.textContent = "Message ready. Send it from your email app.";
    form.reset();
  });
  ["fn", "fe", "fm"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", function () {
      this.parentNode.classList.remove("bad");
      this.parentNode.querySelector(".err").textContent = "";
    });
  });
})();
