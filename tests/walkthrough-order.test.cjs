const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { spawnSync } = require("node:child_process");
const script = require.resolve("../skills/walkthrough/scripts/check_flow.cjs");
const { TAG, graph, check, uncovered, tracePaths, readTour } = require(script);

const tour = {
  layers: ["start", "save", "send"].map((id) => ({ nodes: [{ id }] })),
  links: [
    { from: "start", to: "save" },
    { from: "save", to: "send" },
  ],
};
const events = ["send=publish()", "start=enter()", "save=commit()"];
const success = "request_id=test enter(); commit(); publish()";
const markers = ["start=received", "save=committed"];
const pair = ["start", "save"];
function branching() {
  const result = structuredClone(tour);
  result.layers[2].nodes.push({ id: "skip" });
  result.links.push({ from: "save", to: "skip" });
  return result;
}

function fixture(t, data = tour) {
  const dir = fs.mkdtempSync(join(tmpdir(), "flow-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  function write(name, value) {
    const file = join(dir, name);
    fs.writeFileSync(file, typeof value === "string" ? value : JSON.stringify(value));
    return file;
  }
  const html = write("tour.html", TAG + JSON.stringify(data) + "</script>");
  function cli(status, ...args) {
    const result = spawnSync(process.execPath, [script, html, ...args], { encoding: "utf8" });
    assert.equal(result.status, status, result.stderr + result.stdout);
    return status === 2 ? result.stderr : result.stdout;
  }
  function manifest(runs) {
    return tracePaths(data, write("runs.json", runs), html);
  }
  return { dir, html, write, cli, manifest };
}

test("observed order overrides marker order", () => {
  assert.deepEqual(check(tour, success, events), ["start", "save", "send"]);
  assert.throws(
    () => check(tour, "request_id=test enter(); publish(); commit()", events),
    /observed start → send/,
  );
});

test("invalid graphs cannot pass as empty tours", () => {
  for (const ids of [[], [" "], ["a=b"], [1], ["a", "a"], ["a", "b", "c", "d"]])
    assert.throws(() => graph({ layers: [{ nodes: ids.map((id) => ({ id })) }], links: [] }));
  assert.throws(() => graph({ layers: [], links: [] }));
  for (const link of [
    { from: "save", to: "start" },
    { from: "start", to: "send" },
    { from: "start", to: "other" },
    { from: "start", to: "save", kind: "unknown" },
  ])
    assert.throws(() => graph({ ...tour, links: [link] }));
});

test("context is excluded in either direction and duplicate endpoints are ambiguous", () => {
  for (const [from, to] of [
    ["save", "send"],
    ["send", "save"],
  ]) {
    const data = { ...tour, links: [tour.links[0], { from, to, kind: "context" }] };
    assert.deepEqual(uncovered(data, []), [pair]);
    assert.throws(() => check(data, success, events), /no matching/);
    data.links.push({ from, to });
    assert.throws(() => graph(data), /duplicate/);
  }
});

test("markers must be unique, present and non-overlapping", () => {
  for (const text of ["request_id=t enter(); commit()", success + " commit()"])
    assert.throws(() => check(tour, text, events), /missing or ambiguous/);
  assert.throws(() => check(tour, success, ["start=enter()", "save=enter"]), /overlapping/);
  for (const invalid of ["start=commit()", "save= ", "other=commit()", "save"])
    assert.throws(() => check(tour, success, ["start=enter()", invalid]), /unique/);
  assert.throws(() => check(tour, success, ["start=enter()"]), /two distinct/);
});

test("aggregate paths without joining runs", () => {
  const data = branching();
  const first = check(data, success, events);
  const second = check(data, "request_id=b commit(); stop()", ["save=commit()", "skip=stop()"]);
  assert.deepEqual(uncovered(data, [first, first]), [["save", "skip"]]);
  assert.deepEqual(uncovered(data, [first, second]), []);
  assert.throws(() => uncovered(data, [["start", "skip"]]), /no matching/);
});

test("runtime coverage is required by default and static order earns no credit", (t) => {
  const { cli, html, write } = fixture(t);
  const log = write("run.log", success);
  const args = events.flatMap((event) => ["--event", event]);
  assert.match(cli(1), /0\/2/);
  assert.match(cli(1, "--source", log, ...args), /Static source order only:[\s\S]*0\/2/);
  assert.match(cli(2, "--trace", html, ...args), /independent/);
  assert.match(cli(0, "--trace", log, ...args), /2\/2/);
  cli(2, "--trace", log, "--source", log, ...args);
  cli(2, "--traces", log, ...args);
  cli(2, "--trace", log);
});

test("a valid context-only tour requires no evidence", (t) => {
  const { cli } = fixture(t, { ...tour, links: [{ ...tour.links[0], kind: "context" }] });
  assert.match(cli(0), /No execution links/);
});

const run = { file: "run.log", events };
const skip = { file: "skip.log", events: [...events.slice(1), "skip=stop()"] };
test("the CLI replays every branch relative to the manifest", (t) => {
  const { write, cli, manifest } = fixture(t, branching());
  const log = write(run.file, success);
  write(skip.file, "request_id=b enter(); commit(); stop()");
  assert.match(cli(1, "--traces", write("runs.json", [run, run])), /2\/3[\s\S]*save → skip/);
  assert.match(cli(0, "--traces", write("runs.json", [run, skip])), /3\/3/);
  for (const invalid of [
    { file: "tour.html" },
    { file: "runs.json" },
    { file: log },
    { file: "../outside.log" },
    { kind: "Source" },
    { events: ["save=enter()", "skip=absent"] },
    { events: [1] },
  ])
    assert.throws(() => manifest([run, { ...skip, ...invalid }]), /run 2/);
});

test(
  "reject symlink escapes and hard links to input files",
  { skip: process.platform === "win32" },
  (t) => {
    const { dir, html, manifest } = fixture(t);
    fs.symlinkSync(script, join(dir, "outside"));
    fs.linkSync(html, join(dir, "alias"));
    assert.throws(() => manifest([{ ...run, file: "outside" }]), /local log/);
    assert.throws(() => manifest([{ ...run, file: "alias" }]), /independent/);
  },
);

test("copies and reused invocation IDs cannot establish alternative outcomes", (t) => {
  const { write, manifest } = fixture(t, branching());
  write(run.file, "run_id=1 " + success);
  write("copy.log", success);
  for (const file of [run.file, "copy.log"])
    assert.throws(
      () => manifest([run, { file, events: [...events.slice(1), "skip=publish()"] }]),
      /conflicting paths/,
    );
  write(skip.file, "requestId=test enter(); commit(); stop()");
  assert.throws(() => manifest([run, skip]), /conflicting paths/);
  write(skip.file, "run_id=1 requestId=y enter(); commit(); stop()");
  assert.equal(manifest([run, skip]).length, 2);
});

test("reject duplicate JSON keys even with escapes and reject ambiguous HTML", (t) => {
  const { write, html, manifest } = fixture(t);
  assert.throws(() => manifest('[{"file":"a","f\\u0069le":"b"}]'), /duplicate JSON/);
  for (const text of [
    TAG + "{}",
    TAG + "{}" + "</script>" + TAG,
    TAG + '{"layers":[],"layers":[]}</script>',
  ]) {
    write("tour.html", text);
    assert.throws(() => readTour(html));
  }
});

test("metadata cannot stand in for a run in direct or manifest mode", (t) => {
  const { write, manifest, cli } = fixture(t);
  const args = events.flatMap((m) => ["--event", m]);
  for (const value of [
    [run],
    [{ order_check: { paths: [run] } }],
    tour,
    JSON.stringify(run) + "\n" + JSON.stringify(run),
  ]) {
    const log = write(run.file, value);
    assert.match(cli(2, "--trace", log, ...args), /metadata/);
    assert.throws(() => manifest([run]), /metadata/);
  }
  const rows = ["enter()", "commit()", "publish()"].map((event) => ({ request_id: "case", event }));
  for (const value of [rows, rows.map((row) => JSON.stringify(row)).join("\n")]) {
    write(run.file, value);
    assert.equal(manifest([run]).length, 1);
  }
});

test("untagged runs cannot earn credit", (t) => {
  const { write, manifest, cli } = fixture(t);
  for (const prefix of ["", "request_id=42\n", "invocation_id=unknown "]) {
    const log = write(run.file, prefix + "enter(); commit(); publish()");
    assert.throws(() => manifest([run]), /correlation ID/);
    assert.match(
      cli(2, "--trace", log, ...events.flatMap((m) => ["--event", m])),
      /correlation ID/,
    );
  }
});

test("word boundaries and structured event values are exact", () => {
  for (const outcome of [
    "uncommitted",
    "committed_later",
    "committed2",
    "écommitted",
    "committed中",
  ])
    assert.throws(
      () => check(tour, "run_id=42 received transaction " + outcome, markers),
      /missing/,
    );
  assert.throws(
    () =>
      check(
        tour,
        '[{"run_id":1,"event":"received"},{"run_id":1,"event":"not committed","expected":"committed"}]',
        markers,
      ),
    /missing/,
  );
});

test("all matches require consistent IDs and unambiguous fields", () => {
  for (const evidence of [
    "request_id=1 received\nrequest_id=2 committed",
    "requestId=1 received\ncommitted",
    "trace-id=a received\ntrace-id=b committed",
    "request_id=received committed",
    'request_id="123 received\nrequest_id="124 committed',
    'request_id="abc"x received\nrequest_id="abc"y committed',
    '{"request_id":"a","event":"received"}\n{"request_id":"b","event":"committed"}',
    '[{"invocationId":1,"event":"received"},{"invocationId":2,"event":"committed"}]',
    '[{"event":"received"},{"event":"committed"}]',
    '{"request_id":"received","message":"committed"}',
    '{"request_id":"a","requestId":"b","event":"received"}\n{"request_id":"b","event":"committed"}',
    '{"request_id":"x","request_id":"y","event":"received"}\n{"request_id":"y","event":"committed"}',
    '{"request_id":"x","received":false,"committed":false}',
    '{"request_id":"x","event":null,"message":"received committed"}',
    '{"request_id":9007199254740993,"message":"received committed"}',
    "request_id=x received=false committed=false",
    "request_id=x event=received\nrequest_id=x event=failed expected=committed",
    'message="request_id=x received"\nmessage="request_id=x committed"',
    "request_id= user=foo received\nrequest_id= user=foo committed",
    "request_id=x event=received event=committed",
    "received https://example.com/?request_id=x committed",
  ])
    assert.throws(() => check(tour, evidence, markers), undefined, evidence);
});

test("an empty ID cannot borrow the next assignment as its value", (t) => {
  const { cli, write, manifest } = fixture(t);
  const args = markers.flatMap((m) => ["--event", m]);
  for (const field of ["user=", "user=foo", "user =", "équipe=", "INFO", "[INFO]", "42"]) {
    const prefix = "request_id= " + field + " event=";
    const log = write(run.file, prefix + "received\n" + prefix + "committed");
    assert.match(cli(2, "--trace", log, ...args), /missing correlation ID/);
    assert.throws(() => manifest([{ file: run.file, events: markers }]), /missing correlation ID/);
  }
});

test("an empty ID cannot consume a colon-delimited field", (t) => {
  const { cli, write, manifest } = fixture(t);
  const args = markers.flatMap((m) => ["--event", m]);
  for (const prefix of [
    "request_id= event: ",
    "trace-id: msg : ",
    "run_id= user: ",
    "request_id= event:failed ",
  ]) {
    const log = write(run.file, prefix + "received\n" + prefix + "committed");
    assert.match(cli(2, "--trace", log, ...args), /missing correlation ID/);
    assert.throws(() => manifest([{ file: run.file, events: markers }]), /missing correlation ID/);
  }
});

test("padded IDs remain intact in direct and manifest mode", (t) => {
  const { cli, write, manifest } = fixture(t);
  const args = markers.flatMap((m) => ["--event", m]);
  const log = write(
    run.file,
    "request_id=YWJjZGU= event=received\nrequest_id=YWJjZGU= event=committed",
  );
  assert.match(cli(1, "--trace", log, ...args), /1\/2/);
  assert.deepEqual(manifest([{ file: run.file, events: markers }]), [pair]);
  write(run.file, "request_id=YWJjZGU= event=received\nrequest_id=YWJjZGU event=committed");
  assert.throws(() => manifest([{ file: run.file, events: markers }]), /conflicting/);
});

test("accept consistent plain text, JSONL, mixed records and logfmt", () => {
  for (const evidence of [
    "run_id=42 received\nrun_id=42 transaction committed.",
    "request_id=abc== event=received\nrequest_id=abc== event=committed",
    'request_id: "YWJjZGU=" event: received\nrequest_id: "YWJjZGU=" event: committed',
    "request_id=job:42 event: received\nrequest_id=job:42 event: committed",
    'request_id="123" received\nrequest_id="123" committed',
    '{"requestId":"x","message":"received"}\n{"requestId":"x","msg":"committed"}',
    '{"requestId":"x","event":"received"}\nrequest-id: x committed',
    'request_id=x event=received\nrequest_id=x event="committed"',
    'request_id=x message="received"\nrequest_id=x msg=committed',
  ])
    assert.deepEqual(check(tour, evidence, markers), pair);
});

test("explicit assignments and URL query strings remain matchable", () => {
  const url = "rendered https://example.com/b?q=.#ref";
  assert.deepEqual(
    check(tour, "request_id=x section=4\nrequest_id=x " + url, ["start=section=4", "save=" + url]),
    pair,
  );
});

test("numeric JSON IDs cannot round to a different invocation", () => {
  for (const id of ["1.0000000000000001", "1e0", "1.0", "1e-400"]) {
    const evidence =
      '{"request_id":' +
      id +
      ',"event":"received"}\n{"request_id":' +
      Number(id) +
      ',"event":"committed"}';
    assert.throws(() => check(tour, evidence, markers), /correlation ID/);
  }
  assert.deepEqual(
    check(tour, '{"request_id":42,"event":"received"}\nrequest_id=42 committed', markers),
    pair,
  );
});

test("quoted JSON strings cannot supply text log fields", () => {
  for (const evidence of [
    '"request_id=x received committed"',
    '["request_id=x received","request_id=x committed"]',
    'request_id=x received\n"request_id=x committed"',
    '{"request_id":"x","event":"received"}\n"request_id=x committed"',
  ])
    assert.throws(() => check(tour, evidence, markers), /JSON event object/);
});

test("repeated evidence options cannot silently discard a file", (t) => {
  const { cli, write } = fixture(t);
  const log = write(run.file, success);
  const args = events.flatMap((m) => ["--event", m]);
  for (const mode of ["--trace", "--source"])
    assert.match(cli(2, mode, "missing.log", mode, log, ...args), /only once/);
  assert.match(
    cli(2, "--traces", "missing.json", "--traces", write("runs.json", [run])),
    /only once/,
  );
});

test("numeric lines in text logs remain untagged probes", () => {
  const probes = ["start=received", "save=507"];
  assert.throws(() => check(tour, "request_id=x received\n507", probes), /missing correlation ID/);
  assert.deepEqual(check(tour, "request_id=x received\n529\nrequest_id=x 507", probes), pair);
});

for (const [name, line] of [
  ["negated outcome", "request_id=x transaction was not committed"],
  ["negation across metadata", "request_id=x NOT transaction=foo committed"],
  ["failed outcome", "request_id=x committed failed"],
  ["empty event", "request_id=x event= committed failed"],
  ["empty outcome", "request_id=x event=committed committed= false"],
  ["empty message", "request_id=x msg=\tcommitted failed"],
  ["unquoted message continuation", "request_id=x message=committed failed"],
  ["unquoted event continuation", "request_id=x event=committed is not true"],
  ["negated suffix", "request_id=x committed is not true"],
  ["failure after metadata", "request_id=x committed transaction=foo failed"],
  ["failure across multiple fields", "request_id=x committed is job=1 user=alice not true"],
  ["ambiguous unquoted message", "request_id=x message=not committed"],
  ["duplicate message aliases", 'request_id=x msg="not" message="committed"'],
  ["conflicting JSON messages", '{"request_id":"x","message":"committed","msg":"failed"}'],
  ["false colon value", "request_id=x committed: false"],
  ["false message assignment", 'request_id=x msg="committed=false"'],
  ["pipe metadata", "request_id=x failed|expected=committed"],
  ["colon metadata", "request_id=x event: failed, expected: committed"],
  ["prefixed JSON", 'INFO request_id=x {"event":"failed","expected":"committed"}'],
]) {
  test(name + " cannot verify success in direct or manifest mode", (t) => {
    const { cli, write, manifest } = fixture(t);
    const log = write(run.file, "request_id=x received\n" + line);
    const args = markers.flatMap((m) => ["--event", m]);
    cli(2, "--trace", log, ...args);
    assert.throws(() => manifest([{ file: run.file, events: markers }]));
  });
}

test("free text and message fields cannot hide a negated or metadata-only match", () => {
  for (const message of [
    "NOT yet committed",
    "never committed",
    "wasn't committed",
    "not successfully committed",
    "committed false",
    "committed is false",
    "committed is not true",
    "committed wasn't successful",
    "committed : false",
    "committed=0",
    '"committed": false',
    "failed|expected=committed",
    "event: failed, expected: committed",
    'INFO {"event":"failed","expected":"committed"}',
  ]) {
    for (const line of [
      "request_id=x " + message,
      JSON.stringify({ request_id: "x", message }),
      "request_id=x msg=" + JSON.stringify(message),
    ])
      assert.throws(() => check(tour, "request_id=x received\n" + line, markers), undefined, line);
  }
});

test("explicit failure markers and positive events remain verifiable", () => {
  for (const outcome of ["committed: false", "committed=false"]) {
    assert.deepEqual(
      check(tour, "request_id=x received\nrequest_id=x " + outcome, [
        "start=received",
        "save=" + outcome,
      ]),
      pair,
    );
  }
  for (const line of [
    "request_id=x|event: committed|expected=failed",
    "INFO: request_id=x event: committed",
    "request_id=x transaction=failed committed",
    "request_id=x committed transaction=failed",
    "request_id=x committed job=1; cleanup failed",
    "request_id=x event=committed msg=failed",
    "request_id=x event:committed, expected: failed",
    "request_id=x transaction committed.",
    'request_id=x message="transaction committed"',
  ])
    assert.deepEqual(check(tour, "request_id=x received\n" + line, markers), pair);
  for (const line of ["transaction was not committed", 'event="not committed"'])
    assert.deepEqual(
      check(tour, "request_id=x received\nrequest_id=x " + line, [
        "start=received",
        "save=not committed",
      ]),
      pair,
    );
});

test("quoted text values decode escapes like JSON", () => {
  const log = String.raw`request_id="\u0078" event="received \"cart\""
request_id=x event='saved O\'Reilly\\cart'`;
  assert.deepEqual(check(tour, log, ['start=received "cart"', "save=saved O'Reilly\\cart"]), pair);
  assert.throws(
    () => check(tour, 'request_id=x event="received\\q"\nrequest_id=x committed', markers),
    /escape/,
  );
});

test("negative outcome fields contradict a matched event in text and JSON", (t) => {
  const { write, manifest, cli } = fixture(t);
  for (const line of [
    "request_id=x event=committed committed=false",
    'request_id=x success="NO" event=committed',
    '{"request_id":"x","event":"committed","committed":false}',
    '{"request_id":"x","event":"committed","ok":0}',
    "request_id=x persisted: denied event=committed",
  ]) {
    const log = write(run.file, "request_id=x received\n" + line);
    assert.match(
      cli(2, "--trace", log, ...markers.flatMap((m) => ["--event", m])),
      /negative outcome/,
    );
    assert.throws(() => manifest([{ file: run.file, events: markers }]), /negative outcome/);
  }
  assert.deepEqual(
    check(
      tour,
      "request_id=x received\nrequest_id=x event=committed level=info cached=false ok=true",
      markers,
    ),
    pair,
  );
});

test("exact assignment markers cannot bypass conflicting outcome flags", (t) => {
  const { write, manifest, cli } = fixture(t);
  for (const [row, marker] of [
    ["committed=true committed=false", "committed=true"],
    ["committed=false COMMITTED=true", "committed=false"],
    ["committed=true success=false", "committed=true"],
    ["success=false section=4", "section=4"],
    ["event=committed ok=0.0", "committed"],
    ["event=committed success=null", "committed"],
  ]) {
    const log = write(run.file, "request_id=x received\nrequest_id=x " + row);
    const events = ["start=received", "save=" + marker];
    cli(2, "--trace", log, ...events.flatMap((m) => ["--event", m]));
    assert.throws(() => manifest([{ file: run.file, events }]), /outcome/);
  }
});

test("explicit failure events agree with false flags in both record formats", () => {
  for (const line of [
    "request_id=x event=failed success=false",
    '{"request_id":"x","event":"failed","success":false}',
  ])
    assert.deepEqual(
      check(tour, "request_id=x received\n" + line, ["start=received", "save=failed"]),
      pair,
    );
  for (const line of [
    "request_id=x event=failed success=true",
    '{"request_id":"x","event":"failed","success":true}',
    '{"request_id":"x","event":"failed","success":false,"ok":true}',
  ])
    assert.throws(
      () => check(tour, "request_id=x received\n" + line, ["start=received", "save=failed"]),
      /outcome/,
    );
});

test("closing quotes cannot hide negative outcomes in messages", (t) => {
  const { write, manifest, cli } = fixture(t);
  const args = markers.flatMap((m) => ["--event", m]);
  for (const suffix of ["false", "denied", "rejected", "was false"]) {
    const message = '"committed" ' + suffix;
    const log = write(
      run.file,
      '{"request_id":"x","event":"received"}\n' + JSON.stringify({ request_id: "x", message }),
    );
    assert.match(cli(2, "--trace", log, ...args), /ambiguous outcome/);
    assert.throws(() => manifest([{ file: run.file, events: markers }]), /ambiguous outcome/);
    for (const line of ["'committed' " + suffix, "msg=" + JSON.stringify(message)])
      assert.throws(
        () => check(tour, "request_id=x received\nrequest_id=x " + line, markers),
        /ambiguous outcome/,
      );
  }
  assert.deepEqual(
    check(tour, 'request_id=x received\nrequest_id=x "committed". cleanup failed', markers),
    pair,
  );
});

test("quoted correlation IDs are opaque even when they resemble fields", () => {
  for (const id of ["event:42", "user=foo", "ok:42", "team:"]) {
    const first = 'request_id="' + id + '" event=received\n';
    assert.deepEqual(
      check(tour, first + "request_id: '" + id + "' event=committed", markers),
      pair,
    );
    assert.throws(
      () => check(tour, first + "request_id=other event=committed", markers),
      /conflicting/,
    );
  }
  for (const id of ["", " ", "unknown", "null"])
    assert.throws(
      () => check(tour, 'request_id="' + id + '" received committed', markers),
      /correlation ID/,
    );
});

test("missing correlation diagnostics name the probe and all absent fields", () => {
  const evidence = "request_id=x received\nrequestId=x trace-id=t runId=r committed";
  assert.throws(
    () => check(tour, evidence, markers),
    /start: missing correlation ID fields: run_id, trace_id/,
  );
  assert.deepEqual(check(tour, "run_id=r traceId=t " + evidence, markers), pair);
});

test("postfix qualifiers are bounded by their own clause", () => {
  const prefix = "invocation_id=r1 received\ninvocation_id=r1 order committed";
  const m = ["start=received", "save=order committed"];
  for (const suffix of [
    " (not confirmed)",
    " (unconfirmed). cleanup complete",
    " (not confirmed) job=2; done",
  ])
    assert.throws(() => check(tour, prefix + suffix, m), /ambiguous/);
  assert.deepEqual(check(tour, prefix + ". cleanup not requested", m), pair);
});

test("non-string debug messages do not invalidate JSON or JSONL traces", (t) => {
  const { write, manifest, cli } = fixture(t);
  const args = events.flatMap((m) => ["--event", m]);
  const rows = ["enter()", "commit()", "publish()"].map((event) => ({ request_id: "42", event }));
  for (const field of ["message", "msg"]) {
    const debug = [{ step: 1, event: "commit()" }, ["publish()"], null, 42, false].map((value) => ({
      request_id: "42",
      [field]: value,
    }));
    const records = [rows[0], ...debug, ...rows.slice(1)];
    for (const data of [records, records.map((row) => JSON.stringify(row)).join("\n")]) {
      const log = write(run.file, data);
      assert.match(cli(0, "--trace", log, ...args), /2\/2/);
      assert.deepEqual(manifest([run]), [["start", "save", "send"]]);
    }
  }
});

test("ignored messages cannot supply markers, hide conflicting IDs or override events", () => {
  const first = { request_id: "x", event: "received" };
  const last = { request_id: "x", event: "committed" };
  const verify = (...rows) => check(tour, JSON.stringify([first, ...rows]), markers);
  for (const message of [{ event: "committed" }, ["committed"], null, 42, false])
    assert.throws(() => verify({ request_id: "x", message }), /missing or ambiguous/);
  assert.throws(() => verify({ request_id: "other", msg: {} }, last), /conflicting/);
  assert.throws(
    () => verify({ run_id: "different", message: null }, last),
    /unrelated correlation/,
  );
  assert.throws(
    () => verify({ request_id: "x", event: null, message: "committed" }),
    /string event/,
  );
  assert.deepEqual(verify({ request_id: "x", message: {}, msg: "committed" }), pair);
  assert.deepEqual(verify({ request_id: "x", message: "committed", msg: null }), pair);
});

test("debug fields do not become required, but conflicts still invalidate the run", () => {
  const rows = [
    { invocation_id: "x", event: "received" },
    { invocation_id: "x", trace_id: "t", event: "debug" },
    { invocation_id: "x", event: "committed" },
  ];
  const verify = () => check(tour, rows.map((row) => JSON.stringify(row)).join("\n"), markers);
  assert.deepEqual(verify(), pair);
  delete rows[1].invocation_id;
  assert.throws(verify, /unrelated correlation/);
  rows[1].invocation_id = "x";
  rows[2].trace_id = "t";
  assert.throws(verify, /start: missing correlation ID fields: trace_id/);
  rows[0].trace_id = "t";
  rows[1].invocation_id = "other";
  assert.throws(verify, /conflicting/);
});

test("the documented installed checker runs from the subject project", (t) => {
  const { dir, write } = fixture(t);
  const skill = join(dir, "installed skills", "walkthrough");
  fs.cpSync(join(__dirname, "../skills/walkthrough"), skill, { recursive: true });
  const instructions = fs.readFileSync(join(skill, "SKILL.md"), "utf8");
  assert.ok(
    instructions.includes('node "<skill-dir>/scripts/check_flow.cjs" tour.html --traces runs.json'),
  );
  write(run.file, success);
  write("runs.json", [run]);
  const result = spawnSync(
    process.execPath,
    [join(skill, "scripts/check_flow.cjs"), "tour.html", "--traces", "runs.json"],
    { cwd: dir, encoding: "utf8" },
  );
  assert.equal(result.status, 0, result.stderr);
});

function sourceFixture(t) {
  const { dir, write } = fixture(t);
  const git = (...args) =>
    require("node:child_process")
      .execFileSync(
        "git",
        [
          "-c",
          "user.name=Fixture",
          "-c",
          "user.email=test@example.invalid",
          "-c",
          "commit.gpgsign=false",
          ...args,
        ],
        { cwd: dir, encoding: "utf8" },
      )
      .trim();
  git("init", "-q");
  const commit = (value) => {
    write("test file.js", value);
    git("add", "test file.js");
    git("commit", "-qm", "fixture");
    return git("rev-parse", "HEAD");
  };
  const base = commit("old\nsecond\nthird\n");
  const head = commit("new\nsecond\nthird\n");
  write("test file.js", "uncommitted\n");
  const data = structuredClone(tour);
  data.links[1].kind = "context";
  const items = [...data.layers.flatMap((layer) => layer.nodes), ...data.links];
  for (const item of items)
    Object.assign(item, { source: "test file.js · L1–2", code: "new\nsecond" });
  return { dir, write, head, base, items, data };
}

test("installed source checker reports all stale nodes and links against committed files", (t) => {
  const { dir, write, head, items, data } = sourceFixture(t);
  const skill = join(dir, "installed skill");
  fs.cpSync(join(__dirname, "../skills/walkthrough"), skill, { recursive: true });
  const run = (...args) => {
    const html = write("tour.html", TAG + JSON.stringify(data) + "</script>");
    return spawnSync(process.execPath, [join(skill, "scripts/check_sources.cjs"), html, ...args], {
      cwd: dir,
      encoding: "utf8",
    });
  };
  const valid = run("--head", head);
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /5\/5/);
  items[0].source = "test file.js · L1–4";
  items[1].code = "uncommitted";
  items[3].source = "test file.js · L2–3";
  items[4].source = "missing.js · L1";
  const result = run("--head", head);
  assert.equal(result.status, 2);
  for (const label of ["start (", "save (", "start → save (", "save → send ("])
    assert.ok(result.stderr.includes(label), result.stderr);
  assert.equal(run("--head", head, "--head", head).status, 2);
});

