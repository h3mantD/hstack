"""Require runtime trace coverage of every execution link in a tour."""
import argparse
import json
import re
from pathlib import Path

TAG = '<script type="application/json" id="tour">'


def graph(tour):
    if not isinstance(tour["layers"], list) or not tour["layers"] or not isinstance(tour["links"], list):
        raise ValueError("expected nonempty layers and a links array")
    levels = {}
    for level, layer in enumerate(tour["layers"]):
        if not isinstance(layer["nodes"], list) or not 1 <= len(layer["nodes"]) <= 3:
            raise ValueError("expected one to three nodes per layer")
        for node in layer["nodes"]:
            key = node["id"]
            if not isinstance(key, str) or not key.strip() or "=" in key or key in levels:
                raise ValueError(f"invalid or duplicate node ID: {key}")
            levels[key] = level
    edges = set()
    seen = set()
    for link in tour["links"]:
        a, b = link["from"], link["to"]
        if a not in levels or b not in levels or abs(levels[b] - levels[a]) != 1:
            raise ValueError(f"invalid endpoints: {a} → {b}")
        if (a, b) in seen:
            raise ValueError(f"ambiguous duplicate link: {a} → {b}")
        seen.add((a, b))
        if link.get("kind", "flow") == "context":
            continue
        if link.get("kind", "flow") != "flow":
            raise ValueError(f"unknown link kind: {a} → {b}")
        if levels[b] <= levels[a]:
            raise ValueError(f"backward flow: {a} → {b}")
        edges.add((a, b))

    return levels, edges


def uncovered(tour, checked_paths):
    """Aggregate independently checked paths without joining different runs."""
    _, edges = graph(tour)
    remaining = edges.copy()
    for path in checked_paths:
        if len(path) < 2:
            raise ValueError("need at least two distinct events")
        for a, b in zip(path, path[1:]):
            if (a, b) not in edges:
                raise ValueError(f"observed {a} → {b} but no matching forward flow edge")
            remaining.discard((a, b))
    return sorted(remaining)


# Accept common structured keys and their logfmt equivalents (requestId,
# request-id, request_id). Each log must contain one isolated invocation.
ID_FIELD = re.compile(r"(?P<field>request|invocation|trace|correlation|run)[_-]?id", re.I)
# Consume quoted values as a unit so a message cannot inject correlation fields.
QUOTED = r'''"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*' '''.strip()
TEXT_FIELD = re.compile(
    r"""(?<![^\s,;\[{])(?P<key>[\w.-]+\s*=|(?:request|invocation|trace|correlation|run)[_-]?id\s*:)[ \t]*"""
    + r"(?P<value>" + QUOTED + r"|[^\s,;\]}]*)"
    + r"|(?<!\w)(?:" + QUOTED + r")", re.I
)


def text_parts(text, ids):
    """Return ordered (text, exact) segments. Metadata requires a full key=value match."""
    parts = []
    event = None
    offset = 0
    for match in TEXT_FIELD.finditer(text):
        if not match["key"]:
            continue
        parts.append((text[offset:match.start()], False))
        offset = match.end()
        name = match["key"][:-1].strip().lower()
        value = match["value"]
        if value.startswith(('"', "'")):
            if len(value) < 2 or value[-1] != value[0]:
                raise ValueError("unterminated quoted field")
            value = value[1:-1]
        elif '"' in value or "'" in value:
            raise ValueError("invalid quoted field")
        if offset < len(text) and text[offset] not in " \t,;]}":
            raise ValueError("invalid field delimiter")
        field = ID_FIELD.fullmatch(name)
        if field:
            if re.match(r"[\w.-]+=[^=]", value):
                raise ValueError("missing correlation ID before next field")
            add_id(ids, field["field"], value)
        elif name == "event":
            if event is not None or not value.strip():
                raise ValueError("expected one nonempty event field")
            event = value
        elif name in ("message", "msg"):
            parts.append((value, False))
        else:
            parts.append((match[0], True))
    parts.append((text[offset:], False))
    return [(event, True)] if event is not None else parts


