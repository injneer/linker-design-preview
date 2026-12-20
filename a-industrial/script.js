(() => {
  const root = document.documentElement;
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  const mobileQuery = window.matchMedia("(max-width: 900px)");

  root.classList.add("js");

  /* Header turns solid once the page has scrolled */
  const syncHeader = () => {
    header.classList.toggle("is-solid", window.scrollY > 24);
  };
  syncHeader();
  window.addEventListener("scroll", syncHeader, { passive: true });

  /* Mobile menu */
  const setMenu = (open) => {
    header.classList.toggle("is-open", open);
    root.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  toggle.addEventListener("click", () => {
    setMenu(toggle.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      setMenu(false);
      toggle.focus();
    }
  });

  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) setMenu(false);
  });

  /* Reveal on scroll */
  const items = document.querySelectorAll(".reveal");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if ("IntersectionObserver" in window && !reduceMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    items.forEach((item) => observer.observe(item));
  } else {
    items.forEach((item) => item.classList.add("is-visible"));
  }

  /* Contact form: open a prepared email and confirm on the page */
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fields = Array.from(form.elements).filter((el) => el.name);
    const missing = fields.filter((el) => el.required && !el.value.trim());
    const emailField = form.elements.email;
    const emailBad = emailField.value.trim() && !emailField.checkValidity();

    fields.forEach((el) => el.classList.remove("is-invalid"));
    status.className = "form-status";

    if (missing.length || emailBad) {
      const first = missing[0] || emailField;
      [...missing, ...(emailBad ? [emailField] : [])].forEach((el) =>
        el.classList.add("is-invalid"),
      );
      status.classList.add("is-error");
      status.textContent =
        emailBad && !missing.length
          ? "Please enter a valid email address."
          : "Please fill in your name, email and message.";
      first.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const subject = `Project enquiry from ${data.name.trim()}`;
    const body = [
      `Name: ${data.name.trim()}`,
      `Email: ${data.email.trim()}`,
      `Company: ${data.company.trim() || "-"}`,
      "",
      data.message.trim(),
    ].join("\n");

    window.location.href =
      `mailto:contact@linkent.ca?subject=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    status.classList.add("is-ok");
    status.textContent =
      "Thanks. Your email app should open with the message ready to send. If it does not, write to contact@linkent.ca.";
    form.reset();
  });
})();
