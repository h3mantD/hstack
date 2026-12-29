// The thumbnails use the same renderer as the live factory.
function createFilmstrip(recipes, steps, resultAt, reduce, onSelect) {
  const strip = $("#filmstrip"),
    scene = $(".scene"),
    caption = $(".flow-caption");
  const frames = {
    "Standard feature": {
      label: "Feature",
      tone: "#73f5c5",
      description: "From a scoped plan to a pull request draft.",
      stage: "ship",
      progress: 0.12,
    },
    "Bug fix": {
      label: "Bug fix",
      tone: "#ff8b97",
      description: "Reproduce, repair and verify the fix.",
      stage: "fix",
      progress: 0.29,
    },
    Refactor: {
      label: "Refactor",
      tone: "#bda5ff",
      description: "Simplify code while preserving behavior.",
      stage: "refactor",
      progress: 0.08,
    },
    "UI implementation": {
      label: "UI build",
      tone: "#65deff",
      description: "Design and test an interface.",
      stage: "scope",
      progress: 0.5,
    },
    "Repository onboarding": {
      label: "Onboard",
      tone: "#ffc277",
      description: "Explore the repository and map its terms.",
      stage: "onboard",
      progress: 0.18,
    },
    "Interactive walkthrough": {
      label: "Walkthrough",
      tone: "#93acff",
      description: "Trace a request through the code.",
      stage: "tour",
      progress: 0.28,
    },
    "Independent QA": {
      label: "QA",
      tone: "#b7ed81",
      description: "Exercise acceptance criteria independently.",
      stage: "verify",
      progress: 0.36,
    },
  };
  const names = Object.keys(recipes),
    pad = (n) => String(n).padStart(2, "0");
  function state(flow, index, p, t, theme) {
    const step = flow[index],
      ready = p >= (step === "ship" ? 0.94 : resultAt);
    return {
      id: theme,
      tone: frames[names[theme]].tone,
      stations: flow.map((s, j) => ({
        machine: steps[s][4],
        status:
          j < index || (j === index && ready)
            ? "passed"
            : j === index
              ? "working"
              : "waiting",
      })),
      active: index,
      step,
      progress: p,
      seconds: t,
      target: index + 1 < flow.length ? index + 1 : -1,
      previousMachine: steps[flow[index - 1]]?.[4],
      finished: index === flow.length - 1 && p === 1,
    };
  }
  const preview = document.createElement("canvas");
  preview.width = 800;
  preview.height = 254;
  const paint = createFactoryRenderer(preview, resultAt);
  names.forEach((name, i) => {
    const { label, tone, stage, progress } = frames[name];
    const btn = document.createElement("button");
    btn.style.setProperty("--tone", tone);
    btn.setAttribute("aria-label", name);
    btn.title = name;
    btn.innerHTML =
      '<canvas width="204" height="100" aria-hidden="true"></canvas><span>' +
      pad(i + 1) +
      "</span>" +
      label;
    const flow = recipes[name],
      index = flow.indexOf(stage),
      ctx = btn.firstChild.getContext("2d");
    paint(state(flow, index, progress, i + 1, i));
    const x = (800 * (index + 0.5)) / flow.length;
    ctx.drawImage(
      preview,
      Math.max(0, Math.min(570, x - 115)),
      87,
      230,
      113,
      0,
      0,
      204,
      100,
    );
    btn.onclick = () => choose(i);
    strip.append(btn);
  });

  let active = -1;
  function center(b = strip.children[active]) {
    if (!b || !strip.clientWidth) return;
    strip.scrollLeft +=
      b.getBoundingClientRect().left -
      strip.getBoundingClientRect().left +
      (b.offsetWidth - strip.clientWidth) / 2;
  }
  // Tab can move focus independently of the selected workflow.
  window.addEventListener("resize", () => {
    center(strip.querySelector("button:focus") ?? strip.children[active]);
  });
  function choose(index) {
    const id = (index + names.length) % names.length;
    // Tabbing can scroll the active thumbnail out of view before wraparound.
    if (active === id) center();
    else onSelect(names[id]);
  }
  function show(name) {
    const id = names.indexOf(name);
    if (id === active) return;
    if (active !== -1 && !reduce.matches) {
      const direction =
        (id - active + names.length) % names.length <= names.length / 2
          ? 1
          : -1;
      const timing = { duration: 420, easing: "cubic-bezier(.22,.72,.18,1)" };
      scene.animate(
        [
          { transform: "translateX(" + direction * 32 + "%)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        timing,
      );
      caption.animate(
        [
          { transform: "translateX(" + direction * 26 + "px)", opacity: 0 },
          { transform: "none", opacity: 1 },
        ],
        timing,
      );
    }
    active = id;
    $("#workflows").style.setProperty("--accent", frames[name].tone);
    $("#workflow-title").textContent = name;
    $("#flow-description").textContent = frames[name].description;
    $("#flow-count").textContent =
      "Workflow " + pad(id + 1) + " / " + pad(names.length);
    for (const [selector, delta, label] of [
      ["#flow-prev", -1, "Previous"],
      ["#flow-next", 1, "Next"],
    ]) {
      const index = (id + delta + names.length) % names.length;
      const button = $(selector);
      button.querySelector("span").textContent = frames[names[index]].label;
      button.setAttribute("aria-label", label + " workflow, " + names[index]);
      button.onclick = () => choose(index);
    }
    Array.from(strip.children).forEach((button, i) =>
      button.setAttribute("aria-pressed", i === id),
    );
    center();
  }
  for (const area of [strip, $(".film-heading")]) {
    area.addEventListener("keydown", (event) => {
      if (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        !["ArrowLeft", "ArrowRight"].includes(event.key)
      )
        return;
      event.preventDefault();
      const from =
        area === strip && event.target !== strip
          ? [...strip.children].indexOf(event.target)
          : active;
      choose(from + (event.key === "ArrowRight" ? 1 : -1));
      if (area === strip) strip.children[active].focus({ preventScroll: true });
    });
  }
  for (const area of [scene, $(".film-heading")]) {
    let start;
    area.addEventListener(
      "touchstart",
      (event) => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      },
      { passive: true },
    );
    area.addEventListener(
      "touchend",
      (event) => {
        if (!start || event.touches.length) return;
        const dx = start.clientX - event.changedTouches[0].clientX,
          dy = start.clientY - event.changedTouches[0].clientY;
        start = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
          event.preventDefault();
          choose(active + Math.sign(dx));
        }
      },
      { passive: false },
    );
  }
  return {
    show,
    center,
    get theme() {
      return { id: active, tone: frames[names[active]].tone };
    },
  };
}
