const $ = (selector) => document.querySelector(selector);
const skills = catalog.skills;
const selected = new Set();
const paths = {
  workflow: "M3 3h6v6H3z M15 15h6v6h-6z M6 9v6a3 3 0 0 0 3 3h6",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  check: "M4 12l5 5L20 6",
  copy: "M9 9h12v12H9z M15 6V3H3v12h3",
  moon: "M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z",
  search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 15l6 6",
  Context: "M3 5h7l2 3h9v12H3z",
  Planning: "M4 5h16v15H4zM8 3v4m8-4v4M4 10h16",
  Development: "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  Quality: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6zM8 12l3 3 5-6",
  Delivery: "M3 4l19 8-19 8 3-8zM6 12h16",
  Collaboration: "M3 4h18v13H9l-6 4z",
  Improvement: "M2 18l8-8 4 4 8-9M15 5h7v7",
};
const icon = (name) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  paths[name] +
  '"/></svg>';
function setTheme(dark) {
  document.body.classList.toggle("dark", dark);
  $("#theme").setAttribute("aria-pressed", dark);
  $("#theme").innerHTML = icon(dark ? "sun" : "moon");
}
setTheme(document.body.classList.contains("dark"));
$("#theme").onclick = () => {
  const dark = !document.body.classList.contains("dark");
  setTheme(dark);
  try {
    localStorage.setItem(themeKey, dark ? "dark" : "light");
  } catch {
    // The toggle still works for this session.
  }
};
$(".search").insertAdjacentHTML("afterbegin", icon("search"));
$('[data-copy="quick"]').innerHTML = icon("copy");
$("#release").textContent = "v" + catalog.release;
$("#total").textContent = skills.length;
const category = $("#category");
const query = $("#query");
for (const name of new Set(skills.map((s) => s.category)))
  category.add(new Option(name, name));
let tier = "all";
for (const name of ["all", "core", "specialist", "advanced"]) {
  const button = document.createElement("button");
  button.textContent = name;
  button.onclick = () => {
    tier = name;
    render();
  };
  $("#tiers").append(button);
}
// Keep display text intact while matching skill slugs and natural phrases.
function searchText(value) {
  return value
    .toLowerCase()
    .replace(/[-\s]+/g, " ")
    .trim();
}

function appendMatch(parent, text, term) {
  if (!term) {
    parent.append(text);
    return;
  }
  const literal = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(literal.replaceAll(" ", "[-\\s]+"), "gi");
  let start = 0;
  for (const match of text.matchAll(pattern)) {
    const mark = document.createElement("mark");
    mark.textContent = match[0];
    parent.append(text.slice(start, match.index), mark);
    start = match.index + match[0].length;
  }
  parent.append(text.slice(start));
}

