const guideNames = Object.keys(guides);
const guideSearch = $("#find-guide");
const guideList = $("#guide-list");
const homeTitle = document.title;
const narrowDocs = matchMedia("(max-width: 800px)");
const prose = $("#prose");
const sections = [];

function docLink(name, label, anchor = "") {
  const link = document.createElement("a");
  link.href = "#docs/" + name + (anchor ? "/" + anchor : "");
  link.textContent = label;
  return link;
}

// Transform only the recipe table. Risk profiles compare gates across columns.
function buildWorkflows(root) {
  const table = root.querySelector("h1 + p + table");
  if (!table || table.tHead.rows[0].cells[0].textContent !== "Workflow") return;
  const content = document.createDocumentFragment();
  for (const row of table.tBodies[0].rows) {
    const [title, sequence, outcome] = row.cells;
    const heading = document.createElement("h2");
    heading.className = "milestone workflow-heading";
    heading.textContent = title.textContent;
    heading.id = title.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    heading.insertAdjacentHTML("afterbegin", icon("workflow"));

    const list = document.createElement("ol");
    list.className = "timeline steps";
    list.setAttribute("aria-labelledby", heading.id);
    // Keep optional branches and gates together within their original step.
    for (const step of sequence.innerHTML.split("→")) {
      const item = document.createElement("li");
      item.innerHTML = step.trim();
      list.append(item);
    }
    const exit = document.createElement("div");
    exit.className = "outcome";
    exit.innerHTML = "<strong>Exit condition</strong>";
    exit.append(...outcome.childNodes);
    content.append(heading, list, exit);
  }
  const notes = document.createElement("h2");
  notes.id = "workflow-guidance";
  notes.textContent = "Using these workflows";
  content.append(notes);
  table.replaceWith(content);
}

// Search by section so a match opens at the relevant heading.
for (const name of guideNames) {
  const template = document.createElement("template");
  template.innerHTML = guides[name].html;
  if (name === "workflows") {
    buildWorkflows(template.content);
    guides[name].html = template.innerHTML;
  }
  let section;
  for (const node of template.content.children) {
    if (name === "catalog" && node.matches("table")) {
      for (const row of node.tBodies[0].rows) {
        const title = row.cells[0].textContent.trim();
        sections.push({
          name,
          title,
          anchor: "skill-" + title,
          text: Array.from(row.cells, (cell) => cell.textContent).join(" "),
        });
      }
      continue;
    }
    if (node.matches("h1,h2,h3")) {
      section = {
        name,
        title: node.textContent,
        anchor: node.matches("h1") ? "" : node.id,
        text: "",
      };
      sections.push(section);
    }
    section.text += " " + node.textContent.toLowerCase();
  }
}

// Both search surfaces resolve exact skill names before same-named workflows.
function byTitleMatch(term) {
  function rank(item) {
    if (searchText(item.title) !== term) return 0;
    return item.name === "catalog" && item.anchor.startsWith("skill-") ? 2 : 1;
  }
  return (a, b) => rank(b) - rank(a);
}

function filterGuides() {
  const term = searchText(guideSearch.value);
  const pages = $("#pages");
  pages.replaceChildren();
  if (term) {
    guideList.open = true;
    const matches = sections.filter((s) => searchText(s.text).includes(term));
    matches.sort(byTitleMatch(term));
    for (const section of matches) {
      const label = section.anchor
        ? guides[section.name].title + " · " + section.title
        : section.title;
      pages.append(docLink(section.name, label, section.anchor));
    }
    if (!pages.children.length) pages.textContent = "No matching sections.";
  } else {
    for (const name of guideNames) {
      const link = docLink(name, guides[name].title);
      if (name === location.hash.split("/")[1])
        link.setAttribute("aria-current", "page");
      pages.append(link);
    }
  }
}
guideSearch.oninput = filterGuides;
narrowDocs.onchange = () => {
  guideList.open = !narrowDocs.matches;
};
$("#library .search").insertAdjacentHTML("afterbegin", icon("search"));

// Keep the Markdown tables as the authoritative source, including source links.
function categoryJump(page, label) {
  const jump = document.createElement("select");
  jump.setAttribute("aria-label", "Jump to " + label);
  jump.className = "category-jump";
  jump.add(new Option("Jump to " + label + "…", ""));
  jump.onchange = () => {
    if (!jump.value) return;
    const hash = "#docs/" + page + "/" + jump.value;
    jump.value = "";
    if (location.hash === hash) route();
    else location.hash = hash;
  };
  for (const heading of prose.querySelectorAll("h2")) {
    jump.add(new Option(heading.textContent, heading.id));
  }
  return jump;
}

