// node studio/photos.js [slug,slug]  → writes public/projects/<slug>/scene.webp and tall.webp (needs playwright + sharp)
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");
const R = path.join(__dirname, ".."), sharp = require(path.join(R, "node_modules/sharp")), only = process.argv[2]?.split(",");
const js = "/tmp/night-photos.js";
if (!process.env.NOBUILD) execFileSync("npx", ["esbuild", "studio/photos.ts", "--bundle", "--outfile=" + js, "--alias:@=" + R, "--log-level=warning"], { cwd: R, stdio: "inherit" });
const srv = http.createServer((q, r) => { try { r.end(q.url === "/" ? "<!doctype html><canvas></canvas><script src=/p.js></script>" : fs.readFileSync(q.url === "/p.js" ? js : R + "/public" + q.url)); } catch { r.statusCode = 404; r.end(); } }).listen(0, async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const u = `http://localhost:${srv.address().port}/`, p0 = await b.newPage(); await p0.goto(u); const all = await p0.evaluate(() => SLUGS);
  const jobs = all.filter((s) => !only || only.includes(s)).flatMap((s) => [[s, false, 1600, 1000, "scene"], [s, true, 960, 1280, "tall"]]);
  await Promise.all([0, 1, 2].map(async () => { while (jobs.length) { const [s, tall, W, H, n] = jobs.shift(); const p = await b.newPage({ deviceScaleFactor: 2 }); p.on("pageerror", (e) => console.log("ERR", s, e.message)); await p.goto(u); const d = await p.evaluate(([s, t, w, h]) => shoot(s, t, w, h), [s, tall, W, H]); await sharp(Buffer.from(d.split(",")[1], "base64")).resize(W, H).webp({ quality: 84 }).toFile(`${R}/public/projects/${s}/${n}.webp`); await p.close(); } }));
  await b.close(); srv.close();
});
