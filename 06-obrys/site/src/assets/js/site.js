/* OBRYS — small, dependency-free behaviours for every page.
   Each block finds its own markup and quietly does nothing when it is absent. */
(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* Studio clock: the time in Lviv, whatever the visitor's own zone is. */
  function startClock() {
    var el = $("[data-clock]");
    if (!el || !window.Intl) return;
    var fmt = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Kyiv", hour: "2-digit", minute: "2-digit" });
    function tick() {
      var now = new Date();
      el.textContent = fmt.format(now);
      el.setAttribute("datetime", now.toISOString());
    }
    tick();
    setInterval(tick, 15000);
  }

  /* The 12-column overlay. G toggles it, so does the button in the footer. */
  function setupGrid() {
    var overlay = $(".grid-overlay");
    var buttons = $$("[data-grid-toggle]");
    if (!overlay) return;
    function set(on) {
      overlay.hidden = !on;
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", String(on));
        b.textContent = on ? "Hide the grid" : "Show the grid";
      });
      try { sessionStorage.setItem("obrys-grid", on ? "1" : ""); } catch (e) {}
    }
    var saved = "";
    try { saved = sessionStorage.getItem("obrys-grid"); } catch (e) {}
    set(saved === "1");
    buttons.forEach(function (b) { b.addEventListener("click", function () { set(overlay.hidden); }); });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "g" && e.key !== "G") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      set(overlay.hidden);
    });
  }

  /* Mask reveals and the plan drawing, both started when they come into view. */
  function setupReveals() {
    var items = $$("[data-reveal]");
    var plans = $$("[data-plan]").map(function (svg) { return svg.closest(".plan"); });
    if (!("IntersectionObserver" in window) || reduce) {
      items.forEach(function (el) { el.classList.add("is-in"); });
      plans.forEach(function (el) { el.classList.add("is-drawn"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add(en.target.classList.contains("plan") ? "is-drawn" : "is-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px 8% 0px", threshold: 0.01 });
    items.concat(plans).forEach(function (el) { io.observe(el); });

    // Start downloading lazy photos about two screens before they arrive,
    // so a fast scroll on mobile data does not land on empty grey boxes.
    var early = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.loading = "eager";
        early.unobserve(en.target);
      });
    }, { rootMargin: "200% 0px 200% 0px" });
    $$("img[loading=lazy]").forEach(function (img) { early.observe(img); });
  }

  /* Selected work: a sideways rail. Mouse users can grab and throw it; touch
     users get native scrolling with snap points; keyboard users get arrow keys. */
  function setupRail() {
    var rail = $("[data-rail]");
    if (!rail) return;
    var bar = $("[data-rail-bar]");
    var count = $("[data-count]");
    var cards = $$(".card", rail);
    var tag = null;

    var down = false, dragged = 0, startX = 0, startLeft = 0;
    var lastX = 0, lastT = 0, velocity = 0, glideId = 0;

    function maxLeft() { return rail.scrollWidth - rail.clientWidth; }

    function onScroll() {
      var max = maxLeft();
      var p = max > 0 ? rail.scrollLeft / max : 0;
      if (bar) bar.style.transform = "scaleX(" + Math.max(0.04, p).toFixed(4) + ")";
      // The current card is the last one whose left edge has reached the rail's start.
      var pad = parseFloat(getComputedStyle(rail.firstElementChild).paddingLeft) || 0;
      var edge = rail.getBoundingClientRect().left + pad + 40;
      var k = 0;
      cards.forEach(function (c, i) { if (c.getBoundingClientRect().left < edge) k = i; });
      if (p > 0.98) k = cards.length - 1;
      if (count) count.textContent = String(k + 1).padStart(2, "0");
    }
    rail.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    onScroll();

    function glide() {
      var last = performance.now();
      function step(now) {
        var dt = Math.min(32, now - last);
        last = now;
        rail.scrollLeft += velocity * dt;
        velocity *= Math.pow(0.93, dt / 16);
        var atEnd = rail.scrollLeft <= 0 || rail.scrollLeft >= maxLeft() - 1;
        if (Math.abs(velocity) > 0.02 && !atEnd) glideId = requestAnimationFrame(step);
      }
      glideId = requestAnimationFrame(step);
    }

    rail.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      cancelAnimationFrame(glideId);
      down = true; dragged = 0;
      startX = lastX = e.clientX; startLeft = rail.scrollLeft;
      lastT = performance.now(); velocity = 0;
      if (tag) tag.classList.add("is-down");
    });
    window.addEventListener("pointermove", function (e) {
      if (!down) return;
      var dx = e.clientX - startX;
      dragged = Math.max(dragged, Math.abs(dx));
      if (dragged > 4) rail.classList.add("is-grabbing");
      rail.scrollLeft = startLeft - dx;
      var now = performance.now(), dt = now - lastT;
      if (dt > 0) velocity = 0.75 * ((lastX - e.clientX) / dt) + 0.25 * velocity;
      lastX = e.clientX; lastT = now;
    });
    function release() {
      if (!down) return;
      down = false;
      rail.classList.remove("is-grabbing");
      if (tag) tag.classList.remove("is-down");
      if (performance.now() - lastT > 80) velocity = 0;   // held still before letting go
      if (!reduce && Math.abs(velocity) > 0.05) glide();
      // The click that ends a drag fires right after this; forget the drag once it has passed.
      setTimeout(function () { dragged = 0; }, 0);
    }
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    // A drag must not count as a click on the card underneath.
    rail.addEventListener("click", function (e) {
      if (dragged > 6 && e.detail > 0) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    rail.addEventListener("dragstart", function (e) { e.preventDefault(); });

    // Arrow keys step one card at a time instead of the browser's small nudge.
    rail.addEventListener("keydown", function (e) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      e.preventDefault();
      var pad = parseFloat(getComputedStyle(rail.firstElementChild).paddingLeft) || 0;
      var lefts = cards.map(function (c) { return c.offsetLeft - pad; });
      var x = rail.scrollLeft, target;
      if (e.key === "ArrowRight") target = lefts.filter(function (l) { return l > x + 4; })[0];
      else target = lefts.filter(function (l) { return l < x - 4; }).pop();
      if (target === undefined) target = e.key === "ArrowRight" ? maxLeft() : 0;
      cancelAnimationFrame(glideId);
      rail.scrollTo({ left: Math.min(target, maxLeft()), behavior: reduce ? "auto" : "smooth" });
    });

    // The round label that follows the mouse: "Drag" over the rail, "View" over a photo.
    if (finePointer) {
      tag = document.createElement("div");
      tag.className = "cursor-tag";
      tag.setAttribute("aria-hidden", "true");
      tag.textContent = "Drag";
      document.body.appendChild(tag);
      var tx = 0, ty = 0, cx = 0, cy = 0, follow = 0;
      function chase() {
        cx += (tx - cx) * 0.22; cy += (ty - cy) * 0.22;
        tag.style.transform = "translate(" + cx.toFixed(1) + "px," + cy.toFixed(1) + "px)";
        if (Math.abs(tx - cx) + Math.abs(ty - cy) > 0.3) follow = requestAnimationFrame(chase);
        else follow = 0;
      }
      rail.addEventListener("pointerenter", function (e) {
        if (e.pointerType !== "mouse") return;
        cx = tx = e.clientX; cy = ty = e.clientY;
        tag.classList.add("is-on");
        chase();
      });
      rail.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        tx = e.clientX; ty = e.clientY;
        tag.textContent = !down && e.target.closest(".card__frame") ? "View" : "Drag";
        if (!follow) follow = requestAnimationFrame(chase);
      });
      rail.addEventListener("pointerleave", function () { tag.classList.remove("is-on"); });
      window.addEventListener("scroll", function () { if (!down) tag.classList.remove("is-on"); }, { passive: true });
    }
  }

  /* Index of work: a photo peeks out beside the cursor on rows that have a page. */
  function setupPeek() {
    var peek = $(".peek");
    if (!peek || !finePointer) return;
    var img = $("img", peek);
    var x = 0, y = 0, px = 0, py = 0, id = 0;
    function move() {
      px += (x - px) * 0.18; py += (y - py) * 0.18;
      peek.style.transform = "translate(" + (px + 28).toFixed(1) + "px," + (py - 90).toFixed(1) + "px)";
      id = Math.abs(x - px) + Math.abs(y - py) > 0.3 ? requestAnimationFrame(move) : 0;
    }
    $$("[data-preview]").forEach(function (row) {
      row.addEventListener("pointerenter", function (e) {
        if (img.getAttribute("src") !== row.dataset.preview) img.src = row.dataset.preview;
        if (!peek.classList.contains("is-on")) { px = x = e.clientX; py = y = e.clientY; }
        peek.classList.add("is-on");
        if (!id) id = requestAnimationFrame(move);
      });
      row.addEventListener("pointermove", function (e) {
        x = e.clientX; y = Math.min(e.clientY, window.innerHeight - 120);
        if (!id) id = requestAnimationFrame(move);
      });
      row.addEventListener("pointerleave", function () { peek.classList.remove("is-on"); });
    });
    window.addEventListener("scroll", function () { peek.classList.remove("is-on"); }, { passive: true });
  }

  /* Shared-photo page transitions. Only one element per page may carry the name
     "shot", so it is handed to the photo that matches the page we go to or come from. */
  function setupTransitions() {
    function heroImg() { return $(".proj__hero img"); }
    function slugOf(url) {
      var m = /\/work\/([^/]+)\/?/.exec(url || "");
      return m ? m[1] : null;
    }
    function cardImg(slug) {
      var link = slug && $('.card__link[href*="/work/' + slug + '/"]');
      return link ? $("img", link) : null;
    }
    window.addEventListener("pageswap", function (e) {
      if (!e.viewTransition || !e.activation || !e.activation.entry) return;
      var to = slugOf(e.activation.entry.url);
      if (!to) return;
      var next = $('.next__link[href*="/work/' + to + '/"] img');
      var target = cardImg(to) || next;
      var hero = heroImg();
      if (!target) return;
      if (hero && target !== hero) hero.style.viewTransitionName = "none";
      target.style.viewTransitionName = "shot";
    });
    window.addEventListener("pagereveal", function (e) {
      if (!e.viewTransition || !window.navigation || !navigation.activation) return;
      var from = navigation.activation.from && slugOf(navigation.activation.from.url);
      var img = !heroImg() && cardImg(from);
      if (!img) return;
      // Coming back to the home page from a project: bring its card into the rail's view first.
      var rail = $("[data-rail]");
      var card = img.closest(".card");
      if (rail && card) rail.scrollLeft = card.offsetLeft - parseFloat(getComputedStyle(rail.firstElementChild).paddingLeft);
      img.style.viewTransitionName = "shot";
      e.viewTransition.finished.then(function () { img.style.viewTransitionName = ""; });
    });
  }

  /* Contact form: checked here, never sent. */
  function setupEnquiry() {
    var form = $("[data-enquiry]");
    if (!form) return;
    var done = $("[data-done]");
    var about = form.elements.about;
    var count = $("#about-count");

    function show(id, msg, field) {
      var err = $("#" + id);
      err.hidden = !msg;
      if (msg) err.textContent = msg;
      if (field) field.setAttribute("aria-invalid", msg ? "true" : "false");
    }
    function check() {
      var bad = [];
      var kind = form.querySelector('input[name="kind"]:checked');
      show("err-kind", kind ? "" : "Choose the kind of project.");
      if (!kind) bad.push(form.querySelector('input[name="kind"]'));

      var name = form.elements.name;
      show("err-name", name.value.trim() ? "" : "Write your name.", name);
      if (!name.value.trim()) bad.push(name);

      var email = form.elements.email, v = email.value.trim(), msg = "";
      if (!v) msg = "Write your email so we can answer.";
      else if (v.indexOf("@") < 1) msg = "An email address needs an @, like name@example.com.";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = "Check the part after the @, it should look like example.com.";
      show("err-email", msg, email);
      if (msg) bad.push(email);

      var a = about.value.trim().length;
      show("err-about", a >= 20 ? "" : (a ? "A little more, please: at least 20 characters (" + a + " now)." : "Tell us a little about it, at least 20 characters."), about);
      if (a < 20) bad.push(about);
      return bad;
    }

    about.addEventListener("input", function () { count.textContent = about.value.length + " / 1200"; });
    form.addEventListener("change", function (e) {
      if (form.dataset.tried) check();
      if (e.target.name === "kind") show("err-kind", "");
    });
    form.addEventListener("input", function () { if (form.dataset.tried) check(); });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      form.dataset.tried = "1";
      var bad = check();
      if (bad.length) { bad[0].focus(); return; }
      $("[data-done-name]").textContent = form.elements.name.value.trim().split(/\s+/)[0];
      form.hidden = true;
      done.hidden = false;
      done.focus();
    });
    $("[data-again]").addEventListener("click", function () {
      form.reset();
      delete form.dataset.tried;
      count.textContent = "0 / 1200";
      $$("[aria-invalid]", form).forEach(function (f) { f.removeAttribute("aria-invalid"); });
      done.hidden = true;
      form.hidden = false;
      form.querySelector("input").focus();
    });
  }

  /* A hairline under the header once the page has moved. */
  function setupHeader() {
    var top = $(".top");
    if (!top) return;
    function on() { top.classList.toggle("is-scrolled", window.scrollY > 8); }
    window.addEventListener("scroll", on, { passive: true });
    on();
  }

  setupTransitions();
  document.addEventListener("DOMContentLoaded", function () {
    setupHeader();
    startClock();
    setupGrid();
    setupReveals();
    setupRail();
    setupPeek();
    setupEnquiry();
  });
})();
