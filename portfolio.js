const dialog = document.querySelector("#case-dialog");
const content = dialog.querySelector(".dialog-body");
const closeButton = dialog.querySelector(".close");
let trigger;

function bindDetails(button) {
  button.addEventListener("click", () => {
    const template = document.getElementById(button.dataset.open);
    content.replaceChildren(template.content.cloneNode(true));
    content.lang = template.lang || document.documentElement.lang;
    trigger = button;
    dialog.showModal();
    closeButton.focus();
  });
}

closeButton.addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => trigger?.focus());
dialog.addEventListener("click", (event) => {
  if (event.target !== dialog) return;
  const bounds = dialog.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
});

const languageLink = document.querySelector("[data-language-link]");

function syncLanguageLink() {
  const destination = new URL(languageLink.href);
  destination.hash = window.location.hash;
  languageLink.href = destination.href;
}

syncLanguageLink();
window.addEventListener("hashchange", syncLanguageLink);

const language = document.documentElement.lang === "en" ? "en" : "zh";
const contentURL = new URL("./content/website.json", document.currentScript.src);

function textElement(tag, value, className) {
  const element = document.createElement(tag);
  element.textContent = value;
  if (className) element.className = className;
  return element;
}

function articleText(translation) {
  const title = textElement("h2", translation.title);
  title.id = "dialog-title";
  return [
    textElement("p", translation.category, "project-type"),
    title,
    ...translation.body.map(({ type, text }) => textElement(type === "heading" ? "h3" : "p", text)),
  ];
}

for (const button of document.querySelectorAll("[data-open]")) bindDetails(button);

async function loadPublishedContent() {
  const response = await fetch(contentURL, { cache: "no-cache" });
  if (!response.ok) return;
  const entries = await response.json();
  const visibleWorks = new Set(entries.works.map(({ id }) => id));
  for (const project of document.querySelectorAll(".project")) {
    project.hidden = !visibleWorks.has(project.querySelector(".plain").dataset.open);
  }
  for (const entry of entries.works) {
    const translation = entry[language];
    if (!translation) continue;
    const template = document.getElementById(entry.id);
    const heading = document.querySelector(`.plain[data-open="${entry.id}"]`);
    const copy = heading?.closest(".project-copy");
    if (!template || !copy) continue;
    heading.firstChild.textContent = translation.title + " ";
    copy.querySelector(".project-type").textContent = translation.category;
    copy.lastElementChild.textContent = translation.summary;
    template.content.querySelector("[data-case-text]").replaceChildren(...articleText(translation));
  }

  const notes = document.querySelector(".notes");
  notes.replaceChildren();
  for (const entry of entries.notes) {
    const translation = entry[language] || entry.zh;
    if (!translation) continue;
    const template = document.createElement("template");
    template.id = "published-" + entry.id;
    template.lang = entry[language] ? document.documentElement.lang : "zh-CN";
    template.content.append(...articleText(translation));
    const existing = document.getElementById(entry.id);
    const source = existing?.content.querySelector("p:has(a.text-link)");
    if (source) template.content.append(source.cloneNode(true));
    document.body.append(template);

    const button = document.createElement("button");
    button.type = "button";
    button.dataset.open = template.id;
    button.lang = entry[language] ? document.documentElement.lang : "zh-CN";
    const arrow = textElement("span", "↗");
    arrow.setAttribute("aria-hidden", "true");
    const category = entry[language] ? translation.category : translation.category + " · Chinese original";
    button.append(textElement("span", category), textElement("strong", translation.title), arrow);
    notes.append(button);
    bindDetails(button);
  }
}

loadPublishedContent().catch(() => { /* The static case studies and notes are available offline. */ });