def add_id(ids, field, value):
    field = field.lower()
    if (type(value) not in (str, int)
            or str(value).strip().lower() in {"", "-", "null", "none", "unknown", "undefined", "n/a"}):
        raise ValueError("invalid correlation ID")
    if ids.setdefault(field, str(value)) != str(value):
        raise ValueError("conflicting correlation IDs")


def unique_fields(pairs):
    record = {}
    for key, value in pairs:
        if key in record:
            raise ValueError(f"duplicate JSON field: {key}")
        record[key] = value
    return record


def records(evidence):
    """Keep JSON events separate, including arrays, JSONL and mixed text logs."""
    try:
        data = json.loads(evidence, object_pairs_hook=unique_fields)
    except json.JSONDecodeError:
        for line in evidence.splitlines():
            try:
                data = json.loads(line, object_pairs_hook=unique_fields)
            except json.JSONDecodeError:
                yield line
            else:
                yield from data if isinstance(data, list) else [data]
    else:
        yield from data if isinstance(data, list) else [data]


def trace_records(evidence):
    if TAG in evidence:
        raise ValueError("trace must be independent of the tour")
    identities = {}
    for record in records(evidence):
        ids = {}
        if isinstance(record, dict):
            if ("order_check" in record or {"layers", "links"} <= record.keys()
                    or {"file", "events"} <= record.keys() and isinstance(record["events"], list)):
                raise ValueError("expected runtime events, got tour or trace metadata")
            for name, value in record.items():
                field = ID_FIELD.fullmatch(name)
                if field:
                    add_id(ids, field["field"], value)
            # A structured event names the outcome exactly. Ignore other fields
            # such as a message describing an expected or failed outcome.
            exact = "event" in record
            text = record.get("event", record.get("message", record.get("msg", "")))
            if not isinstance(text, str):
                raise ValueError("expected a string event or message")
            parts = [(text, exact)]
        else:
            parts = text_parts(str(record), ids)
        for key, value in ids.items():
            if identities.setdefault(key, value) != value:
                raise ValueError(f"conflicting {key} IDs; isolate one invocation")
        for text, exact in parts:
            yield text, exact, ids


def check(tour, evidence, markers, *, runtime=True):
    path, _ = _check_path(tour, evidence, markers, runtime=runtime)
    return path


def _check_path(tour, evidence, markers, *, runtime):
    levels, edges = graph(tour)
    patterns = {}
    for marker in markers:
        key, _, needle = marker.partition("=")
        if key not in levels or not needle.strip() or key in patterns:
            raise ValueError(f"expected unique NODE_ID=literal text, got {marker!r}")
        left = r"(?<!\w)" if runtime and re.match(r"\w", needle[0]) else ""
        right = r"(?!\w)" if runtime and re.match(r"\w", needle[-1]) else ""
        patterns[key] = (needle, re.compile(left + re.escape(needle) + right))
    if len(patterns) < 2:
        raise ValueError("need at least two distinct events")

    # Derive order within one invocation, never from the argument order.
    rows = trace_records(evidence) if runtime else [(evidence, False, {})]
    events = {}
    fields = set()
    for i, (text, exact, ids) in enumerate(rows):
        fields.update(ids)
        for key, (needle, pattern) in patterns.items():
            if exact and text != needle:
                continue
            match = pattern.search(text)
            if not match:
                continue
            if key in events or pattern.search(text, match.start() + 1):
                raise ValueError(f"{key}: marker missing or ambiguous; narrow the input")
            events[key] = (i, match.start(), match.end(), key, ids)
    for key in patterns:
        if key not in events:
            raise ValueError(f"{key}: marker missing or ambiguous; narrow the input")
        if runtime and (not fields or events[key][-1].keys() != fields):
            raise ValueError(f"{key}: missing correlation ID; recapture with a unique invocation_id on every event")
    ordered = sorted(events.values())
    for (i, _, end, a, _), (j, start, _, b, _) in zip(ordered, ordered[1:]):
        if i == j and end > start:
            raise ValueError(f"overlapping markers: {a}, {b}")
        if (a, b) not in edges:
            raise ValueError(f"observed {a} → {b} but no matching forward flow edge")
    # All matched records have the same IDs. Prefer the specific invocation
    # over broader fields such as a shared CI run or distributed trace.
    ids = ordered[0][-1]
    identity = next(((field, ids[field]) for field in
                     ("invocation", "request", "correlation", "trace", "run") if field in ids), None)
    return [event[3] for event in ordered], identity


