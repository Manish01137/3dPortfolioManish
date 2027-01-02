// node studio/reel.js <first frame> <last frame> <out dir> [step]   30 fps, 1920×1080 stills
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const R = path.join(__dirname, ".."), [, , from, to, dir, st] = process.argv, step = +(st || 1);
const srv = http.createServer((q, r) => { const u = q.url; const f = u === "/" ? __dirname + "/reel.html" : u === "/reel.js" ? "/tmp/night-reel.js" : u.startsWith("/fonts") ? R + "/app" + u : R + "/public" + u; try { if (u === "/") r.setHeader("content-type", "text/html"); r.end(fs.readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0, async () => {
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on("pageerror", (e) => console.log("ERR", e.message)); p.on("console", (m) => m.type() === "error" && console.log(m.text().slice(0, 400)));
  await p.goto(`http://localhost:${srv.address().port}/`);
  await p.evaluate(async () => { await document.fonts.load("400 20px H"); await boot(gl); });
  const t0 = Date.now(); let n = 0;
  for (let i = +from; i < +to; i += step) { await p.evaluate((t) => frame(t), i / 30); await p.screenshot({ path: `${dir}/${String(i).padStart(4, "0")}.jpg`, type: "jpeg", quality: 94 }); n++; }
  console.log(n, "frames", ((Date.now() - t0) / n) | 0, "ms each"); await b.close(); srv.close();
});
