const fs = require("fs");
const p = process.argv[2] || "dom-11x9-offline/dom-11x9-3d.html";
const s = fs.readFileSync(p, "utf8");
const re = /<script([^>]*)>([\s\S]*?)<\/script>/g;
let m, n = 0, bad = 0;
while ((m = re.exec(s))) {
  const attrs = m[1] || "";
  const body = m[2];
  if (!body.trim()) continue;
  if (/type\s*=\s*["']module/.test(attrs)) { console.log("skip module #" + (n + 1)); continue; }
  n++;
  try { new Function(body); } catch (e) { bad++; console.log("ERR #" + n + " " + e.message); }
}
console.log("scripts", n, "errors", bad);