function renderTimeline() {
  const jump = categoryJump("catalog", "category");
  const legend = document.createElement("details");
  legend.className = "catalog-key";
  legend.innerHTML = "<summary>How tiers, activation and scope work</summary>";
  const intro = prose.querySelector("h1 + p");
  intro.nextElementSibling.after(legend, jump);
  legend.append(intro);

  for (const table of prose.querySelectorAll("h2 + table")) {
    const heading = table.previousElementSibling;
    const category = heading.textContent;
    const rows = table.tBodies[0].rows;
    heading.className = "milestone";
    heading.insertAdjacentHTML("afterbegin", icon(category));
    const count = document.createElement("span");
    count.textContent = rows.length + " skills";
    heading.append(count);

    const list = document.createElement("ul");
    list.className = "timeline";
    list.setAttribute("aria-labelledby", heading.id);
    for (const row of rows) {
      const [skill, tier, activation, scope, description, sources] = row.cells;
      const item = document.createElement("li");
      item.innerHTML = `
        <div class="skill-title"><small><span></span></small></div>
        <p></p>
        <details><summary>Skill details</summary>
          <dl>
            <dt>Activation</dt><dd></dd>
            <dt>Scope</dt><dd></dd>
            <dt>Sources</dt><dd></dd>
          </dl>
        </details>`;
      item.id = "skill-" + skill.textContent.trim();
      item.tabIndex = -1;
      item.querySelector(".skill-title").prepend(...skill.childNodes);
      const badge = item.querySelector("span");
      badge.className = badge.textContent = tier.textContent.trim();
      item.querySelector("p").append(...description.childNodes);
      item.querySelectorAll("dd").forEach((field, i) => {
        field.append(...[activation, scope, sources][i].childNodes);
      });
      list.append(item);
    }
    table.replaceWith(list);
  }
}

let headings = [];
let activeLink;
let outlineJump;
function updateOutline() {
  if ($("#docs").hidden || !headings.length || !$("#outline").clientWidth)
    return;
  // A jump can put several headings near the top, or stop at the page end.
  // Keep the requested heading selected until the reader moves away.
  if (outlineJump && scrollY !== outlineJump.y) outlineJump = undefined;
  let index = outlineJump?.index;
  if (index === undefined) {
    const atEnd =
      scrollY + innerHeight >= document.documentElement.scrollHeight - 1;
    index = atEnd
      ? headings.length - 1
      : headings.findLastIndex(
          (heading) => heading.getBoundingClientRect().top <= 100,
        );
  }
  const link = $("#outline div").children[Math.max(index, 0)];
  if (link === activeLink) return;
  activeLink?.removeAttribute("aria-current");
  link.setAttribute("aria-current", "location");
  activeLink = link;
  const sidebar = $("#outline");
  const bounds = sidebar.getBoundingClientRect();
  const rect = link.getBoundingClientRect();
  if (rect.top < bounds.top) sidebar.scrollTop += rect.top - bounds.top;
  else if (rect.bottom > bounds.bottom)
    sidebar.scrollTop += rect.bottom - bounds.bottom;
}
window.addEventListener("scroll", updateOutline, { passive: true });
window.addEventListener("resize", updateOutline);
prose.addEventListener("toggle", updateOutline, true);

function renderGuide(name) {
  prose.dataset.guide = name;
  $("#source").href =
    "https://github.com/h3mantD/hstack/blob/main/docs/" + name + ".md";
  prose.innerHTML = guides[name].html;
  const outline = $("#outline div");
  outline.replaceChildren();
  headings = Array.from(prose.querySelectorAll("h2,h3"));
  for (const heading of headings) {
    const link = docLink(name, heading.textContent, heading.id);
    if (heading.matches("h3")) link.className = "sub";
    outline.append(link);
  }
  $("#outline").hidden = !outline.children.length;
  if (name === "catalog") renderTimeline();
  if (name === "workflows") {
    prose.querySelector("h1 + p").after(categoryJump(name, "workflow"));
  }
  for (const table of prose.querySelectorAll("table")) {
    const wrap = document.createElement("div");
    wrap.className = "table-scroll";
    wrap.tabIndex = 0;
    table.replaceWith(wrap);
    wrap.append(table);
  }
  for (const block of prose.querySelectorAll("pre")) {
    block.tabIndex = 0;
    const button = document.createElement("button");
    button.textContent = "Copy";
    bindCopy(button, block);
    const sample = document.createElement("div");
    sample.className = "sample";
    block.replaceWith(sample);
    sample.append(button, block);
  }
  const index = guideNames.indexOf(name);
  const prev = guideNames[index - 1],
    next = guideNames[index + 1];
  $("#pager").replaceChildren();
  if (prev) $("#pager").append(docLink(prev, "← " + guides[prev].title));
  if (next) $("#pager").append(docLink(next, guides[next].title + " →"));
}