def read_trace(log):
    if not log.is_file():
        raise ValueError("expected a regular trace file")
    return log.read_text(encoding="utf-8-sig")


def trace_paths(tour, manifest, tour_file):
    """Check each run independently, resolving logs relative to the manifest."""
    runs = json.loads(manifest.read_text(encoding="utf-8"), object_pairs_hook=unique_fields)
    if not isinstance(runs, list):
        raise ValueError("expected a JSON array of runs")
    paths = {}
    for i, run in enumerate(runs, 1):
        try:
            if not isinstance(run, dict) or run.get("kind", "Trace") != "Trace":
                raise ValueError("expected runtime trace")
            events = run["events"]
            if not isinstance(events, list) or not all(isinstance(m, str) for m in events):
                raise ValueError("expected an array of NODE_ID=TEXT markers")
            if Path(run["file"]).is_absolute():
                raise ValueError("expected a relative log path")
            log = (manifest.parent / run["file"]).resolve()
            if not log.is_relative_to(manifest.parent.resolve()) or not log.is_file():
                raise ValueError("expected a local log under the manifest directory")
            if log.samefile(manifest) or log.samefile(tour_file):
                raise ValueError("trace must be independent of the tour and manifest")
            evidence = read_trace(log)
            path, identity = _check_path(tour, evidence, events, runtime=True)
            if paths.setdefault(identity, path) != path:
                raise ValueError("same invocation ID mapped to conflicting paths")
        except (OSError, KeyError, TypeError, ValueError) as exc:
            raise ValueError(f"run {i}: {exc}") from exc
    return list(paths.values())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("tour", type=Path)
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--traces", type=Path, help='JSON array of {"file":"run.log","events":["id=text", ...]}')
    mode.add_argument("--trace", type=Path, help="one execution with a shared correlation ID on each event")
    mode.add_argument("--source", type=Path, help="diagnostic only, adds no runtime coverage")
    parser.add_argument("--event", action="append", metavar="NODE_ID=TEXT")
    args = parser.parse_args()
    if bool(args.event) != bool(args.trace or args.source):
        parser.error("use --event with --trace or --source only, at least twice")
    try:
        html = args.tour.read_text(encoding="utf-8")
        _, tag, body = html.partition(TAG)
        payload, end, _ = body.partition("</script>")
        if not tag or not end or TAG in body:
            raise ValueError("expected exactly one complete tour payload")
        tour = json.loads(payload, object_pairs_hook=unique_fields)
        _, edges = graph(tour)
        paths = []
        if args.traces:
            paths = trace_paths(tour, args.traces, args.tour)
        elif args.trace or args.source:
            if args.trace and args.trace.samefile(args.tour):
                raise ValueError("trace must be independent of the tour")
            evidence = read_trace(args.trace) if args.trace else args.source.read_text(encoding="utf-8")
            path = check(tour, evidence, args.event, runtime=bool(args.trace))
            if args.trace:
                paths.append(path)
            else:
                print("Static source order only: " + " → ".join(path))
        remaining = uncovered(tour, paths)
    except (OSError, ValueError, KeyError, TypeError, IndexError) as exc:
        parser.error(str(exc))
    for path in paths:
        print("Trace: " + " → ".join(path))
    if not edges:
        print("No execution links to verify.")
        return
    print(f"Runtime coverage: {len(edges) - len(remaining)}/{len(edges)} flow links.")
    if remaining:
        print("Missing runtime traces: " + ", ".join(f"{a} → {b}" for a, b in remaining))
        raise SystemExit(1)


if __name__ == "__main__":
    main()
