import { POEM_LINES, LANGUAGES } from "/poem.js";

const MODELS = ["openai", "anthropic", "mistral"];
const mobile = window.matchMedia("(max-width: 767px)");

const $ = (id) => document.getElementById(id);
const poem = $("poem");
const output = $("output");
const list = $("translations");
const status = $("status");
const language = $("language");
const about = $("about");

let dragged = null; // index of the line being dragged
let pending = 0;

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function setStatus() {
  if (output.classList.contains("drag-over")) {
    status.textContent = "Release to translate";
    status.className = "poetry-drop-zone-text";
    status.hidden = false;
  } else if (pending > 0) {
    status.textContent = "Translating... Please wait";
    status.className = "poetry-drop-zone-text poetry-loading";
    status.hidden = false;
  } else {
    status.hidden = true;
  }
}

async function translate(index) {
  const asked = language.value;
  pending += 1;
  setStatus();
  let result;
  try {
    const query = new URLSearchParams({ line: String(index + 1), language: asked });
    const response = await fetch(`/api/translate?${query}`);
    if (!response.ok) throw new Error(`translate answered ${response.status}`);
    result = await response.json();
  } catch (error) {
    console.error(error);
    result = Object.fromEntries(MODELS.map((m) => [m, "Translation failed"]));
  } finally {
    pending -= 1;
    setStatus();
  }
  // The language changed while this was on its way: the panel was cleared, drop it.
  if (asked !== language.value) return;
  addTranslation(POEM_LINES[index], result);
}

function addTranslation(original, result) {
  // Only the newest line stays open.
  list.querySelectorAll(".poetry-translation-options").forEach((o) => (o.hidden = true));

  const box = el("div", "poetry-translation-container");
  const head = el("button", "poetry-original-line poetry-clickable", original);
  head.type = "button";
  head.dir = "rtl";
  head.lang = "ar";
  const options = el("div", "poetry-translation-options");
  for (const model of MODELS) {
    const option = el("div", "poetry-translation-option");
    option.append(
      el("div", "poetry-translation-text", result[model] ?? "Translation failed"),
      el("div", "poetry-model-label", model),
    );
    options.append(option);
  }
  head.addEventListener("click", () => {
    options.hidden = !options.hidden;
    head.setAttribute("aria-expanded", String(!options.hidden));
  });
  head.setAttribute("aria-expanded", "true");
  box.append(head, options);
  list.append(box);
}

// The poem, right panel.
POEM_LINES.forEach((text, index) => {
  const line = el("div", "poetry-poem-line", text);
  line.tabIndex = 0;
  line.setAttribute("role", "button");
  const sync = () => {
    line.draggable = !mobile.matches;
    line.classList.toggle("poetry-poem-line-mobile", mobile.matches);
  };
  sync();
  mobile.addEventListener("change", sync);

  line.addEventListener("dragstart", (event) => {
    dragged = index;
    line.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", text);
  });
  line.addEventListener("dragend", () => {
    dragged = null;
    line.classList.remove("dragging");
  });
  // Phones have no drag: a tap sends the line across. So does Enter, for keyboards.
  line.addEventListener("click", () => {
    if (mobile.matches) translate(index);
  });
  line.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      translate(index);
    }
  });
  poem.append(line);
});

// The drop zone, left panel.
output.addEventListener("dragover", (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
  output.classList.add("drag-over");
  setStatus();
});
output.addEventListener("dragleave", (event) => {
  if (output.contains(event.relatedTarget)) return;
  output.classList.remove("drag-over");
  setStatus();
});
output.addEventListener("drop", (event) => {
  event.preventDefault();
  output.classList.remove("drag-over");
  setStatus();
  if (dragged !== null) translate(dragged);
});

// Language: changing it clears what was translated so far.
for (const name of LANGUAGES) language.append(new Option(name, name));
language.addEventListener("change", () => list.replaceChildren());

// About.
$("about-open").addEventListener("click", () => about.showModal());
$("about-close").addEventListener("click", () => about.close());
about.addEventListener("click", (event) => {
  if (event.target === about) about.close();
});
