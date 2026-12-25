"use strict";
const fs = require("node:fs");
const path = require("node:path");
const { parseArgs } = require("node:util");
const TAG = '<script type="application/json" id="tour">';

function read(file) {
  if (!fs.statSync(file).isFile()) throw new Error("expected a regular file");
  return new TextDecoder("utf-8", { fatal: true }).decode(fs.readFileSync(file));
}

// JSON.parse validates syntax but silently overwrites duplicate keys. Check
// keys in each object separately, including escaped spellings of the same key.
function parseJson(text, reviver) {
  const result = JSON.parse(text, reviver);
  const scopes = [];
  for (const [token] of text.matchAll(/"(?:\\.|[^"\\])*"(?:\s*:)?|[{}]/g)) {
    if (token === "{") scopes.push(new Set());
    else if (token === "}") scopes.pop();
    else if (token.endsWith(":")) {
      const key = JSON.parse(token.slice(0, -1));
      const keys = scopes.at(-1);
      if (keys.has(key)) throw new Error("duplicate JSON field: " + key);
      keys.add(key);
    }
  }
  return result;
}

function readTour(file) {
  const sections = read(file).split(TAG);
  if (sections.length !== 2 || !sections[1].includes("</script>"))
    throw new Error("expected exactly one complete tour payload");
  return parseJson(sections[1].split("</script>", 1)[0]);
}

function graph(tour) {
  if (!Array.isArray(tour?.layers) || !tour.layers.length || !Array.isArray(tour.links))
    throw new Error("expected nonempty layers and a links array");
  const levels = new Map();
  for (const [level, layer] of tour.layers.entries()) {
    if (!Array.isArray(layer?.nodes) || layer.nodes.length < 1 || layer.nodes.length > 3)
      throw new Error("expected one to three nodes per layer");
    for (const { id } of layer.nodes) {
      if (typeof id !== "string" || !id.trim() || id.includes("=") || levels.has(id))
        throw new Error("invalid or duplicate node ID: " + id);
      levels.set(id, level);
    }
  }
  const seen = new Set(),
    edges = new Set();
  for (const { from, to, kind = "flow" } of tour.links) {
    const delta = levels.get(to) - levels.get(from);
    const label = from + " → " + to;
    if (Math.abs(delta) !== 1) throw new Error("invalid endpoints: " + label);
    const edge = JSON.stringify([from, to]);
    if (seen.has(edge)) throw new Error("ambiguous duplicate link: " + label);
    seen.add(edge);
    if (kind === "context") continue;
    if (kind !== "flow") throw new Error("unknown link kind: " + label);
    if (delta < 0) throw new Error("backward flow: " + label);
    edges.add(edge);
  }
  return { levels, edges };
}

function uncovered(tour, paths) {
  const { edges } = graph(tour);
  const remaining = new Set(edges);
  for (const nodes of paths) {
    if (nodes.length < 2) throw new Error("need at least two distinct events");
    for (let i = 1; i < nodes.length; i++) {
      const pair = nodes.slice(i - 1, i + 1);
      const edge = JSON.stringify(pair);
      if (!edges.has(edge))
        throw new Error("observed " + pair.join(" → ") + " but no matching forward flow edge");
      remaining.delete(edge);
    }
  }
  return [...remaining].sort().map((key) => JSON.parse(key));
}

const idField = /^(request|invocation|trace|correlation|run)[_-]?id$/i;
function addId(ids, field, value) {
  if (
    (typeof value !== "string" && !Number.isSafeInteger(value)) ||
    /^(?:|-|null|none|unknown|undefined|n\/a)$/i.test(String(value).trim())
  )
    throw new Error("invalid correlation ID");
  const key = field.toLowerCase();
  if (ids.has(key) && ids.get(key) !== String(value))
    throw new Error("conflicting correlation IDs");
  ids.set(key, String(value));
}

