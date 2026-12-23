import assert from "node:assert/strict";
import { readFile, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { chromium, firefox, webkit } from "playwright";
const root = dirname(fileURLToPath(import.meta.url));
await build({
  entryPoints: [join(root, "history.tsx")],
  bundle: true,
  platform: "browser",
  format: "esm",
  outfile: join(root, "history.js"),
  define: { "process.env.NODE_ENV": JSON.stringify("production") },
});
const bundle = await readFile(join(root, "history.js"));
const server = createServer((req, res) => {
  if (req.url.startsWith("/history.js")) {
    res.setHeader("content-type", "text/javascript");
    res.end(bundle);
    return;
  }
  res.setHeader("content-type", "text/html");
  res.end(
    '<!doctype html><meta charset="utf-8"><div id="root"></div><script type="module" src="/history.js"></script>',
  );
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const port = server.address().port;
const read = () => {
  const t = document.querySelector("#target"),
    list = document.querySelector("#list"),
    v = document.querySelector("#viewport");
  if (!t || !list) return null;
  const a = t.getBoundingClientRect(),
    b = list.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(t);
  return {
    width: a.width,
    height: a.height,
    lines: range.getClientRects().length,
    left: a.left - b.left,
    trail: b.right - a.right,
    listWidth: b.width,
    scrollWidth: v.scrollWidth,
    tail: !!document.querySelector("#tail"),
  };
};
async function stable(page) {
  let prev = "",
    repeat = 0,
    samples = [];
  for (let i = 0; i < 35; i++) {
    await page.waitForTimeout(100);
    const next = await page.evaluate(read);
    samples.push(next);
    const key = JSON.stringify(next);
    if (key === prev) repeat++;
    else repeat = 0;
    prev = key;
    if (next && repeat >= 4)
      return { value: next, samples: samples.length, stable: true };
  }
  return { value: samples.at(-1), samples: samples.length, stable: false };
}
const result = [];
try {
  await Promise.all(
    Object.entries({ chromium, firefox, webkit }).map(
      async ([engine, launcher]) => {
        const browser = await launcher.launch({ headless: true });
        try {
          for (const mode of ["today", "A", "max-content"])
            for (const estimate of [48, 80, 160])
              for (const path of ["direct", "tail"]) {
                const page = await browser.newPage({
                  viewport: { width: 1000, height: 400 },
                });
                const errors = [];
                page.on("pageerror", (e) => errors.push(e.message));
                await page.goto(
                  "http://127.0.0.1:" +
                    port +
                    "/?" +
                    new URLSearchParams({ mode, estimate, path }),
                );
                await page.locator("#target").waitFor({ timeout: 10000 });
                const before = await stable(page);
                let after = before;
                if (path === "tail") {
                  await page.locator("#remove").click();
                  await page.locator("#tail").waitFor({ state: "detached" });
                  after = await stable(page);
                }
                const row = {
                  engine,
                  version: browser.version(),
                  mode,
                  estimate,
                  path,
                  before,
                  after,
                  errors,
                };
                result.push(row);
                console.log(
                  JSON.stringify({
                    engine,
                    mode,
                    estimate,
                    path,
                    before: before.value,
                    after: after.value,
                    stable: after.stable,
                    errors,
                  }),
                );
                await page.close();
              }
        } finally {
          await browser.close();
        }
      },
    ),
  );
} finally {
  await new Promise((r) => server.close(r));
  await writeFile(
    join(root, "history-results.json"),
    JSON.stringify(result, null, 2),
  );
}

assert.equal(result.length, 54);
for (const row of result) {
  assert.ok(
    row.after.stable,
    `unstable ${row.engine} ${row.mode} ${row.estimate} ${row.path}`,
  );
  assert.equal(row.after.value.tail, false);
  assert.ok(Math.abs(row.after.value.trail - 16) < 1);
  const unexpected = row.errors.filter(
    (e) =>
      !e.includes(
        "ResizeObserver loop completed with undelivered notifications",
      ),
  );
  assert.deepEqual(unexpected, []);
}
for (const engine of ["chromium", "firefox", "webkit"])
  for (const estimate of [48, 80, 160])
    for (const mode of ["today", "A", "max-content"]) {
      const direct = result.find(
        (r) =>
          r.engine === engine &&
          r.estimate === estimate &&
          r.mode === mode &&
          r.path === "direct",
      ).after.value;
      const tail = result.find(
        (r) =>
          r.engine === engine &&
          r.estimate === estimate &&
          r.mode === mode &&
          r.path === "tail",
      ).after.value;
      if (mode === "A") {
        assert.ok(
          tail.width - direct.width > 350,
          `${engine}, ${estimate}: expected history-dependent width`,
        );
        assert.ok(direct.lines >= 4 && tail.lines === 1);
      } else {
        assert.ok(Math.abs(tail.width - direct.width) < 1);
        assert.equal(direct.lines, 1);
        assert.equal(tail.lines, 1);
      }
    }
console.log("54 browser scenarios matched the expected layout outcomes.");
