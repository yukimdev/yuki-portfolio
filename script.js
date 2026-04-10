const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const menuToggle = document.querySelector(".menu-toggle");
const navPanel = document.querySelector(".nav-panel");
const navLinks = document.querySelectorAll(".nav-link");
const sections = document.querySelectorAll("main section[id]");
const revealItems = document.querySelectorAll("[data-reveal]");
const typingElement = document.querySelector(".hero__typing-text");
const contactForm = document.getElementById("contact-form");
const formNote = document.getElementById("form-note");

const STORAGE_KEY = "yuki-portfolio-theme";
const CONTACT_EMAIL = "ynelsuero@gmail.com";

function applyTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_KEY, theme);
}

function getPreferredTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEY);
  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

applyTheme(getPreferredTheme());

themeToggle?.addEventListener("click", () => {
  const nextTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  applyTheme(nextTheme);
});

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  navPanel?.classList.toggle("is-open");
});

navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle?.setAttribute("aria-expanded", "false");
    navPanel?.classList.remove("is-open");
  });
});

const phrases = typingElement ? JSON.parse(typingElement.dataset.phrases || "[]") : [];
let phraseIndex = 0;
let charIndex = 0;
let deleting = false;

function runTypingEffect() {
  if (!typingElement || phrases.length === 0) {
    return;
  }

  const currentPhrase = phrases[phraseIndex];
  typingElement.textContent = currentPhrase.slice(0, charIndex);

  let delay = deleting ? 55 : 95;

  if (!deleting && charIndex < currentPhrase.length) {
    charIndex += 1;
  } else if (deleting && charIndex > 0) {
    charIndex -= 1;
  } else if (!deleting && charIndex === currentPhrase.length) {
    deleting = true;
    delay = 1300;
  } else {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 320;
  }

  window.setTimeout(runTypingEffect, delay);
}

runTypingEffect();

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("revealed");
      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.18,
    rootMargin: "0px 0px -50px 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const activeSectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const currentId = entry.target.getAttribute("id");
      navLinks.forEach((link) => {
        const matches = link.getAttribute("href") === `#${currentId}`;
        link.classList.toggle("active", matches);
      });
    });
  },
  {
    threshold: 0.55,
    rootMargin: "-20% 0px -30% 0px",
  }
);

sections.forEach((section) => activeSectionObserver.observe(section));

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();

  if (!name || !email || !message) {
    formNote.textContent = "Please complete all fields before sending your message.";
    return;
  }

  const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
  const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);

  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  formNote.textContent = "Your email app should open now with the message pre-filled.";
  contactForm.reset();
});