function render() {
  for (const button of $("#tiers").children)
    button.setAttribute("aria-pressed", button.textContent === tier);
  const term = searchText(query.value);
  const matches = skills.filter(
    (s) =>
      (!category.value || category.value === s.category) &&
      (tier === "all" || tier === s.tier) &&
      [s.name, s.description, s.category].some((field) =>
        searchText(field).includes(term),
      ),
  );
  $("#count").textContent = matches.length;
  $("#empty").hidden = !!matches.length;
  $("#cards").replaceChildren();
  for (const skill of matches) {
    const card = document.createElement("article");
    card.innerHTML =
      '<div class="top">' +
      icon(skill.category) +
      "<a></a><button></button></div><p></p><small></small>";
    const link = card.querySelector("a");
    appendMatch(link, skill.name, term);
    link.href =
      "https://github.com/h3mantD/hstack/blob/main/skills/" +
      encodeURIComponent(skill.name) +
      "/SKILL.md";
    appendMatch(card.querySelector("p"), skill.description, term);
    const meta = card.querySelector("small");
    const badge = document.createElement("span");
    badge.textContent = skill.tier;
    badge.className = skill.tier;
    const label = document.createElement("span");
    label.className = "category-label";
    appendMatch(label, skill.category, term);
    meta.append(badge, label);
    const toggle = card.querySelector("button");
    toggle.dataset.skill = skill.name;
    toggle.onclick = () => {
      if (selected.has(skill.name)) selected.delete(skill.name);
      else selected.add(skill.name);
      sync();
    };
    $("#cards").append(card);
  }
  sync();
}
function sync() {
  for (const button of document.querySelectorAll("[data-skill]")) {
    const name = button.dataset.skill;
    const active = selected.has(name);
    button.setAttribute("aria-pressed", active);
    button.setAttribute("aria-label", "Select " + name);
    button.innerHTML = active ? icon("check") : "+";
  }
  for (const count of document.querySelectorAll(
    "#selection-count, #picked-count",
  )) {
    count.textContent = selected.size + " selected";
  }
  $("#picked").replaceChildren();
  for (const name of selected) {
    const remove = document.createElement("button");
    remove.textContent = name + " ×";
    remove.setAttribute("aria-label", "Remove " + name);
    remove.onclick = () => {
      const index = Array.from($("#picked").children).indexOf(remove);
      selected.delete(name);
      sync();
      const chips = $("#picked").children;
      (chips[index] || chips[index - 1] || $("#core")).focus();
    };
    $("#picked").append(remove);
  }
  const agent = $("#agent").value;
  const preview = $("#custom");
  const parts = [];
  if (selected.size) {
    parts.push($("#quick").textContent);
    if (agent) parts.push("-a " + agent);
    for (const name of selected) parts.push("--skill " + name);
  }
  if (preview.textContent !== parts.join(" ")) {
    resetCommandCopy();
    // Wrap between arguments while preserving a single line for the clipboard.
    preview.replaceChildren();
    for (const part of parts) {
      const group = document.createElement("span");
      group.textContent = part;
      if (preview.childNodes.length) preview.append(" ");
      preview.append(group);
    }
  }
  $("#preview-command").hidden = !selected.size;
  $('[data-copy="custom"]').disabled = !selected.size;
}
category.onchange = query.oninput = render;
$("#reset").onclick = () => {
  category.value = query.value = "";
  tier = "all";
  render();
  query.focus();
};
const dialog = $("dialog");
let optionsScroll = 0;
function showPreview(expanded) {
  const content = $(".builder-content");
  if (expanded) optionsScroll = content.scrollTop;
  $("#builder-options").hidden = expanded;
  $("#command-preview").hidden = !expanded;
  $("#preview-command").setAttribute("aria-expanded", expanded);
  $("#preview-command").textContent = expanded
    ? "Back to selection"
    : "Preview command";
  content.scrollTop = expanded ? 0 : optionsScroll;
}
$("#preview-command").onclick = () => showPreview($("#command-preview").hidden);
function openBuilder() {
  showPreview(false);
  dialog.showModal();
  $(".builder-content").scrollTop = 0;
}
$("#builder").onclick = openBuilder;
dialog.onclose = () => {
  resetCommandCopy();
};
$("#close").onclick = () => dialog.close();
$("#agent").onchange = sync;
$("#clear").onclick = () => {
  selected.clear();
  sync();
};
$("#core").onclick = () => {
  skills.filter((s) => s.tier === "core").forEach((s) => selected.add(s.name));
  sync();
};
document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !dialog.open &&
    !document.activeElement.matches("input,select")
  ) {
    e.preventDefault();
    ($("#home").hidden ? $("#find-guide") : query).focus();
  }
});
// Invalidate both pending clipboard writes and their feedback timers on edits.
let resetActiveCopy;
function bindCopy(button, code = $("#" + button.dataset.copy)) {
  const original = button.innerHTML;
  let version = 0;
  let timer;
  function reset() {
    if (resetActiveCopy === reset) resetActiveCopy = undefined;
    version++;
    clearTimeout(timer);
    button.innerHTML = original;
    if (button.dataset.copy === "quick") $("#copy-status").textContent = "";
    button.removeAttribute("aria-busy");
  }
  button.onclick = async () => {
    resetActiveCopy?.();
    resetActiveCopy = reset;
    const request = version;
    button.setAttribute("aria-busy", "true");
    try {
      await navigator.clipboard.writeText(code.textContent.trimEnd());
      if (version !== request) return;
      if (button.dataset.copy === "quick") {
        button.innerHTML = icon("check");
        $("#copy-status").textContent = "Install command copied";
      } else button.textContent = "Copied";
    } catch {
      if (version !== request) return;
      if (button.dataset.copy === "custom") showPreview(true);
      window.getSelection().selectAllChildren(code);
      button.textContent = "Copy manually";
    }
    button.removeAttribute("aria-busy");
    timer = setTimeout(reset, 1600);
  };
  return reset;
}
bindCopy($('[data-copy="quick"]'));
const resetCommandCopy = bindCopy($('[data-copy="custom"]'));

for (const [title, names] of Object.entries({
  "Repository onboarding": ["onboard-repo", "domain-modeling"],
  "Interactive walkthrough": ["walkthrough"],
  "Standard feature": [
    "plan-change",
    "implement",
    "code-review",
    "verify-change",
    "prepare-pr",
  ],
  "Bug fix": ["fix-bug", "code-review", "verify-change", "prepare-pr"],
})) {
  const row = document.createElement("div");
  row.innerHTML =
    "<strong>" +
    title +
    "</strong><code>" +
    names.join(" → ") +
    "</code><button>Add skills</button>";
  row.querySelector("button").onclick = () => {
    names.forEach((name) => selected.add(name));
    sync();
    openBuilder();
  };
  $("#recipes").append(row);
}
render();
