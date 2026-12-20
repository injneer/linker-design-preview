(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  /* Mobile menu */
  var toggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("site-nav");

  function setMenu(open) {
    nav.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  toggle.addEventListener("click", function () {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", function (event) {
    if (event.target.closest("a")) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });

  window.matchMedia("(min-width: 901px)").addEventListener("change", function (query) {
    if (query.matches) {
      setMenu(false);
    }
  });

  /* Service scope toggles */
  document.querySelectorAll(".service-toggle").forEach(function (button) {
    var card = button.closest(".service-card");
    var label = button.querySelector(".toggle-label");

    button.addEventListener("click", function () {
      var open = button.getAttribute("aria-expanded") !== "true";
      button.setAttribute("aria-expanded", String(open));
      card.classList.toggle("is-open", open);
      label.textContent = open ? "Hide scope" : "View scope";
    });
  });

  /* Reveal on scroll */
  var items = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* Contact form: build a mailto message */
  var form = document.getElementById("contact-form");
  var status = document.getElementById("form-status");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    var fields = ["name", "email", "message"];
    var firstInvalid = null;

    fields.forEach(function (id) {
      var input = form.elements[id];
      var valid = input.value.trim() !== "" && input.checkValidity();
      input.classList.toggle("is-invalid", !valid);
      input.setAttribute("aria-invalid", String(!valid));
      if (!valid && !firstInvalid) {
        firstInvalid = input;
      }
    });

    if (firstInvalid) {
      status.className = "form-status is-error";
      status.textContent = "Please complete your name, a valid email and a short message.";
      firstInvalid.focus();
      return;
    }

    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var company = form.elements.company.value.trim();
    var message = form.elements.message.value.trim();

    var subject = "Project enquiry from " + name + (company ? " (" + company + ")" : "");
    var body =
      "Name: " +
      name +
      "\nEmail: " +
      email +
      (company ? "\nCompany: " + company : "") +
      "\n\n" +
      message;

    window.location.href =
      "mailto:contact@linkent.ca?subject=" +
      encodeURIComponent(subject) +
      "&body=" +
      encodeURIComponent(body);

    status.className = "form-status";
    status.textContent =
      "Thank you, " +
      name +
      ". Your email app should open with the message ready to send to contact@linkent.ca.";
    form.reset();
  });
})();