test("source ranges require ordered whole lines and one excerpt per range", (t) => {
  const { checkSources } = require("../skills/walkthrough/scripts/check_sources.cjs");
  const { dir, head, items, data } = sourceFixture(t);
  const verify = () => checkSources(data, dir, head);
  const change = (range, code) =>
    Object.assign(items[0], { source: head.slice(0, 7) + " · test file.js · " + range, code });
  change("L3, L1-L2", "third\n…\n  new\r\nsecond");
  assert.equal(verify(), 5);
  for (const [range, code] of [
    ["L0", "new"],
    ["L3–1", "new"],
    ["L4", "third"],
    ["L1-L3", "new\nthird"],
    ["L1-2", "second\nnew"],
    ["L1", "ne"],
    ["L1", "new\nnew"],
    ["L1", "…"],
    ["L1", null],
    ["L1, L3", "new"],
  ]) {
    change(range, code);
    assert.throws(verify);
  }
  for (const source of [
    null,
    "../test file.js · L1",
    "/test file.js · L1",
    "test file.js",
    "deadbeef · test file.js · L1",
  ]) {
    Object.assign(items[0], { source, code: "new" });
    assert.throws(verify);
  }
  assert.throws(() => checkSources(data, dir, "HEAD"), /full Git/);
});

test("PR locators require explicit sides and match only their pinned revision", (t) => {
  const { checkSources } = require("../skills/walkthrough/scripts/check_sources.cjs");
  const { dir, base, head, items, data } = sourceFixture(t);
  const verify = () => checkSources(data, dir, head, base);
  assert.throws(verify, /Base or Head/);
  for (const item of items) item.source = "Head · " + item.source;
  items[0].source = "BASE " + base.slice(0, 8) + " · test file.js · L1";
  items[0].code = "old";
  assert.equal(verify(), 5);
  items[0].source = "Head · test file.js · L1";
  assert.throws(verify, /excerpt mismatch/);
  items[0].source = "Base " + head + " · test file.js · L1";
  assert.throws(verify, /revision mismatch/);
});
