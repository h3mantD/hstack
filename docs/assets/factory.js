// This is a visual walkthrough. The only integration is the local install builder.
(() => {
  const steps = {
    plan: [
      "Plan",
      "plan-change",
      "Trace the affected code and decide how to test the change.",
      "Scoped plan and acceptance checks",
      "bot",
    ],
    build: [
      "Build",
      "implement",
      "Apply the approved plan and write tests for the new behavior.",
      "Patch and tests",
      "arm",
    ],
    fix: [
      "Fix",
      "fix-bug",
      "Reproduce the failure, isolate its cause and add a regression test.",
      "Fix and regression test",
      "arm",
    ],
    refactor: [
      "Refactor",
      "refactor",
      "Simplify the implementation while preserving its observable behavior.",
      "Behavior-preserving patch",
      "arm",
    ],
    review: [
      "Review",
      "code-review",
      "Inspect the diff for regressions, uncovered paths and unintended changes.",
      "Review findings addressed",
      "screen",
    ],
    verify: [
      "Verify",
      "verify-change",
      "Run the planned checks and compare the results with the acceptance criteria.",
      "Verification evidence",
      "scan",
    ],
    ship: [
      "PR draft",
      "prepare-pr",
      "Summarize the change, test evidence and remaining risks for a human reviewer.",
      "Draft ready for approval. Nothing published.",
      "rocket",
    ],
    scope: [
      "Scope",
      "refine-ticket",
      "Turn the UI request into testable interaction and layout requirements.",
      "Acceptance criteria",
      "bot",
    ],
    design: [
      "Design",
      "design-review",
      "Review the proposed layout, navigation and interaction states.",
      "Design feedback",
      "screen",
    ],
    ui: [
      "Test UI",
      "verify-ui",
      "Exercise the interface at desktop and mobile sizes and check keyboard navigation.",
      "Interaction and layout evidence",
      "scan",
    ],
    qa: [
      "Test",
      "qa-only",
      "Exercise the acceptance criteria independently without editing product code.",
      "QA findings",
      "screen",
    ],
    onboard: [
      "Explore",
      "onboard-repo",
      "Identify conventions and propose missing engineering context.",
      "Context for approval",
      "bot",
    ],
    model: [
      "Model",
      "domain-modeling",
      "Optionally map domain terms and boundaries with the team.",
      "Shared vocabulary",
      "screen",
    ],
    tour: [
      "Trace",
      "walkthrough",
      "Trace a request through the repository and inspect its evidence.",
      "Guided architecture graph",
      "screen",
    ],
    retry: [
      "Repair",
      "fix-bug",
      "The empty state failed its check. Reproduce it, fix the edge case and add a test.",
      "Revised patch for a fresh review",
      "arm",
    ],
  };
  const recipes = {
    "Standard feature": ["plan", "build", "review", "verify", "ship"],
    "Bug fix": ["fix", "review", "verify", "ship"],
    Refactor: ["plan", "refactor", "review", "verify"],
    "UI implementation": ["scope", "design", "build", "ui", "review"],
    "Repository onboarding": ["onboard", "model"],
    "Interactive walkthrough": ["tour"],
    "Independent QA": ["qa", "verify"],
  };
  const canvas = $(".scene canvas");
  let recipe = "Standard feature";
  const fail = $("#failure"),
    play = $("#play");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let line, routeSteps, cursor, elapsed, running, finished, last, time;
  const duration = 4100;
  const resultAt = 0.54;
  const ready = () =>
    elapsed >= duration * (current() === "ship" ? 0.94 : resultAt);
  function stateAt(index) {
    if (index < station()) return "passed";
    if (index > station()) return "waiting";
    if (!ready()) return "working";
    return failed() ? "failed" : "passed";
  }
  const current = () => routeSteps[cursor];
  const machineKey = (step) => (step === "retry" ? "build" : step);
  const station = () => line.indexOf(machineKey(current()));
  const failed = () => fail.checked && cursor === 3 && current() === "verify";
  const renderFrame = createFactoryRenderer(canvas, resultAt);
  const filmstrip = createFilmstrip(
    recipes,
    steps,
    resultAt,
    reduce,
    (title) => {
      history.replaceState(history.state, "", workflowHash(title));
      recipe = title;
      loadFlow();
    },
  );

  const workflowLink = $('nav a[href="#workflows"]');
  // Only the first load defaults to playing. Keep the current state on changes.
  function loadFlow(autoplay = !reduce.matches && (running ?? true)) {
    workflowLink.href = workflowHash(recipe);
    line = recipes[recipe];
    filmstrip.show(recipe);
    fail.parentElement.hidden = line !== recipes["Standard feature"];
    if (fail.parentElement.hidden) fail.checked = false;
    routeSteps = fail.checked
      ? [...line.slice(0, 4), "retry", ...line.slice(2)]
      : line;
    $("#stations").replaceChildren();
    line.forEach((key, i) => {
      const button = document.createElement("button");
      button.textContent = steps[key][0];
      button.dataset.number = "0" + (i + 1);
      button.onclick = () => visit(i);
      $("#stations").append(button);
    });
    time = 0;
    jump(0, autoplay);
  }
  function visit(i) {
    // Build, review and verification each appear twice in the repair route.
    const stations = routeSteps.map(machineKey);
    const retry = routeSteps.indexOf("retry");
    const returnToBuild = line[i] === "build" && failed() && ready();
    const repairing = retry !== -1 && (cursor >= retry || returnToBuild);
    jump(repairing ? stations.lastIndexOf(line[i]) : stations.indexOf(line[i]));
  }
  function jump(index, autoplay = false) {
    cursor = index;
    elapsed = !autoplay && failed() ? duration * resultAt : 0;
    finished = false;
    running = autoplay;
    last = performance.now();
    update();
  }
  function update() {
    const [, skill, action, result] = steps[current()];
    const rejected = failed() && ready();
    const state = finished
      ? "COMPLETE"
      : rejected
        ? "FAILED"
        : running
          ? "PLAYING"
          : "PAUSED";
    $("#phase").textContent =
      state + " · " + (cursor + 1) + " / " + routeSteps.length;
    $("#operation").textContent = skill;
    $("#task").textContent = action;
    $("#output").textContent = rejected
      ? "Failed check → Empty state missing. Return to Build."
      : (ready() ? "Output → " : "Expected → ") + result;
    $("#workflows").classList.toggle("failed", rejected);
    play.classList.toggle("playing", running);
    play.textContent = finished ? "Replay" : running ? "Pause" : "Play";
    [...$("#stations").children].forEach((button, i) => {
      button.setAttribute("aria-current", i === station());
      const status = stateAt(i);
      button.dataset.state = status;
      button.style.setProperty(
        "--stage-progress",
        status === "passed" ? "100%" : "0%",
      );
      button.setAttribute("aria-label", button.textContent + ", " + status);
      button.classList.toggle("done", status === "passed");
    });
    draw();
  }
  const workflowHash = (title) =>
    "#workflows/" + title.toLowerCase().replaceAll(" ", "-");
  function focusWorkflow() {
    const section = $("#workflows");
    $("#workflow-title").focus({ preventScroll: true });
    section.scrollIntoView();
  }
  function restoreWorkflow() {
    if (!location.hash.startsWith("#workflows/")) return;
    const title = Object.keys(recipes).find(
      (name) => workflowHash(name) === location.hash,
    );
    recipe = title ?? "Standard feature";
    // A new URL can still point to the simulation already on screen.
    if (line !== recipes[recipe]) {
      fail.checked = false;
      loadFlow();
    } else {
      filmstrip.center();
      draw();
    }
    focusWorkflow();
  }
  window.addEventListener("hashchange", restoreWorkflow);
  // Recipe fragments have no matching element ID. Repeating the active link
  // should scroll to the factory without resetting the current simulation.
  document.addEventListener("click", (event) => {
    const link = event.target.closest('a[href^="#workflows/"]');
    if (
      link?.hash !== location.hash ||
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    event.preventDefault();
    focusWorkflow();
  });
  reduce.onchange = () => {
    if (reduce.matches && running) {
      running = false;
      update();
    }
  };
  fail.onchange = () => loadFlow();
  $("#restart").onclick = () => loadFlow(false);
  play.onclick = () => {
    if (finished) return loadFlow(true);
    running = !running;
    last = performance.now();
    update();
  };
  canvas.onclick = (event) => {
    const i = Math.floor((event.offsetX / canvas.clientWidth) * line.length);
    if (i < line.length) visit(i);
  };
  $("#add").onclick = () => {
    routeSteps.forEach((k) => selected.add(steps[k][1]));
    sync();
    openBuilder();
  };
  const seek = $("#seek"),
    scene = $(".scene");
  function draw() {
    const p = elapsed / duration,
      t = time / 1000,
      i = station();
    const x = renderFrame({
      ...filmstrip.theme,
      stations: line.map((key, index) => ({
        machine: steps[key][4],
        status: stateAt(index),
      })),
      active: i,
      target: line.indexOf(machineKey(routeSteps[cursor + 1])),
      step: current(),
      previousMachine: steps[routeSteps[cursor - 1]]?.[4],
      progress: p,
      seconds: t,
      finished,
    });
    $("#stations").children[i].style.setProperty(
      "--stage-progress",
      p * 100 + "%",
    );
    const overflow = canvas.clientWidth - scene.clientWidth;
    scene.scrollLeft = Math.max(
      0,
      Math.min(
        overflow,
        (x * canvas.clientWidth) / 800 - scene.clientWidth / 2,
      ),
    );
    const progress = (cursor + p) / routeSteps.length;
    seek.value = Math.round(progress * 1000);
    seek.style.setProperty("--played", progress * 100 + "%");
    seek.setAttribute(
      "aria-valuetext",
      steps[current()][0] + " " + Math.round(progress * 100) + "%",
    );
  }
  seek.oninput = () => {
    const value = (Number(seek.value) * routeSteps.length) / 1000;
    running = false;
    cursor = Math.min(Math.floor(value), routeSteps.length - 1);
    elapsed = (value - cursor) * duration;
    finished = value === routeSteps.length;
    update();
  };
  window.addEventListener("resize", draw);
  function frame(now) {
    if (
      running &&
      !document.hidden &&
      !$("#home").hidden &&
      !dialog.open &&
      now - last >= 32
    ) {
      const before = ready();
      const pace = { bot: 1.12, arm: 0.88, screen: 1, scan: 0.95, rocket: 1.2 };
      const dt =
        Math.min(100, now - last) *
        Number($("#speed").value) *
        pace[steps[current()][4]];
      time += dt;
      elapsed += dt;
      if (elapsed >= duration) {
        if (cursor + 1 < routeSteps.length) {
          cursor++;
          elapsed = 0;
        } else {
          elapsed = duration;
          finished = true;
          running = false;
        }
        update();
      } else if (before !== ready()) update();
      else draw();
      last = now;
    }
    requestAnimationFrame(frame);
  }
  setupJumpMenu(workflowLink);
  setupLibrary(Object.keys(recipes), workflowHash, reduce);
  if (location.hash.startsWith("#workflows/")) restoreWorkflow();
  else loadFlow();
  requestAnimationFrame(frame);
})();
