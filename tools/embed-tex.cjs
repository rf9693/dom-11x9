// Вшивает фототекстуру плитки в dom-11x9-3d.html как data URL, чтобы 3D работал без сети и без file://-ограничений.
const fs = require("fs");
const src = process.argv[2];
const page = process.argv[3];
const b64 = fs.readFileSync(src).toString("base64");
const url = "data:image/jpeg;base64," + b64;
let html = fs.readFileSync(page, "utf8");
if (!html.includes("__REAL_MARBLE__")) {
  console.log("placeholder not found");
  process.exit(1);
}
html = html.replace("__REAL_MARBLE__", url);
fs.writeFileSync(page, html);
console.log("ok, data url length", url.length);
