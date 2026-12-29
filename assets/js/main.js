(function () {
  "use strict";

  var header = document.getElementById("header");
  var nav = document.getElementById("nav");
  var toggle = document.getElementById("navToggle");

  // Solid header after scrolling past the top
  function onScroll() {
    header.classList.toggle("solid", window.scrollY > 40);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu
  toggle.addEventListener("click", function () {
    var open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a") && nav.classList.contains("open")) {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Dropdowns (click/tap + Escape)
  var dropdowns = document.querySelectorAll(".dropdown");
  dropdowns.forEach(function (dd) {
    var btn = dd.querySelector(".dropdown-btn");
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      var willOpen = !dd.classList.contains("open");
      dropdowns.forEach(function (o) {
        o.classList.remove("open");
        o.querySelector(".dropdown-btn").setAttribute("aria-expanded", "false");
      });
      dd.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
    });
  });
  document.addEventListener("click", function () {
    dropdowns.forEach(function (o) {
      o.classList.remove("open");
      o.querySelector(".dropdown-btn").setAttribute("aria-expanded", "false");
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      dropdowns.forEach(function (o) { o.classList.remove("open"); });
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });

  // Footer year
  var year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  // Checklist sign-up: emails go to the Discover Guides Shopify store as newsletter subscribers
  // (shared function in the discover-diving-website repo). The PDF opens for the reader either way.
  var form = document.getElementById("signup");
  var msg = document.getElementById("formMsg");
  function offer(text) {
    msg.textContent = text + " ";
    var a = document.createElement("a");
    a.href = "/assets/downloads/Dolomites-Travel-Checklist.pdf";
    a.target = "_blank"; a.rel = "noopener"; a.textContent = "Open the checklist (PDF)";
    msg.appendChild(a);
  }
  if (form) form.addEventListener("submit", function (e) {
    e.preventDefault();
    var email = form.elements.email.value.trim(), btn = form.querySelector("button");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) {
      msg.textContent = "Please enter a valid email address.";
      return;
    }
    btn.disabled = true;
    msg.textContent = "One moment…";
    fetch(form.getAttribute("data-endpoint"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, source: "checklist", website: form.elements.website.value })
    }).then(function (r) {
      if (!r.ok) throw new Error("bad status");
      form.reset();
      offer("Thank you, you are on the list.");
    }).catch(function () {
      offer("We could not save your email, please try again later. Your checklist is here anyway:");
    }).then(function () { btn.disabled = false; });
  });
})();
