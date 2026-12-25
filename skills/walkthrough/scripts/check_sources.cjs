"use strict";
const { execFileSync } = require("node:child_process");
const { parseArgs } = require("node:util");
const { graph, readTour } = require("./check_flow.cjs");

function git(repo, ...args) {
  return execFileSync("git", ["--no-replace-objects", "--no-lazy-fetch", ...args], {
    cwd: repo,
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: 32 * 1024 * 1024,
  });
}

function pin(repo, sha) {
  if (!/^(?:[a-f0-9]{40}|[a-f0-9]{64})$/i.test(sha))
    throw new Error("expected a full Git commit ID");
  if (git(repo, "cat-file", "-t", sha).toString().trim() !== "commit")
    throw new Error("expected a commit: " + sha);
  return sha.toLowerCase();
}

function locator(source, head, base) {
  if (typeof source !== "string") throw new Error("missing source");
  const parts = source.split(" · ");
  const ranges = parts.pop(),
    file = parts.pop();
  if (
    !file ||
    parts.length > 1 ||
    /[\\\x00-\x1f]/.test(file) ||
    file.split("/").some((part) => !part || part === "." || part === "..")
  )
    throw new Error("expected a repository-relative path and line range");
  const tag = parts[0] ?? "";
  const match = base
    ? /^(base|head)(?: ([a-f0-9]{7,64}))?$/i.exec(tag)
    : /^(?:(?:repo )?([a-f0-9]{7,64}))?$/i.exec(tag);
  if (!match) throw new Error(base ? "expected Base or Head label" : "invalid revision label");
  const revision = base && match[1].toLowerCase() === "base" ? base : head;
  const prefix = match[base ? 2 : 1];
  if (prefix && !revision.startsWith(prefix.toLowerCase())) throw new Error("revision mismatch");
  return { key: revision + ":" + file, ranges: ranges.split(/,\s*/) };
}

function verifyExcerpt(lines, ranges, code) {
  if (typeof code !== "string") throw new Error("missing code excerpt");
  const chunks = code.split(/\r?\n[ \t]*…[ \t]*\r?\n/);
  if (chunks.length !== ranges.length)
    throw new Error("expected one excerpt per range separated by …");
  for (const [i, range] of ranges.entries()) {
    const m = /^L([1-9]\d*)(?:[-–]L?([1-9]\d*))?$/.exec(range);
    if (!m) throw new Error("invalid line range");
    const start = Number(m[1]),
      end = Number(m[2] ?? m[1]);
    if (start > end || end > lines.length) throw new Error("range outside file: " + range);
    const snippet = chunks[i]
      .trim()
      .split(/\r?\n/)
      .map((line) => line.trim());
    if (!snippet[0] || snippet.every((line) => !line || line === "…"))
      throw new Error("empty code excerpt");
    // A short excerpt may sit within a wider range. Match whole consecutive lines.
    const cited = lines.slice(start - 1, end).join("\n");
    if (!("\n" + cited + "\n").includes("\n" + snippet.join("\n") + "\n"))
      throw new Error("excerpt mismatch at " + range);
  }
}

function checkSources(tour, repo, head, base) {
  graph(tour);
  head = pin(repo, head);
  if (base !== undefined) base = pin(repo, base);
  const items = [...tour.layers.flatMap((layer) => layer.nodes), ...tour.links];
  const files = new Map(),
    failures = [];
  for (const item of items) {
    try {
      const { key, ranges } = locator(item.source, head, base);
      if (!files.has(key)) {
        const content = new TextDecoder("utf-8", { fatal: true }).decode(
          git(repo, "cat-file", "blob", key),
        );
        if (content.includes("\0")) throw new Error("binary source");
        const lines = content.split(/\r?\n/);
        if (lines.at(-1) === "") lines.pop();
        files.set(
          key,
          lines.map((line) => line.trim()),
        );
      }
      verifyExcerpt(files.get(key), ranges, item.code);
    } catch (error) {
      failures.push(
        (item.id ?? item.from + " → " + item.to) + " (" + item.source + "): " + error.message,
      );
    }
  }
  if (failures.length) throw new Error(failures.join("\n"));
  return items.length;
}

module.exports = { checkSources };
if (require.main === module) {
  try {
    const { values, positionals, tokens } = parseArgs({
      allowPositionals: true,
      tokens: true,
      options: {
        head: { type: "string" },
        base: { type: "string" },
        help: { type: "boolean", short: "h" },
      },
    });
    const usage =
      "Usage: node check_sources.cjs TOUR.html --head FULL_SHA [--base FULL_SHA] (run in the subject repository)";
    if (values.help) console.log(usage);
    else {
      if (
        positionals.length !== 1 ||
        !values.head ||
        tokens.filter((t) => t.kind === "option").length !== Object.keys(values).length
      )
        throw new Error(usage);
      const count = checkSources(readTour(positionals[0]), process.cwd(), values.head, values.base);
      console.log("Source references: " + count + "/" + count + " matched.");
    }
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