// Consume quoted values as units so messages cannot inject ID fields.
const quoted = /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/;
const outcomeKey = /^(?:committed|succeeded|success|ok|applied|persisted)$/i;
const failureEvent = /^(?:failed|failure|denied|rejected|aborted|error)$/i;
function outcomeValue(value) {
  if (typeof value === "boolean") return value;
  if (typeof value !== "string" && typeof value !== "number") return null;
  const token = String(value).trim();
  if (/^(?:true|yes|1(?:\.0+)?|success|succeeded)$/i.test(token)) return true;
  if (/^(?:false|no|0(?:\.0+)?)$/i.test(token) || failureEvent.test(token)) return false;
  return null;
}
// Restrict colon fields so a level prefix like "INFO:" cannot consume the ID.
const colonKey =
  /(?:event|expected|message|msg|committed|succeeded|success|ok|applied|persisted|(?:request|invocation|trace|correlation|run)[_-]?id)\s*:/;
const startsColonField = new RegExp("^" + colonKey.source, "iu");
const key =
  /(?<![^\s,;|\[{])/.source +
  "(" +
  /[\p{L}\p{N}_.-]+\s*=/.source +
  "|" +
  colonKey.source +
  "[ \t]*)";
const textField = new RegExp(
  key + "(" + quoted.source + "|[^\\s,;|\\]}]*)|(?<!\\w)(?:" + quoted.source + ")",
  "giu",
);

function decodeQuoted(token) {
  // Convert single-quoted strings to JSON without re-escaping existing pairs.
  if (token[0] === "'") {
    const body = token
      .slice(1, -1)
      .replace(/\\.|"/g, (part) => (part === "\\'" ? "'" : part === '"' ? '\\"' : part));
    token = '"' + body + '"';
  }
  try {
    return JSON.parse(token);
  } catch {
    throw new Error("invalid escape in quoted field");
  }
}

function textParts(text, ids, outcomes) {
  // Never split an embedded JSON object into searchable free-text fields.
  if (/\{\s*"/.test(text)) throw new Error("use standalone JSON records without a log prefix");
  const parts = [];
  let event,
    message,
    duplicateMessage = false,
    unquotedOutcome = false,
    offset = 0;
  function addProse(end) {
    const prose = text.slice(offset, end);
    if (unquotedOutcome && /^[ \t]+[^\s,;|\]}]/.test(prose))
      throw new Error("quote multiword event and message values");
    parts.push([prose, false]);
  }
  for (const match of text.matchAll(textField)) {
    if (!match[1]) continue;
    addProse(match.index);
    offset = match.index + match[0].length;
    const key = match[1].trimEnd();
    const name = key.slice(0, -1).trim().toLowerCase();
    let value = match[2];
    const isQuoted = /^["']/.test(value);
    unquotedOutcome = !isQuoted && ["event", "message", "msg"].includes(name);
    if (isQuoted) {
      if (value.length < 2 || value.at(-1) !== value[0])
        throw new Error("unterminated quoted field");
      value = decodeQuoted(value);
    } else if (/["']/.test(value)) throw new Error("invalid quoted field");
    if (offset < text.length && !" \t,;|]}".includes(text[offset]))
      throw new Error("invalid field delimiter");
    const field = idField.exec(name);
    const outcome = outcomeKey.test(name) ? outcomeValue(value) : undefined;
    if (outcome !== undefined) outcomes.add(outcome);
    if (field) {
      // Only unquoted tokens can borrow the next field as an ID.
      if (
        !value.trim() ||
        (!isQuoted &&
          (startsColonField.test(value) ||
            /^[\p{L}\p{N}_.-]+(?:=[^=]|:$)/u.test(value) ||
            (key.endsWith(":") && /^[\p{L}\p{N}_.-]+=$/u.test(value)) ||
            /^[ \t]+[:=]/.test(text.slice(offset))))
      )
        throw new Error("missing correlation ID before next field");
      addId(ids, field[1], value);
    } else if (name === "event") {
      if (event !== undefined || !value.trim())
        throw new Error("expected one nonempty event field");
      event = value;
    } else if (name === "message" || name === "msg") {
      duplicateMessage = message !== undefined;
      message = value;
    } else parts.push([match[0], true, outcome === false]);
  }
  addProse(text.length);
  if (event !== undefined) return [[event, true, failureEvent.test(event)]];
  if (duplicateMessage) throw new Error("expected only one message or msg field");
  if (message !== undefined) return [[message, false]];
  return parts;
}

// Reject fractional/exponent IDs before rounding can merge distinct runs.
// Keep invalid IDs null so only top-level correlation fields affect a record.
function traceValue(key, value, context) {
  if (typeof value === "number" && idField.test(key) && !/^-?\d+$/.test(context.source))
    return null;
  return value;
}

function decodeRecords(text) {
  // A standalone line number in a text trace is still an untagged probe.
  if (!/^\s*["[{]/.test(text)) return null;
  try {
    const data = parseJson(text, traceValue);
    const rows = Array.isArray(data) ? data : [data];
    if (rows.some((row) => !row || typeof row !== "object" || Array.isArray(row)))
      throw new Error("expected a JSON event object");
    return rows;
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    return null;
  }
}

function* records(evidence) {
  const data = decodeRecords(evidence);
  if (data) yield* data;
  else for (const line of evidence.split(/\r\n?|\n/)) yield* decodeRecords(line) ?? [line];
}

function* traceRecords(evidence) {
  if (evidence.includes(TAG)) throw new Error("trace must be independent of the tour");
  const identities = new Map();
  for (const record of records(evidence)) {
    const ids = new Map();
    const outcomes = new Set();
    let parts;
    if (record && typeof record === "object") {
      if (
        "order_check" in record ||
        ("layers" in record && "links" in record) ||
        ("file" in record && Array.isArray(record.events))
      )
        throw new Error("expected runtime events, got tour or trace metadata");
      for (const [name, value] of Object.entries(record)) {
        if (outcomeKey.test(name)) outcomes.add(outcomeValue(value));
        const field = idField.exec(name);
        if (field) addId(ids, field[1], value);
      }
      if ("event" in record) {
        if (typeof record.event !== "string") throw new Error("expected a string event");
        parts = [[record.event, true, failureEvent.test(record.event)]];
      } else {
        const messages = [record.message, record.msg].filter((value) => typeof value === "string");
        if (messages.length > 1) throw new Error("expected only one string message or msg field");
        // Keep an empty row for ID checks without searching structured metadata.
        parts = [[messages[0] ?? "", false]];
      }
    } else parts = textParts(String(record), ids, outcomes);
    for (const [name, value] of ids) addId(identities, name, value);
    // Keep prose on both sides of metadata available for qualification checks.
    // Search each part separately so a marker cannot span unrelated fields.
    const context = parts.map(([text, exact]) => (exact ? "" : text)).join(" ");
    let offset = 0;
    for (const [text, exact, failure = false] of parts) {
      yield { text, exact, ids, context, offset, outcomes, failure };
      offset += (exact ? 0 : text.length) + 1;
    }
  }
}

function literalPattern(literal, runtime) {
  const escaped = literal.replace(/[.*+?^$(){}|[\]\\]/g, "\\$&");
  const left = runtime && /^[\p{L}\p{N}_]/u.test(literal) ? "(?<![\\p{L}\\p{N}_])" : "";
  const right = runtime && /[\p{L}\p{N}_]$/u.test(literal) ? "(?![\\p{L}\\p{N}_])" : "";
  return new RegExp(left + escaped + right, "gu");
}

// A partial match in prose is weaker evidence than a named event. Require
// a full marker for qualified outcomes and for keys such as "committed: false".
const qualifier = /(?:\b(?:no|not|never|without|failed|expected|unconfirmed)\b|n['’]t\b)/i;
function ambiguousMatch(text, start, end) {
  const prefix = text
    .slice(0, start)
    .split(/[.!?;,\n|]/)
    .at(-1);
  // A quoted marker has the same surrounding qualifiers as a bare marker.
  const suffix = text.slice(end).replace(/^\\?["']/, "");
  return (
    /^\s*[:=]/.test(suffix) ||
    /^\s*(?:(?:is|was|has|had|did)\s+)?(?:not|never|false|failed|denied|rejected|(?:is|was|has|had|did)n['’]t)\b/i.test(
      suffix,
    ) ||
    /\{\s*\\?"/.test(text) ||
    qualifier.test(prefix) ||
    qualifier.test(suffix.split(/[.!?;,\n|]/, 1)[0]) ||
    /(?:^|\s)[\w.-]+\s*[:=]\s*["']?$/.test(prefix)
  );
}

function checkPath(tour, evidence, markers, runtime) {
  const { levels } = graph(tour);
  const patterns = new Map();
  for (const marker of markers) {
    const sep = marker.indexOf("=");
    const node = marker.slice(0, sep),
      literal = marker.slice(sep + 1);
    if (sep < 1 || !levels.has(node) || !literal.trim() || patterns.has(node))
      throw new Error("expected unique NODE_ID=literal text, got " + marker);
    patterns.set(node, { literal, pattern: literalPattern(literal, runtime) });
  }
  if (patterns.size < 2) throw new Error("need at least two distinct events");

  // Sort by observation position, independent of argument order.
  const rows = runtime
    ? traceRecords(evidence)
    : [{ text: evidence, exact: false, ids: new Map() }];
  const events = new Map(),
    fields = new Set();
  const taggedRows = new Set();
  let row = 0;
  for (const { text, exact, ids, context, offset, outcomes, failure } of rows) {
    row++;
    if (ids.size) taggedRows.add([...ids.keys()].sort().join(","));
    for (const [node, { literal, pattern }] of patterns) {
      if (exact && text !== literal) continue;
      pattern.lastIndex = 0;
      const match = pattern.exec(text);
      if (!match) continue;
      // Check only matched records. Exact assignments must agree with sibling flags too.
      if (runtime && outcomes.size) {
        if (outcomes.size > 1 || outcomes.has(null))
          throw new Error(node + ": conflicting or invalid outcome fields");
        if (failure && outcomes.has(true))
          throw new Error(node + ": failure conflicts with a positive outcome field");
        if (!failure && outcomes.has(false))
          throw new Error(node + ": event conflicts with a negative outcome field");
      }
      for (const field of ids.keys()) fields.add(field);
      if (
        runtime &&
        !exact &&
        ambiguousMatch(context, offset + match.index, offset + pattern.lastIndex)
      )
        throw new Error(node + ": ambiguous outcome; use an exact event field");
      pattern.lastIndex = match.index + (literal.codePointAt(0) > 0xffff ? 2 : 1);
      if (events.has(node) || pattern.test(text))
        throw new Error(node + ": marker missing or ambiguous; narrow the input");
      events.set(node, { row, start: match.index, end: match.index + literal.length, node, ids });
    }
  }
  for (const node of patterns.keys()) {
    if (!events.has(node))
      throw new Error(node + ": marker missing or ambiguous; narrow the input");
    if (!runtime) continue;
    const ids = events.get(node).ids;
    if (!fields.size)
      throw new Error(
        node + ": missing correlation ID; recapture with a unique invocation_id on every event",
      );
    const missing = [...fields]
      .filter((field) => !ids.has(field))
      .sort()
      .map((field) => field + "_id");
    if (missing.length)
      throw new Error(node + ": missing correlation ID fields: " + missing.join(", "));
  }
  // Extra debug fields are optional, but a tagged row must share an ID with
  // the probes. traceRecords already checked values for every shared field.
  for (const names of taggedRows) {
    if (!names.split(",").some((name) => fields.has(name)))
      throw new Error("unrelated correlation IDs; isolate one invocation");
  }
  const ordered = [...events.values()].sort((a, b) => a.row - b.row || a.start - b.start);
  for (let i = 1; i < ordered.length; i++) {
    const a = ordered[i - 1],
      b = ordered[i];
    if (a.row === b.row && a.end > b.start)
      throw new Error("overlapping markers: " + a.node + ", " + b.node);
  }
  const nodes = ordered.map((event) => event.node);
  uncovered(tour, [nodes]);
  const ids = ordered[0].ids;
  const field = ["invocation", "request", "correlation", "trace", "run"].find((name) =>
    ids.has(name),
  );
  return { nodes, identity: JSON.stringify([field, ids.get(field)]) };
}

function check(tour, evidence, markers) {
  return checkPath(tour, evidence, markers, true).nodes;
}

function sameFile(a, b) {
  const x = fs.statSync(a, { bigint: true }),
    y = fs.statSync(b, { bigint: true });
  return x.dev === y.dev && x.ino === y.ino;
}

function tracePaths(tour, manifest, tourFile) {
  const runs = parseJson(read(manifest));
  if (!Array.isArray(runs)) throw new Error("expected a JSON array of runs");
  const root = fs.realpathSync(path.dirname(manifest));
  const paths = new Map();
  for (const [index, run] of runs.entries()) {
    try {
      if (!run || typeof run !== "object" || ("kind" in run && run.kind !== "Trace"))
        throw new Error("expected runtime trace");
      if (!Array.isArray(run.events) || !run.events.every((m) => typeof m === "string"))
        throw new Error("expected an array of NODE_ID=TEXT markers");
      if (typeof run.file !== "string" || path.isAbsolute(run.file))
        throw new Error("expected a relative log path");
      const log = fs.realpathSync(path.resolve(root, run.file));
      const relative = path.relative(root, log);
      if (relative === ".." || relative.startsWith(".." + path.sep) || path.isAbsolute(relative))
        throw new Error("expected a local log under the manifest directory");
      if (sameFile(log, manifest) || sameFile(log, tourFile))
        throw new Error("trace must be independent of the tour and manifest");
      const { nodes, identity } = checkPath(tour, read(log), run.events, true);
      if (paths.has(identity) && JSON.stringify(paths.get(identity)) !== JSON.stringify(nodes))
        throw new Error("same invocation ID mapped to conflicting paths");
      paths.set(identity, nodes);
    } catch (error) {
      throw new Error("run " + (index + 1) + ": " + error.message);
    }
  }
  return [...paths.values()];
}

function main() {
  const { values, positionals, tokens } = parseArgs({
    allowPositionals: true,
    tokens: true,
    options: {
      traces: { type: "string" },
      trace: { type: "string" },
      source: { type: "string" },
      event: { type: "string", multiple: true, default: [] },
      help: { type: "boolean", short: "h" },
    },
  });
  const usage =
    "Usage: node check_flow.cjs TOUR.html [--traces RUNS.json | (--trace LOG | --source FILE) --event NODE=TEXT --event NODE=TEXT ...]";
  if (values.help) {
    console.log(
      usage +
        "\nEach run needs a shared correlation ID. Static source order adds no runtime coverage.",
    );
    return 0;
  }
  const { traces, trace, source, event } = values;
  for (const name of ["traces", "trace", "source"]) {
    if (tokens.filter((token) => token.kind === "option" && token.name === name).length > 1)
      throw new Error("--" + name + " may be specified only once");
  }
  const modes = [traces, trace, source].filter((value) => value !== undefined);
  if (
    positionals.length !== 1 ||
    modes.length > 1 ||
    modes.includes("") ||
    (trace || source ? event.length < 2 : event.length !== 0)
  )
    throw new Error(usage);
  const [file] = positionals;
  const tour = readTour(file);
  const { edges } = graph(tour);
  let paths = [];
  if (traces) paths = tracePaths(tour, traces, file);
  else if (trace) {
    if (sameFile(trace, file)) throw new Error("trace must be independent of the tour");
    paths.push(check(tour, read(trace), event));
  } else if (source) {
    console.log(
      "Static source order only: " + checkPath(tour, read(source), event, false).nodes.join(" → "),
    );
  }
  const missing = uncovered(tour, paths);
  for (const nodes of paths) console.log("Trace: " + nodes.join(" → "));
  if (!edges.size) console.log("No execution links to verify.");
  else
    console.log(
      "Runtime coverage: " + (edges.size - missing.length) + "/" + edges.size + " flow links.",
    );
  if (missing.length)
    console.log("Missing runtime traces: " + missing.map((pair) => pair.join(" → ")).join(", "));
  return missing.length ? 1 : 0;
}

module.exports = { TAG, graph, readTour, check, uncovered, tracePaths };
if (require.main === module) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 2;
  }
}