function route(event) {
  if (dialog.open) dialog.close();
  $("#jump-menu")?.close();
  resetActiveCopy?.();
  outlineJump = undefined;
  const [prefix, name, anchor] = location.hash.split("/");
  const reading = prefix === "#docs" && Object.hasOwn(guides, name);
  $("#home").hidden = reading;
  $("#docs").hidden = !reading;
  $("nav a[href^='#docs']").classList.toggle("active", reading);
  $("footer a").href = reading ? "#docs/" + name : "#";
  if (!reading) {
    document.title = homeTitle;
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
    return;
  }
  const term = searchText(guideSearch.value);
  guideSearch.value = "";
  filterGuides();
  guideList.open = !narrowDocs.matches;
  document.title = guides[name].title + " · HStack Docs";
  if (prose.dataset.guide !== name) renderGuide(name);
  prose.querySelector(".search-match")?.classList.remove("search-match");
  const target =
    anchor &&
    Array.from(prose.querySelectorAll("[id]")).find((h) => h.id === anchor);
  // A previous guide can be taller than the page the browser is leaving.
  // Restore its reading position only after its content is back in the DOM.
  if (event && history.state?.guideHash === location.hash) {
    window.scrollTo(0, history.state.guideY);
  } else if (target) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (target.matches(".timeline li")) {
      target.classList.add("search-match");
      const details = target.querySelector("details");
      if (
        term &&
        details &&
        Array.from(details.querySelectorAll("dd")).some((field) =>
          searchText(field.textContent).includes(term),
        )
      ) {
        details.open = true;
      }
    }
    target.scrollIntoView();
    const index = headings.indexOf(target);
    if (index >= 0) outlineJump = { index, y: scrollY };
  } else window.scrollTo(0, 0);
  updateOutline();
}
window.addEventListener("hashchange", route);
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#docs/"]');
  if (
    !link ||
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  if (link.hash === location.hash) {
    event.preventDefault();
    route();
  } else if (!$("#docs").hidden) {
    history.replaceState(
      { ...history.state, guideHash: location.hash, guideY: scrollY },
      "",
    );
  }
});
route();

function setupJumpMenu(workflowLink) {
  // Use the same anchors as documentation search and the skill explorer.
  if (/Mac|iPhone|iPad/.test(navigator.platform))
    $("#jump-open kbd").textContent = "⌘ K";
  const menu = $("#jump-menu"),
    queryBox = $("#jump-query"),
    results = $("#jump-results");
  const destinations = [
    { title: "Skill explorer", hash: "#skills" },
    {
      title: "Workflow factory",
      get hash() {
        return workflowLink.hash;
      },
    },
    ...sections.map(({ title, name, anchor }) => ({
      title,
      name,
      anchor,
      group: anchor ? guides[name].title : "Guide",
      hash: "#docs/" + name + (anchor ? "/" + anchor : ""),
    })),
  ];
  function listDestinations() {
    const term = searchText(queryBox.value);
    const ranked = destinations
      .filter((item) => searchText(item.title).includes(term))
      .sort(byTitleMatch(term));
    results.replaceChildren();
    for (const item of ranked.slice(0, 12)) {
      const entry = document.createElement("a");
      entry.href = item.hash;
      const label = document.createElement("small");
      label.textContent = item.group || "Home";
      entry.append(item.title, label);
      entry.onclick = () => menu.close();
      results.append(entry);
    }
    if (!results.children.length)
      results.textContent = "No matches. Try a skill or guide title.";
  }
  function openMenu() {
    if (dialog.open || menu.open) return;
    queryBox.value = "";
    listDestinations();
    menu.showModal();
    queryBox.focus();
  }
  // Same-URL history traversal emits popstate without hashchange.
  window.addEventListener("popstate", () => menu.close());
  $("#jump-open").onclick = openMenu;
  $("#jump-close").onclick = () => menu.close();
  queryBox.oninput = listDestinations;
  menu.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && event.target === queryBox) {
      results.firstElementChild?.click();
    } else if (["ArrowDown", "ArrowUp"].includes(event.key)) {
      event.preventDefault();
      const options = [queryBox, ...results.children];
      const i = options.indexOf(event.target);
      options[
        (i + (event.key === "ArrowDown" ? 1 : -1) + options.length) %
          options.length
      ].focus();
    }
  });
  document.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openMenu();
    }
  });
}
