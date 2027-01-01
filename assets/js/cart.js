/* Discover Guides cart (shared by all Discover sites).
   - Every link to https://shop.discoverguides.org/products/<handle> becomes "add to cart": a small panel opens with the
     editions (Ebook / Paperback + Ebook) and live prices from the shop; the visitor stays on this site.
   - A cart button is added to header.nav (or floats top right if a page has no header). The cart is kept in this
     browser (localStorage), so it survives reloads and later visits.
   - Checkout sends the whole cart to the Shopify checkout in one step (cart permalink). Orders stay normal Shopify
     orders: Digital Products delivers the ebooks, Lulu Direct prints the paperbacks.
   - Cmd/Ctrl/middle click on a shop link still opens the shop product page in a new tab.
   Options (optional, on the <script> tag): data-source="discoverremote.co" (order attribute), data-accent="#c0392b". */
(function () {
  "use strict";
  var SHOP = "https://shop.discoverguides.org";
  var me = document.currentScript || document.querySelector('script[src*="cart.js"]');
  var SOURCE = (me && me.getAttribute("data-source")) || location.hostname.replace(/^www\./, "");
  var ACCENT = (me && me.getAttribute("data-accent")) || "#c0392b";
  var KEY = "dg_cart_v1", LAST = "dg_cart_last_v1";
  var NOTE = { ebook: "PDF + EPUB · instant download", both: "Ebook today · paperback printed to order and shipped worldwide" };

  function load(k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  var cart = load(KEY) || [];
  function money(n) { return "$" + (Math.round(n * 100) / 100).toFixed(2); }
  function count() { return cart.reduce(function (s, i) { return s + i.q; }, 0); }
  function total() { return cart.reduce(function (s, i) { return s + i.q * i.p; }, 0); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function img(u, w) { if (!u) return ""; u = u.indexOf("//") === 0 ? "https:" + u : u; return u + (u.indexOf("?") > -1 ? "&" : "?") + "width=" + (w || 240); }

  var cache = {};
  function product(handle) {
    if (!cache[handle]) cache[handle] = fetch(SHOP + "/products/" + handle + ".js").then(function (r) { if (!r.ok) throw r; return r.json(); });
    return cache[handle];
  }

  /* ---------- styles ---------- */
  var css =
    ".dgc-btn{position:relative;display:inline-flex;align-items:center;justify-content:center;width:42px;height:42px;border:0;background:none;color:#f4f7f9;cursor:pointer;-webkit-tap-highlight-color:transparent;flex:none}" +
    ".dgc-btn svg{width:21px;height:21px}.dgc-btn:hover{color:#fff}" +
    ".dgc-btn b{position:absolute;top:3px;right:1px;min-width:17px;height:17px;padding:0 4px;border-radius:9px;background:" + ACCENT + ";color:#fff;font:700 10px/17px Montserrat,Arial,sans-serif;text-align:center}" +
    ".dgc-btn b:empty{display:none}" +
    "header.nav li.dgc-li{display:flex;align-items:center;margin:-10px -8px -10px 0}" +
    ".dgc-mob{display:none;margin-left:auto}" +
    "@media (max-width:860px){.dgc-mob{display:inline-flex}.dgc-desk{display:none!important}}" +
    "nav.nav .dgc-desk{width:36px;height:36px;margin:-6px -6px -6px 0}" +
    "header.site-header .dgc-mob{margin-left:auto!important;margin-right:-8px!important}header.site-header .dg-lang~.dgc-mob{margin-left:-14px!important;margin-right:-12px!important;width:38px}@media (max-width:860px){header.site-header .nav-toggle{flex:none}}" +
    ".dgc-float{position:fixed;top:12px;right:12px;z-index:31;background:rgba(3,16,28,.92);border-radius:50%}" +
    ".dgc-ov{position:fixed;inset:0;z-index:60;background:rgba(2,10,18,.55);opacity:0;visibility:hidden;transition:opacity .25s,visibility .25s}" +
    ".dgc-ov.on{opacity:1;visibility:visible}" +
    ".dgc-dr{position:fixed;top:0;right:0;bottom:0;z-index:61;width:min(420px,100%);background:#07182a;color:#f4f7f9;box-shadow:-20px 0 60px rgba(0,0,0,.4);transform:translateX(100%);transition:transform .32s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column;font-family:Montserrat,'Helvetica Neue',Arial,sans-serif}" +
    ".dgc-dr.on{transform:none}" +
    ".dgc-hd{display:flex;align-items:center;justify-content:space-between;padding:22px 24px 18px;border-bottom:1px solid rgba(169,188,203,.18)}" +
    ".dgc-hd h2{margin:0;font-size:12px;font-weight:800;letter-spacing:.3em;text-transform:uppercase}" +
    ".dgc-x{width:36px;height:36px;border:0;background:none;color:#a9bccb;font-size:26px;line-height:1;cursor:pointer;margin-right:-8px}.dgc-x:hover{color:#fff}" +
    ".dgc-body{flex:1;overflow-y:auto;padding:6px 24px}" +
    ".dgc-it{display:flex;gap:14px;padding:16px 0;border-bottom:1px solid rgba(169,188,203,.12)}" +
    ".dgc-it img{width:58px;height:87px;object-fit:cover;border-radius:2px;box-shadow:0 4px 14px rgba(0,0,0,.35);flex:none;background:#0d2236}" +
    ".dgc-it .t{flex:1;min-width:0}.dgc-it .t b{display:block;font-size:13px;line-height:1.3;font-weight:700}" +
    ".dgc-it .t small{display:block;margin-top:3px;font-size:11px;color:#a9bccb}" +
    ".dgc-row{display:flex;align-items:center;justify-content:space-between;margin-top:10px}" +
    ".dgc-q{display:inline-flex;align-items:center;border:1px solid rgba(169,188,203,.3);border-radius:3px}" +
    ".dgc-q button{width:28px;height:28px;border:0;background:none;color:#f4f7f9;font-size:15px;cursor:pointer}.dgc-q span{min-width:22px;text-align:center;font-size:12px;font-weight:700}" +
    ".dgc-pr{font-size:13px;font-weight:700}.dgc-rm{border:0;background:none;color:#7f95a6;font:600 10px Montserrat,Arial,sans-serif;letter-spacing:.12em;text-transform:uppercase;cursor:pointer;padding:0;margin-top:8px}.dgc-rm:hover{color:#fff}" +
    ".dgc-empty{padding:48px 4px;text-align:center;color:#a9bccb;font-size:14px;line-height:1.6}.dgc-empty button{margin-top:14px;border:0;background:none;color:#fff;text-decoration:underline;cursor:pointer;font:600 12px Montserrat,Arial,sans-serif}" +
    ".dgc-ft{padding:18px 24px 24px;border-top:1px solid rgba(169,188,203,.18)}" +
    ".dgc-sum{display:flex;justify-content:space-between;align-items:baseline;font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:#a9bccb}.dgc-sum b{font-size:20px;letter-spacing:0;color:#fff}" +
    ".dgc-ft p{margin:6px 0 16px;font-size:11px;color:#7f95a6;line-height:1.5}" +
    ".dgc-go{display:block;width:100%;padding:16px;border:0;border-radius:3px;background:" + ACCENT + ";color:#fff;font:800 12px Montserrat,Arial,sans-serif;letter-spacing:.22em;text-transform:uppercase;cursor:pointer}.dgc-go:hover{filter:brightness(1.1)}.dgc-go[disabled]{opacity:.4;cursor:default}" +
    ".dgc-cont{display:block;width:100%;margin-top:10px;padding:10px;border:0;background:none;color:#a9bccb;font:600 11px Montserrat,Arial,sans-serif;letter-spacing:.15em;text-transform:uppercase;cursor:pointer}.dgc-cont:hover{color:#fff}" +
    ".dgc-md{position:fixed;left:50%;top:50%;z-index:62;width:min(440px,calc(100% - 32px));max-height:calc(100% - 32px);overflow-y:auto;transform:translate(-50%,-46%);opacity:0;visibility:hidden;transition:opacity .25s,transform .25s,visibility .25s;background:#07182a;color:#f4f7f9;border-radius:4px;box-shadow:0 30px 80px rgba(0,0,0,.5);font-family:Montserrat,'Helvetica Neue',Arial,sans-serif;padding:26px 24px 22px}" +
    ".dgc-md.on{opacity:1;visibility:visible;transform:translate(-50%,-50%)}" +
    ".dgc-md .x{position:absolute;top:10px;right:12px}" +
    ".dgc-mh{display:flex;gap:16px;align-items:center;margin-bottom:18px;padding-right:24px}.dgc-mh img{width:74px;height:111px;object-fit:cover;border-radius:2px;box-shadow:0 6px 18px rgba(0,0,0,.4);flex:none;background:#0d2236}" +
    ".dgc-mh small{display:block;font-size:10px;font-weight:700;letter-spacing:.28em;text-transform:uppercase;color:#a9bccb;margin-bottom:6px}.dgc-mh b{font-size:17px;line-height:1.25;font-weight:800}" +
    ".dgc-op{display:flex;gap:12px;align-items:flex-start;width:100%;text-align:left;padding:14px;margin-bottom:10px;border:1px solid rgba(169,188,203,.28);border-radius:3px;background:none;color:#f4f7f9;cursor:pointer;font-family:inherit}" +
    ".dgc-op:hover{border-color:rgba(169,188,203,.6)}.dgc-op.sel{border-color:" + ACCENT + ";background:rgba(192,57,43,.08)}" +
    ".dgc-op i{flex:none;width:16px;height:16px;margin-top:1px;border-radius:50%;border:2px solid #7f95a6}.dgc-op.sel i{border-color:" + ACCENT + ";box-shadow:inset 0 0 0 3px #07182a;background:" + ACCENT + "}" +
    ".dgc-op span{flex:1}.dgc-op b{display:block;font-size:13px;font-weight:700}.dgc-op small{display:block;margin-top:3px;font-size:11px;color:#a9bccb;line-height:1.4}.dgc-op em{font-style:normal;font-size:14px;font-weight:800}" +
    ".dgc-md .dgc-go{margin-top:8px}.dgc-shoplink{display:block;margin-top:12px;text-align:center;font-size:11px;color:#7f95a6}.dgc-shoplink:hover{color:#fff}" +
    ".dgc-load{padding:30px 0;text-align:center;color:#a9bccb;font-size:13px}" +
    ".dgc-toast{position:fixed;left:50%;bottom:24px;z-index:63;transform:translate(-50%,20px);opacity:0;transition:.25s;background:#f4f7f9;color:#07182a;padding:12px 18px;border-radius:3px;font:700 12px Montserrat,Arial,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.3)}.dgc-toast.on{opacity:1;transform:translate(-50%,0)}" +
    "html.dgc-lock,html.dgc-lock body{overflow:hidden}";
  var icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  var ov, dr, md, toastEl, btns = [];
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function build() {
    var st = el("style"); st.textContent = css; document.head.appendChild(st);
    ov = el("div", "dgc-ov"); ov.addEventListener("click", closeAll);
    dr = el("aside", "dgc-dr"); dr.setAttribute("aria-label", "Cart"); dr.setAttribute("aria-hidden", "true");
    md = el("div", "dgc-md"); md.setAttribute("role", "dialog"); md.setAttribute("aria-modal", "true");
    toastEl = el("div", "dgc-toast");
    document.body.appendChild(ov); document.body.appendChild(dr); document.body.appendChild(md); document.body.appendChild(toastEl);
    // cart buttons in the header
    var h = document.querySelector("header.nav"), sh = document.querySelector("header.site-header");
    function mk(cls) { var b = el("button", "dgc-btn " + (cls || ""), icon + "<b></b>"); b.type = "button"; b.setAttribute("aria-label", "Cart"); b.addEventListener("click", openCart); btns.push(b); return b; }
    if (!h && sh) {                                   // discoverguides.org style header: nav.nav (links) + .nav-toggle
      var inner = sh.querySelector(".header-inner") || sh, nv = sh.querySelector("nav.nav"), tg = sh.querySelector(".nav-toggle");
      if (nv) nv.appendChild(mk("dgc-desk"));
      var m2 = mk("dgc-mob"); if (tg) inner.insertBefore(m2, tg); else inner.appendChild(m2);
      if (!nv) m2.style.display = "inline-flex";
    } else if (h) {
      var ul = h.querySelector("ul"), wrap = h.querySelector(".wrap") || h;
      if (ul) { var li = el("li", "dgc-li"); li.appendChild(mk()); ul.appendChild(li); }
      var mb = mk("dgc-mob"); var burger = wrap.querySelector(".mm-btn");
      if (burger) wrap.insertBefore(mb, burger); else wrap.appendChild(mb);
      if (!ul) mb.style.display = "inline-flex";
    } else {
      document.body.appendChild(mk("dgc-float"));
    }
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeAll(); });
    badge();
  }
  // the mobile menu script may add its burger after us: keep our button just before it
  function placeMobile() {
    var h = document.querySelector("header.nav") || document.querySelector("header.site-header"); if (!h) return;
    var mb = h.querySelector(".dgc-mob"), burger = h.querySelector(".mm-btn") || h.querySelector(".nav-toggle");
    if (burger && mb && mb.nextElementSibling !== burger) burger.parentNode.insertBefore(mb, burger);
  }


  function badge() { var n = count(); btns.forEach(function (b) { b.querySelector("b").textContent = n ? n : ""; b.setAttribute("aria-label", n ? "Cart, " + n + " item" + (n > 1 ? "s" : "") : "Cart"); }); }
  function lock(on) { document.documentElement.classList.toggle("dgc-lock", on); }
  function closeAll() { ov.classList.remove("on"); dr.classList.remove("on"); md.classList.remove("on"); dr.setAttribute("aria-hidden", "true"); lock(false); }
  function toast(t) { toastEl.textContent = t; toastEl.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(function () { toastEl.classList.remove("on"); }, 2200); }
  function persist() { save(KEY, cart); badge(); }

  /* ---------- cart drawer ---------- */
  function renderCart() {
    var h = '<div class="dgc-hd"><h2>Your cart</h2><button class="dgc-x" type="button" aria-label="Close">&times;</button></div><div class="dgc-body">';
    if (!cart.length) {
      var last = load(LAST);
      h += '<div class="dgc-empty">Your cart is empty.<br>Add a guide and it stays here while you keep browsing.' +
        (last && last.items && last.items.length && Date.now() - last.at < 3 * 864e5 ? '<br><button type="button" class="dgc-restore">Bring back my last cart</button>' : "") + "</div>";
    } else {
      cart.forEach(function (i, k) {
        h += '<div class="dgc-it"><img src="' + esc(img(i.img, 160)) + '" alt=""><div class="t"><b>' + esc(i.t) + "</b><small>" + esc(i.vt) + '</small><div class="dgc-row"><span class="dgc-q"><button type="button" data-k="' + k + '" data-d="-1" aria-label="One less">&minus;</button><span>' + i.q + '</span><button type="button" data-k="' + k + '" data-d="1" aria-label="One more">+</button></span><span class="dgc-pr">' + money(i.p * i.q) + '</span></div><button type="button" class="dgc-rm" data-rm="' + k + '">Remove</button></div></div>';
      });
    }
    h += '</div><div class="dgc-ft"><div class="dgc-sum">Subtotal <b>' + money(total()) + "</b></div><p>Secure checkout by Shopify. Ebooks arrive by email right after payment; paperbacks are printed to order and shipped worldwide. Shipping and taxes are shown at checkout.</p>" +
      '<button type="button" class="dgc-go"' + (cart.length ? "" : " disabled") + ">Checkout</button>" +
      '<button type="button" class="dgc-cont">Keep browsing</button></div>';
    dr.innerHTML = h;
    dr.querySelector(".dgc-x").onclick = closeAll;
    dr.querySelector(".dgc-cont").onclick = closeAll;
    dr.querySelector(".dgc-go").onclick = checkout;
    var rs = dr.querySelector(".dgc-restore"); if (rs) rs.onclick = function () { cart = load(LAST).items; persist(); renderCart(); };
    [].forEach.call(dr.querySelectorAll("[data-d]"), function (b) { b.onclick = function () { var i = cart[+b.dataset.k]; i.q = Math.max(1, Math.min(20, i.q + +b.dataset.d)); persist(); renderCart(); }; });
    [].forEach.call(dr.querySelectorAll("[data-rm]"), function (b) { b.onclick = function () { cart.splice(+b.dataset.rm, 1); persist(); renderCart(); }; });
  }
  function openCart() {
    md.classList.remove("on"); renderCart(); ov.classList.add("on"); dr.classList.add("on"); dr.setAttribute("aria-hidden", "false"); lock(true);
    refreshPrices();
  }
  function refreshPrices() {
    var changed = false;
    Promise.all(cart.map(function (i) {
      return product(i.h).then(function (p) {
        var v = p.variants.filter(function (x) { return x.id === i.v; })[0];
        if (!v) { i.gone = true; return; }
        if (v.price / 100 !== i.p) { i.p = v.price / 100; changed = true; }
      }).catch(function () {});
    })).then(function () {
      var n = cart.length; cart = cart.filter(function (i) { return !i.gone; });
      if (changed || cart.length !== n) { persist(); if (dr.classList.contains("on")) renderCart(); }
    });
  }
  function checkout() {
    if (!cart.length) return;
    var url = SHOP + "/cart/" + cart.map(function (i) { return i.v + ":" + i.q; }).join(",") +
      "?attributes[Source]=" + encodeURIComponent(SOURCE) + "&ref=" + encodeURIComponent(SOURCE);
    save(LAST, { at: Date.now(), items: cart });
    cart = []; persist();
    location.href = url;
  }
  function add(p, v, handle) {
    var vt = /paperback/i.test(v.title) ? "Paperback + Ebook" : "Ebook (PDF + EPUB)";
    var ex = cart.filter(function (i) { return i.v === v.id; })[0];
    if (ex) ex.q = Math.min(20, ex.q + 1);
    else cart.push({ v: v.id, h: handle, t: p.title, vt: vt, p: v.price / 100, img: v.featured_image ? v.featured_image.src : p.featured_image, q: 1 });
    persist();
  }

  /* ---------- edition picker ---------- */
  function openPicker(handle, href, want) {
    dr.classList.remove("on"); ov.classList.add("on"); lock(true);
    md.innerHTML = '<button class="dgc-x x" type="button" aria-label="Close">&times;</button><div class="dgc-load">Loading the guide…</div>';
    md.querySelector(".x").onclick = closeAll; md.classList.add("on");
    product(handle).then(function (p) {
      var vs = p.variants.filter(function (v) { return v.available !== false; });
      if (!vs.length) throw new Error("none");
      var pick = vs.filter(function (v) { return v.id === want; })[0] || vs[0], sel = pick.id, h = '<button class="dgc-x x" type="button" aria-label="Close">&times;</button>' +
        '<div class="dgc-mh"><img src="' + esc(img(p.featured_image, 240)) + '" alt=""><div><small>Choose your edition</small><b>' + esc(p.title) + "</b></div></div>";
      vs.forEach(function (v, k) {
        var pb = /paperback/i.test(v.title);
        h += '<button type="button" class="dgc-op' + (v.id === sel ? " sel" : "") + '" data-v="' + v.id + '"><i></i><span><b>' + (pb ? "Paperback + Ebook" : "Ebook") + "</b><small>" + (pb ? NOTE.both : NOTE.ebook) + "</small></span><em>" + money(v.price / 100) + "</em></button>";
      });
      h += '<button type="button" class="dgc-go">Add to cart</button><a class="dgc-shoplink" href="' + esc(href) + '" target="_blank" rel="noopener">See all details in the shop</a>';
      md.innerHTML = h;
      md.querySelector(".x").onclick = closeAll;
      [].forEach.call(md.querySelectorAll(".dgc-op"), function (b) {
        b.onclick = function () { sel = +b.dataset.v; [].forEach.call(md.querySelectorAll(".dgc-op"), function (x) { x.classList.toggle("sel", x === b); }); };
      });
      md.querySelector(".dgc-go").onclick = function () {
        add(p, vs.filter(function (v) { return v.id === sel; })[0], handle);
        md.classList.remove("on"); openCart(); toast("Added to your cart");
      };
    }).catch(function () { closeAll(); window.open(href, "_blank", "noopener"); });
  }

  /* add one edition straight away (book pages with their own edition choice), then open the cart */
  function put(handle, id, btn) {
    if (btn) btn.disabled = true;
    product(handle).then(function (p) {
      var v = p.variants.filter(function (x) { return x.id === id && x.available !== false; })[0];
      if (!v) throw new Error("none");
      add(p, v, handle); openCart(); toast("Added to your cart");
    }).catch(function () { location.href = SHOP + "/products/" + handle + "?variant=" + id; })
      .then(function () { if (btn) btn.disabled = false; });
  }

  /* ---------- intercept shop product links ---------- */
  document.addEventListener("click", function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a || a.closest(".dgc-md,.dgc-dr")) return;
    var m = a.href.match(/^https?:\/\/shop\.discoverguides\.org\/products\/([a-z0-9-]+)\/?(?:[?#].*)?$/i);
    if (!m) return;
    e.preventDefault();
    var w = a.href.match(/[?&]variant=(\d+)/); openPicker(m[1].toLowerCase(), a.href, w ? +w[1] : 0);
  }, true);

  function init() { build(); placeMobile(); [0, 300, 900, 2000, 4000].forEach(function (t) { setTimeout(placeMobile, t); }); window.addEventListener("storage", function (e) { if (e.key === KEY) { cart = load(KEY) || []; badge(); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
  window.DGCart = { open: openCart, add: openPicker, put: put };
})();
