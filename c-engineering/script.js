(() => {
  const MAIL_TO = "contact@linkent.ca";

  /* Mobile menu */
  const burger = document.querySelector(".burger");
  const nav = document.getElementById("site-nav");
  const mobileQuery = window.matchMedia("(max-width: 900px)");

  const setMenu = (open) => {
    burger.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  burger.addEventListener("click", () => {
    setMenu(burger.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      burger.focus();
    }
  });

  mobileQuery.addEventListener("change", (event) => {
    if (!event.matches) setMenu(false);
  });

  /* Services accordion */
  document.querySelectorAll(".spec-trigger").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const row = trigger.closest(".spec-row");
      const open = trigger.getAttribute("aria-expanded") !== "true";
      trigger.setAttribute("aria-expanded", String(open));
      row.classList.toggle("is-open", open);
    });
  });

  /* Current section in the nav */
  const links = [...nav.querySelectorAll("ul > li:not(.nav-extra) a")];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  const markCurrent = () => {
    const line = window.innerHeight * 0.35;
    let current = null;
    sections.forEach((section) => {
      if (section.getBoundingClientRect().top <= line) current = section.id;
    });
    links.forEach((link) => {
      const active = link.getAttribute("href") === `#${current}`;
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  };

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        markCurrent();
        ticking = false;
      });
    },
    { passive: true },
  );
  markCurrent();

  /* Contact form: build a mailto link */
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");

  const setStatus = (message, kind) => {
    status.textContent = message;
    status.className = `form-status is-${kind}`;
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = data.get("name").trim();
    const email = data.get("email").trim();
    const company = data.get("company").trim();
    const message = data.get("message").trim();

    let valid = true;
    ["name", "email", "message"].forEach((field) => {
      const input = form.elements[field];
      const value = data.get(field).trim();
      const ok = field === "email" ? /^\S+@\S+\.\S+$/.test(value) : value !== "";
      input.setAttribute("aria-invalid", String(!ok));
      if (!ok && valid) {
        input.focus();
        valid = false;
      }
    });

    if (!valid) {
      setStatus("Please fill in your name, a valid email and a short message.", "error");
      return;
    }

    const subject = `Project enquiry from ${name}${company ? ` (${company})` : ""}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Company: ${company || "-"}`,
      "",
      message,
    ].join("\n");

    const href = `mailto:${MAIL_TO}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setStatus(
      `Thanks, ${name}. Your email app should open with the message ready to send to ${MAIL_TO}.`,
      "ok",
    );
    window.location.href = href;
  });
})();
