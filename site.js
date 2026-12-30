const dialog = document.querySelector("#case-dialog");
const content = dialog.querySelector(".dialog-body");
const closeButton = dialog.querySelector(".close");
let trigger;

for (const button of document.querySelectorAll("[data-open]")) {
  button.addEventListener("click", () => {
    const template = document.getElementById(button.dataset.open);
    content.replaceChildren(template.content.cloneNode(true));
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
