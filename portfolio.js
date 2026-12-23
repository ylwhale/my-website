"use strict";

const mast = document.querySelector(".mast");
const menu = mast.querySelector("button.menu");
const resumes = mast.querySelector(".resumes");
const navLinks = [...mast.querySelectorAll("nav a")];
const compact = matchMedia("(max-width:46rem)");
const reducedMotion = matchMedia("(prefers-reduced-motion:reduce)");
document.getElementById("year").textContent = new Date().getFullYear();

function showMenu(open) {
  mast.classList.toggle("nav-open", open);
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  menu.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
  if (open) {
    resumes.open = false;
    navLinks[0].focus({preventScroll:true});
  }
}
menu.addEventListener("click", () => showMenu(!mast.classList.contains("nav-open")));
compact.addEventListener("change", () => showMenu(false));
resumes.addEventListener("toggle", () => { if (resumes.open) showMenu(false); });
document.addEventListener("click", event => {
  if (!resumes.contains(event.target) || event.target.closest("a")) resumes.open = false;
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener("focusin", event => {
  if (!mast.contains(event.target)) showMenu(false);
  if (!resumes.contains(event.target)) resumes.open = false;
});
document.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  if (resumes.open) {
    resumes.open = false;
    resumes.querySelector("summary").focus();
  } else if (mast.classList.contains("nav-open")) {
    showMenu(false);
    menu.focus();
  }
});
function highlightSection() {
  const end = window.innerHeight + scrollY >= document.documentElement.scrollHeight - 3;
  const current = end ? navLinks.at(location.hash === "#about" ? -2 : -1) : navLinks.filter(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= mast.offsetHeight + 80
  ).pop();
  navLinks.forEach(link => {
    if (link === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
addEventListener("hashchange",highlightSection);
addEventListener("scroll",highlightSection,{passive:true});
highlightSection();

// Keep the list usable via swipe, keyboard, and buttons at every breakpoint.
const list = document.querySelector(".project-list");
const controls = document.querySelector(".controls");
const [prev, next] = controls.querySelectorAll("button");
const cards = [...list.children];
const modal = document.querySelector("#case-study");
function refreshControls() {
  const last = list.scrollWidth - list.clientWidth;
  controls.hidden = last <= 2;
  prev.disabled = list.scrollLeft < 2;
  next.disabled = list.scrollLeft >= last - 2;
}
function advance(by) {
  const step = cards[1].offsetLeft - cards[0].offsetLeft;
  list.scrollTo({left:(Math.round(list.scrollLeft/step) + by)*step,
                 behavior:reducedMotion.matches ? "instant" : "smooth"});
}
prev.addEventListener("click", () => advance(-1));
next.addEventListener("click", () => advance(1));
list.addEventListener("scroll",refreshControls,{passive:true});
addEventListener("resize",refreshControls);
addEventListener("load",refreshControls);
list.addEventListener("keydown",event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  const card = event.target.closest(".project");
  if (!card) return;
  event.preventDefault();
  const adjacent = cards[cards.indexOf(card)+(event.key === "ArrowLeft" ? -1 : 1)];
  adjacent?.querySelector("summary").focus();
});
if (typeof modal.showModal === "function") {
  for (const card of cards) {
    const title = card.querySelector("h3").textContent;
    const trigger = card.querySelector("summary");
    trigger.setAttribute("aria-label", "Project details for " + title);
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.addEventListener("click", event => {
      event.preventDefault();
      modal.querySelector("h2").textContent = title;
      modal.querySelector(".content").replaceChildren(card.querySelector(".study").cloneNode(true));
      modal.showModal();
      modal.scrollTop = 0;
    });
  }
  modal.querySelector("button").addEventListener("click", () => modal.close());
  modal.addEventListener("click", event => {
    if (event.target !== modal) return;
    const b = modal.getBoundingClientRect();
    if (event.clientX < b.left || event.clientX > b.right ||
        event.clientY < b.top || event.clientY > b.bottom) modal.close();
  });
}
const copyButton = document.querySelector("button.copy");
const feedback = document.querySelector(".email-line [role=status]");
let timer;
if (navigator.clipboard?.writeText) {
  copyButton.hidden = false;
  copyButton.addEventListener("click", async () => {
    const link = document.querySelector(".email-line a");
    try {
      await navigator.clipboard.writeText(link.textContent);
      feedback.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(link);
      window.getSelection().removeAllRanges();
      window.getSelection().addRange(range);
      feedback.textContent = "Email selected for copying";
    }
    clearTimeout(timer);
    timer = setTimeout(() => { feedback.textContent = ""; }, 3200);
  });
}
document.documentElement.classList.add("enhanced");
menu.hidden = !compact.matches;
compact.addEventListener("change", () => { menu.hidden = !compact.matches; });
refreshControls();
