import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const { NextRequest, NextResponse } = require("next/server");

function load(relativePath, mocks = {}) {
  const source = readFileSync(new URL("../" + relativePath, import.meta.url), "utf8");
  const code = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const context = vm.createContext({ exports: {}, require: name => name in mocks ? mocks[name] : require(name),
    process, fetch: (...args) => globalThis.fetch(...args), URL, Headers, Blob, Uint8Array, console: { error() {} } });
  vm.runInContext(code, context, { filename: relativePath });
  return context.exports;
}

const shared = load("lib/doodle-votes.ts");
const id = "00000000-0000-4000-8000-000000000001";

function routeWith(db) {
  const invalidations = [];
  const route = load("app/api/doodles/votes/route.ts", {
    "next/server": { NextRequest, NextResponse },
    "next/cache": { revalidatePath: path => invalidations.push(path) },
    "@/lib/db": db,
    "@/lib/doodle-votes": shared,
  });
  return { ...route, invalidations };
}

function post(body, headers = {}) {
  return new NextRequest("https://portfolio.example/api/doodles/votes", {
    method: "POST", headers: { origin: "https://portfolio.example", "content-type": "application/json", cookie: "doodle_voter=" + "a".repeat(64), ...headers },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

test("ranking uses likes, then oldest creation date and ID; does not mutate inputs", () => {
  const entries = [
    { id: "c", likes: 8, dislikes: 0, createdAt: "2026-12-02T00:00:00Z" },
    { id: "b", likes: 8, dislikes: 50, createdAt: "2026-12-01T00:00:00Z" },
    { id: "a", likes: 8, dislikes: 0, createdAt: "2026-12-01T00:00:00Z" },
    { id: "d", likes: 9, dislikes: 99, createdAt: "2026-12-03T00:00:00Z" },
  ];
  assert.equal(shared.rankDoodles(entries).map(entry => entry.id).join(","), "d,a,b,c");
  assert.equal(entries.map(entry => entry.id).join(","), "c,b,a,d");
});

test("GET creates an HttpOnly voter cookie and never caches private choices", async () => {
  let voterHash;
  const route = routeWith({ getDoodleVotes: async (ids, hash) => {
    assert.equal(ids.join(","), id);
    voterHash = hash;
    return { totals: [{ id, likes: 3, dislikes: 1 }], votes: { [id]: "like" } };
  } });
  const request = new NextRequest("https://portfolio.example/api/doodles/votes?ids=" + id + "," + id);
  const response = await route.GET(request);
  assert.equal(response.status, 200);
  assert.match(response.headers.get("cache-control"), /private, no-store/);
  assert.equal(response.headers.get("vary"), "Cookie");
  const cookie = response.headers.get("set-cookie");
  assert.match(cookie, /HttpOnly/);
  assert.match(cookie, /SameSite=lax/i);
  const voter = cookie.match(/doodle_voter=([0-9a-f]{64})/)[1];
  assert.match(voterHash, /^[0-9a-f]{64}$/);
  assert.notEqual(voterHash, voter);
  assert.equal((await response.json()).votes[id], "like");
});

test("GET rejects invalid IDs and excessive batches before querying", async () => {
  const route = routeWith({ getDoodleVotes: () => { throw Error("must not run"); } });
  for (const ids of ["", "bad-id", Array.from({ length: 101 }, (_, i) => "00000000-0000-4000-8000-" + String(i).padStart(12, "0")).join(",")]) {
    assert.equal((await route.GET(new NextRequest("https://portfolio.example/api/doodles/votes?ids=" + ids))).status, 400);
  }
});

test("POST rejects cross-origin, unidentified, invalid and oversized votes", async () => {
  const route = routeWith({ castDoodleVote: () => { throw Error("must not run"); } });
  assert.equal((await route.POST(post({ id, kind: "like" }, { origin: "https://other.example" }))).status, 403);
  assert.equal((await route.POST(post({ id, kind: "like" }, { cookie: "" }))).status, 409);
  assert.equal((await route.POST(post({ id, kind: "like" }, { "content-type": "text/plain" }))).status, 415);
  for (const body of ["{", "null", "[]", { id: "invalid", kind: "like" }, { id, kind: "undo" }]) {
    assert.equal((await route.POST(post(body))).status, 400);
  }
  assert.equal((await route.POST(post(" ".repeat(1025)))).status, 413);
});

test("POST returns the original permanent vote on an opposite-choice retry and invalidates both pages", async () => {
  const route = routeWith({ castDoodleVote: async (entryId, hash, kind) => {
    assert.equal(entryId, id);
    assert.match(hash, /^[0-9a-f]{64}$/);
    assert.equal(kind, "dislike");
    return { id, likes: 4, dislikes: 0, vote: "like" };
  } });
  const response = await route.POST(post({ id, kind: "dislike" }));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id, likes: 4, dislikes: 0, vote: "like" });
  assert.equal(route.invalidations.join(","), "/,/make-doodle");
});

test("pending/missing doodles cannot be voted on; failures do not claim success", async () => {
  const missing = routeWith({ castDoodleVote: async () => undefined });
  assert.equal((await missing.POST(post({ id, kind: "like" }))).status, 404);
  assert.equal(missing.invalidations.length, 0);
  const broken = routeWith({ castDoodleVote: async () => { throw Error("private upstream diagnostics"); } });
  const response = await broken.POST(post({ id, kind: "like" }));
  assert.equal(response.status, 503);
  assert.doesNotMatch(JSON.stringify(await response.json()), /private upstream diagnostics/);
});

test("database listing sorts before limiting and votes use one atomic RPC", async () => {
  const beforeFetch = globalThis.fetch;
  const beforeUrl = process.env.SUPABASE_URL;
  const beforeKey = process.env.SUPABASE_SECRET_KEY;
  process.env.SUPABASE_URL = "https://portfolio-test.supabase.co";
  process.env.SUPABASE_SECRET_KEY = "fixture-only";
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push({ url: new URL(url), init });
    return Response.json(url.includes("/rpc/") ? [{ id, likes: 1, dislikes: 0, vote: "like" }] : []);
  };
  try {
    const db = load("lib/db.ts", { "server-only": {}, "@/lib/doodle-votes": shared });
    await db.listPublishedDoodles(16);
    assert.equal(calls[0].url.searchParams.get("order"), "likes.desc,created_at.asc,id.asc");
    assert.equal(calls[0].url.searchParams.get("status"), "eq.published");
    assert.equal(calls[0].url.searchParams.get("limit"), "16");
    await assert.rejects(db.listPublishedDoodles(101));
    const result = await db.castDoodleVote(id, "b".repeat(64), "like");
    assert.equal(result.vote, "like");
    assert.match(calls[1].url.pathname, /\/rpc\/cast_doodle_vote$/);
    assert.deepEqual(JSON.parse(calls[1].init.body), { p_doodle_id: id, p_voter_hash: "b".repeat(64), p_kind: "like" });
  } finally {
    globalThis.fetch = beforeFetch;
    if (beforeUrl === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = beforeUrl;
    if (beforeKey === undefined) delete process.env.SUPABASE_SECRET_KEY; else process.env.SUPABASE_SECRET_KEY = beforeKey;
  }
});

test("only the top three receive medals and a saved vote disables both controls", () => {
  const React = require("react");
  const { renderToStaticMarkup } = require("react-dom/server");
  const ui = load("components/doodle/doodle-voting.tsx", { "@/lib/utils": { cn: (...values) => values.filter(Boolean).join(" ") } });
  for (const [rank, metal] of [[1, "Gold"], [2, "Silver"], [3, "Bronze"]]) {
    const html = renderToStaticMarkup(React.createElement(ui.DoodleMedal, { rank }));
    assert.match(html, new RegExp(metal.toLowerCase() + " medal"));
  }
  assert.equal(renderToStaticMarkup(React.createElement(ui.DoodleMedal, { rank: 4 })), "");
  const markup = renderToStaticMarkup(React.createElement(ui.DoodleVoting, {
    entry: { id, likes: 12, dislikes: 3 }, name: "Visitor", ready: true, vote: "like", onVote() {},
  }));
  assert.equal((markup.match(/disabled=""/g) ?? []).length, 2);
  assert.equal((markup.match(/aria-pressed="true"/g) ?? []).length, 1);
  assert.match(markup, /Your vote cannot be changed/);
  assert.match(markup, /12 likes/);
});
