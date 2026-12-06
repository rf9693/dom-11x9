#!/usr/bin/env node
/* Граф проекта: файлы, каталоги, ссылки между ними + подграфы дома (помещения и проёмы).
   node tools/graph.cjs            — пересобрать PROJECT-GRAPH.md и PROJECT-GRAPH.json
   node tools/graph.cjs find <q>   — найти узлы по пути/назначению
   node tools/graph.cjs show <p>   — узел + входящие/исходящие связи
   Без зависимостей, работает офлайн, читает только текст; бинарники и vendor пропускает. */
"use strict";
const fs = require("fs"), path = require("path"), crypto = require("crypto");

const ROOT = path.resolve(__dirname, "..");
const OUT_MD = path.join(ROOT, "PROJECT-GRAPH.md");
const OUT_JSON = path.join(ROOT, "PROJECT-GRAPH.json");

/* ---------- что не индексируем ---------- */
const SKIP_DIRS = new Set([".git", "node_modules", ".freebuff", ".kilo", ".vscode", ".claude",
  "llama.cpp", "llama-bin", ".venv", "venv", "env", "__pycache__", "site-packages", "dist-info",
  ".idea", ".cache", "tmp", "temp", "build"]);
const TEXT_EXT = new Set([".js", ".cjs", ".mjs", ".html", ".htm", ".css", ".md", ".json", ".txt",
  ".py", ".c", ".h", ".ps1", ".bat", ".vbs", ".yml", ".yaml", ".toml", ".ini", ".cfg", ".sh", ".sql"]);
const MEDIA_EXT = new Set([".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg", ".mp4", ".wav", ".mp3",
  ".pdf", ".zip", ".gguf", ".glb", ".gltf", ".exe", ".dll", ".so", ".pyd", ".pyc", ".elf", ".hex", ".bin"]);

function walk(dir, acc) {
  let ents;
  try { ents = fs.readdirSync(dir, { withFileTypes: true }); } catch { return acc; }
  for (const e of ents) {
    const abs = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (SKIP_DIRS.has(e.name)) { acc.skipped.push(rel(abs) + "/"); continue; }
      walk(abs, acc);
    } else {
      acc.files.push(abs);
    }
  }
  return acc;
}
const rel = p => path.relative(ROOT, p).split(path.sep).join("/");
const kb = n => Math.max(1, Math.round(n / 1024));

/* ---------- назначение файла (один короткий смысл) ---------- */
function decode(s) {
  return s.replace(/&nbsp;/g, " ").replace(/&laquo;/g, "«").replace(/&raquo;/g, "»")
    .replace(/&mdash;/g, "—").replace(/&ndash;/g, "–").replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}
const clean = s => decode(String(s).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim());
function cut(s, n = 150) { s = clean(s); return s.length > n ? s.slice(0, n - 1) + "…" : s; }

function purpose(file, text, ext) {
  if (ext === ".html" || ext === ".htm") {
    const t = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(text);
    if (t && clean(t[1])) return cut(t[1]);
    const h = /<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(text);
    if (h && clean(h[1])) return cut(h[1]);
    return "";
  }
  if (ext === ".md") {
    const h = /^#{1,3}\s+(.+)$/m.exec(text);
    if (h) return cut(h[1]);
    const p = text.split(/\r?\n/).find(l => l.trim());
    return p ? cut(p) : "";
  }
  if (ext === ".json") {
    try {
      const o = JSON.parse(text);
      if (o && typeof o === "object" && !Array.isArray(o)) {
        const keys = Object.keys(o).slice(0, 8).join(", ");
        if (o.description) return cut("JSON: " + o.description);
        if (o.name) return cut("JSON: " + o.name + (o.version ? " " + o.version : ""));
        return cut("JSON: " + keys);
      }
    } catch {}
    return "JSON";
  }
  if (ext === ".py") {
    const d = /^(?:#![^\n]*\n)?\s*("""|''')([\s\S]*?)\1/.exec(text);
    if (d) return cut(d[2]);
    const c = /^#[^\n]*\n(\s*#[^\n]*\n)*/.exec(text);
    return c ? cut(c[0].replace(/#/g, " ")) : "";
  }
  if (ext === ".c" || ext === ".h" || ext === ".css" || ext === ".js" || ext === ".cjs" || ext === ".mjs") {
    // первый содержательный комментарий в шапке файла (после "use strict" и require)
    const buf = [];
    let inBlock = false;
    for (const line of text.split(/\r?\n/).slice(0, 24)) {
      const t = line.trim();
      if (/^#!/.test(t)) continue; // shebang
      if (inBlock) {
        const c = t.replace(/^\*+/, "").replace(/\*+\/$/, "").trim();
        if (t.includes("*/")) { if (c) buf.push(c); break; }
        if (c) buf.push(c);
        continue;
      }
      if (/^\/\*/.test(t)) {
        const c = t.replace(/^\/+\*+/, "").replace(/\*+\/$/, "").trim();
        if (t.includes("*/") && t.indexOf("*/") > 1) { buf.push(c); break; }
        inBlock = true; if (c) buf.push(c); continue;
      }
      if (/^\/+/.test(t)) { buf.push(t.replace(/^\/+/, "").trim()); if (buf.length >= 2) break; continue; }
      if (!t || /^["']use strict["'];?$/.test(t)) continue;
      break;
    }
    return cut(buf.join(" "), 140);
  }
  const first = text.split(/\r?\n/).map(s => s.trim())
    .find(s => s && !/^[=\-*#_~+]{4,}$/.test(s));
  return first ? cut(first.replace(/^[#;=\-]+\s*/, ""), 140) : "";
}

/* уточнения для файлов без шапки-комментария (вендорные аддоны и мелкие точки входа) */
const OVERRIDE = {
  "server.js": "HTTP-сервер: API распознавания, раздача public/, запуск детектора карт",
  "public/app.js": "Клиент: загрузка скриншота, вызов API, показ распознанных карт",
  "fps-server.cjs": "Статический сервер для локального просмотра HTML-сцен",
  "tests/check-ui.cjs": "Проверки UI-контракта страницы (селекторы, размеры, доступность)",
  "dl/GLTFLoader.js": "three.js GLTFLoader — вендорный аддон, не править",
  "dl/OrbitControls.js": "three.js OrbitControls — вендорный аддон, не править",
  "firmware/modbus.c": "Modbus RTU: CRC16 и приём/передача кадров",
  "firmware/persist.c": "Сохранение настроек реле во флеш/EEPROM",
  "firmware/startup_stm32g030.c": "Стартовый код STM32G030 — вендорный (CMSIS), не править",
  "tools/graph.cjs": "Генератор графа проекта: узлы/рёбра, поиск, подграфы дома",
  "public/styles.css": "Стили интерфейса: сетка, панель загрузки, карточки результата"
};
function override(p) {
  let best = "";
  for (const k of Object.keys(OVERRIDE)) if (p.endsWith(k) && k.length > best.length) best = k;
  return best ? OVERRIDE[best] : "";
}

/* ---------- ссылки между файлами ---------- */
const REF_RE = [
  /\brequire\(\s*["'`]([^"'`\n]{1,200})["'`]\s*\)/g,
  /\bfrom\s+["'`]([^"'`\n]{1,200})["'`]/g,
  /\bimport\(\s*["'`]([^"'`\n]{1,200})["'`]\s*\)/g,
  /\b(?:src|href)\s*=\s*["']([^"'\n]{1,200})["']/g,
  /#include\s+"([^"\n]{1,200})"/g
];
function refsOf(file, text, known) {
  const dir = path.dirname(file), out = new Set();
  for (const re of REF_RE) {
    re.lastIndex = 0;
    let m, n = 0;
    while ((m = re.exec(text)) && n < 300) {
      n++;
      let r = m[1].trim();
      if (!r || /^(https?:|data:|mailto:|tel:|javascript:|#|\/\/)/i.test(r)) continue;
      r = r.split("#")[0].split("?")[0];
      if (!r) continue;
      for (const cand of [r, r.replace(/^\.\//, "")]) {
        const p = path.posix.normalize(path.posix.join(dir, cand));
        if (known.has(p)) { out.add(p); break; }
        if (known.has(p + "/")) { out.add(p + "/"); break; }
      }
    }
  }
  return [...out];
}

/* ---------- подграф квартиры: помещения и проёмы из data.js ---------- */
function kvartiraGraph() {
  const file = path.join(ROOT, "kvartira-offline", "исходники", "data.js");
  if (!fs.existsSync(file)) return null;
  try {
    global.window = { KV_VAR: 1 };
    global.location = { hash: "" };
    global.localStorage = { getItem: () => null, setItem: () => {} };
    delete require.cache[require.resolve(file)];
    const K = require(file);
    const rooms = (K.ROOMS || []).map(r => ({ id: "kv:" + r.id, key: r.id, n: r.n, r: r.r,
      m2: r.tp, balc: !!r.balc }));
    const edges = [], ext = [];
    const tol = 40; // проём — тонкий прямоугольник на границе комнаты
    const touch = (o, r) => Math.min(o[2], r[2]) >= Math.max(o[0], r[0]) - tol &&
      Math.min(o[3], r[3]) >= Math.max(o[1], r[1]) - tol;
    for (const o of K.OPEN || []) {
      const hit = rooms.filter(R => touch(o.r, R.r));
      const span = Math.max(o.r[2] - o.r[0], o.r[3] - o.r[1]);
      if (hit.length >= 2) {
        for (let i = 0; i < hit.length; i++) for (let j = i + 1; j < hit.length; j++)
          edges.push({ from: hit[i].id, to: hit[j].id, kind: o.t === "win" ? "окно" : o.t === "open" ? "проём" : "дверь", mm: span });
      } else if (hit.length === 1) {
        ext.push({ room: hit[0].id, kind: o.t === "win" ? "окно наружу" : o.t === "entry" ? "входная дверь" : o.entry ? "входная дверь" : "выход", mm: span });
      }
    }
    const dup = []; // одно и то же ребро (окно + дверь на балкон) — слить
    const uniq = [];
    for (const e of edges) {
      const f = uniq.find(u => (u.from === e.from && u.to === e.to));
      if (f) { f.kind += " + " + e.kind; dup.push(e); } else uniq.push(e);
    }
    return { rooms, edges: uniq, merged: dup.length, ext, source: "kvartira-offline/исходники/data.js" };
  } catch (e) {
    return { error: String(e.message || e), source: "kvartira-offline/исходники/data.js" };
  }
}

/* ---------- подграф дома 11×9: помещения и подписанные проёмы ---------- */
function houseGraph() {
  const file = path.join(ROOT, "dom-11x9-offline", "potolki-shtukaturka.html");
  if (!fs.existsSync(file)) return null;
  const text = fs.readFileSync(file, "utf8");
  const ops = /const OPS=\{([\s\S]*?)\};/.exec(text);
  const roomsM = /const ROOMS=\[([\s\S]*?)\];/.exec(text);
  if (!ops) return { error: "OPENS block not found", source: "dom-11x9-offline/potolki-shtukaturka.html" };
  let OPS, ROOMS;
  try {
    OPS = new Function("return ({" + ops[1] + "})")();
    ROOMS = roomsM ? new Function("return ([" + roomsM[1] + "])")() : [];
  } catch (e) { return { error: String(e.message || e), source: "dom-11x9-offline/potolki-shtukaturka.html" }; }
  const names = Object.fromEntries(ROOMS.map(([k, n]) => [k, n]));
  const KW = { liv: /гостин/i, kid: /детск/i, bath: /санузел/i, bed: /спальн/i, hall: /прихож/i };
  const rooms = Object.entries(OPS).map(([id]) => ({ id: "dom:" + id, key: id, n: names[id] || id }));
  const edges = [], ext = [], seen = new Set();
  for (const [id, list] of Object.entries(OPS)) {
    for (const o of list) {
      const [wall, a, b, , , label] = o, mm = b - a;
      if (/окно/i.test(label)) { ext.push({ room: "dom:" + id, kind: "окно", mm }); continue; }
      if (/входн/i.test(label)) { ext.push({ room: "dom:" + id, kind: "входная дверь", mm }); continue; }
      let to = null;
      for (const [k, re] of Object.entries(KW)) if (k !== id && re.test(label)) to = k;
      if (!to) continue;
      const key = [id, to].sort().join("|");
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ from: "dom:" + id, to: "dom:" + to, kind: "дверь", mm });
    }
  }
  return { rooms, edges, ext, walls: Object.keys(OPS).length,
    source: "dom-11x9-offline/potolki-shtukaturka.html" };
}

/* ---------- сборка ---------- */
function build() {
  const acc = { files: [], skipped: [] };
  walk(ROOT, acc);
  const all = acc.files.map(f => ({ abs: f, p: rel(f), ext: path.extname(f).toLowerCase() }));
  const media = all.filter(f => MEDIA_EXT.has(f.ext) || !TEXT_EXT.has(f.ext));
  const textFiles = all.filter(f => TEXT_EXT.has(f.ext));

  const nodes = new Map(); // id -> node
  const edges = [];
  const known = new Set();
  for (const f of textFiles) { known.add(f.p); }
  // каталоги, в которых есть индексируемые файлы
  for (const f of textFiles) {
    let d = path.posix.dirname(f.p);
    while (d !== "." && d !== "/" && !known.has(d + "/")) { known.add(d + "/"); d = path.posix.dirname(d); }
  }
  known.add("./");

  const dirCount = new Map();
  const sizes = new Map();
  for (const f of textFiles) {
    const st = fs.statSync(f.abs);
    sizes.set(f.p, st.size);
    let d = path.posix.dirname(f.p);
    dirCount.set(d === "." ? "./" : d + "/", (dirCount.get(d === "." ? "./" : d + "/") || 0) + 1);
    while (d !== "." && d !== "/") { d = path.posix.dirname(d); }
  }
  for (const f of textFiles) {
    let d = path.posix.dirname(f.p);
    let chain = [];
    while (d !== "." && d !== "/") { chain.push(d + "/"); d = path.posix.dirname(d); }
    chain.push("./");
    for (let i = 0; i < chain.length; i++) {
      if (i === 0) continue; // owner dir handled below
    }
  }

  // узлы файлов
  for (const f of textFiles) {
    const text = fs.readFileSync(f.abs, "utf8");
    const head = text;
    nodes.set(f.p, {
      id: f.p, type: "file", ext: f.ext.replace(".", ""), kb: kb(sizes.get(f.p)),
      lines: text.split(/\r?\n/).length, purpose: purpose(f.abs, head, f.ext) || override(f.p),
      h: crypto.createHash("md5").update(text).digest("hex").slice(0, 12)
    });
    for (const t of refsOf(f.p, text, known)) edges.push({ from: f.p, to: t, kind: "ref" });
  }
  // узлы каталогов + contains
  for (const id of known) {
    if (!id.endsWith("/")) continue;
    nodes.set(id, { id, type: "dir", files: id === "./" ? textFiles.length : (dirCount.get(id) || countUnder(textFiles, id)) });
  }
  for (const f of textFiles) {
    let d = path.posix.dirname(f.p);
    const parent = d === "." ? "./" : d + "/";
    edges.push({ from: parent, to: f.p, kind: "contains" });
  }
  for (const id of known) {
    if (!id.endsWith("/") || id === "./") continue;
    const parent = path.posix.dirname(id.replace(/\/$/, ""));
    const pid = parent === "." ? "./" : parent + "/";
    if (known.has(pid)) edges.push({ from: pid, to: id, kind: "contains" });
  }

  // подграфы дома
  const kv = kvartiraGraph(), dom = houseGraph();
  const domain = { kvartira: kv, dom };
  for (const [tag, g] of Object.entries(domain)) {
    if (!g || g.error) continue;
    for (const r of g.rooms) nodes.set(r.id, { id: r.id, type: "room", purpose: r.n + (r.m2 ? `, ${r.m2} м²` : ""), graph: tag });
    for (const e of g.edges) edges.push({ from: e.from, to: e.to, kind: e.kind });
    for (const r of g.rooms) edges.push({ from: g.source, to: r.id, kind: "defines" });
  }

  // степени по содержательным связям
  const deg = new Map();
  const bump = (id, k) => { const d = deg.get(id) || { in: 0, out: 0 }; d[k]++; deg.set(id, d); };
  for (const e of edges) {
    if (e.kind === "contains") continue;
    bump(e.from, "out"); bump(e.to, "in");
  }
  for (const n of nodes.values()) { const d = deg.get(n.id); if (d) { n.in = d.in; n.out = d.out; } }

  let project = null;
  try {
    const pj = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
    project = { name: pj.name, description: pj.description, main: pj.main, scripts: Object.keys(pj.scripts || {}) };
  } catch {}
  const graph = {
    project,
    generated: new Date().toISOString(),
    root: rel(ROOT),
    counts: { nodes: nodes.size, edges: edges.length, textFiles: textFiles.length, mediaFiles: media.length,
      skippedDirs: [...new Set(acc.skipped)].sort() },
    nodes: [...nodes.values()],
    edges,
    domain
  };
  fs.writeFileSync(OUT_JSON, JSON.stringify(graph, null, 1), "utf8");
  fs.writeFileSync(OUT_MD, renderMarkdown(graph), "utf8");
  console.log(`граф: ${graph.counts.nodes} узлов, ${graph.counts.edges} рёбер, ${textFiles.length} текстовых файлов, ${media.length} медиа`);
  console.log(`записано: PROJECT-GRAPH.md, PROJECT-GRAPH.json`);
  return graph;
}
function countUnder(textFiles, prefix) { return textFiles.filter(f => f.p.startsWith(prefix)).length; }

/* каталоги-копии: одинаковый набор имён И одинаковое содержимое (off/site/dl — сборки) */
const COPY_DIR = /^(off|site|art|dl|dist|build|public_old)$/i;
function dirDuplicates(byDir) {
  const groups = new Map();
  for (const [dir, files] of byDir) {
    // сигнатура: имена + размеры; сворачиваем только каталоги-сборки
    const sig = files.map(f => f.id.slice(dir.length) + ":" + f.kb).sort().join("|");
    if (!sig) continue;
    if (!groups.has(sig)) groups.set(sig, []);
    groups.get(sig).push(dir);
  }
  const dup = new Map();
  const isCopy = d => COPY_DIR.test(d.replace(/\/$/, "").split("/").pop());
  for (const dirsArr of groups.values()) {
    if (dirsArr.length < 2) continue;
    const sorted = dirsArr.slice().sort((a, b) => (isCopy(a) - isCopy(b)) || a.length - b.length || a.localeCompare(b));
    const canon = sorted[0];
    for (const d of sorted.slice(1)) if (isCopy(d)) dup.set(d, canon);
  }
  return dup;
}

/* назначение каталога — из его README */
function dirPurpose(g, dir) {
  for (const name of ["README.md", "readme.md", "README.txt", "README"]) {
    const n = g.nodes.find(x => x.id === dir + name);
    if (n && n.purpose) return cut(n.purpose, 90);
  }
  return "";
}

/* ---------- отчёт ---------- */
function renderMarkdown(g) {
  const L = [];
  const push = s => L.push(s);
  const fileNodes = g.nodes.filter(n => n.type === "file");
  const byDir = new Map();
  for (const n of fileNodes) {
    const d = path.posix.dirname(n.id);
    const k = d === "." ? "./" : d + "/";
    if (!byDir.has(k)) byDir.set(k, []);
    byDir.get(k).push(n);
  }
  push(`# Граф проекта — ${path.basename(ROOT)}`);
  push("");
  const pkg = g.project;
  if (pkg) {
    push(`**${pkg.name}**${pkg.description ? " — " + pkg.description : ""}`);
    if (pkg.scripts && pkg.scripts.length) push(`Точки входа: \`${pkg.main || "—"}\`. Скрипты: ${pkg.scripts.map(s => `\`${s}\``).join(", ")}.`);
    push("");
  }
  push(`Сгенерирован \`node tools/graph.cjs\` · ${g.generated.slice(0, 16).replace("T", " ")} UTC · ` +
    `${g.counts.nodes} узлов, ${g.counts.edges} рёбер, ${g.counts.textFiles} текстовых файлов, ${g.counts.mediaFiles} медиа.`);
  push("");
  push(`> **Читай этот файл вместо обхода каталогов.** Он даёт назначение каждого файла, кто на кого ссылается,`);
  push(`> и граф помещений дома. Файлы читай только те, что названы здесь. После изменения структуры проекта`);
  push(`> пересобери: \`node tools/graph.cjs\`. Запросы: \`find <текст>\`, \`show <путь>\`, \`dir <каталог>\`.`);
  push(`> Назначения файлов и все связи — в \`PROJECT-GRAPH.json\`, он же источник для этих команд.`);
  push("");
  push(`Не индексируются (vendor/бинарники, не читать для исследования): ${g.counts.skippedDirs.join(", ") || "—"}.`);
  push("");

  // каталоги-копии (off/site/dl — сборки того же контента) в таблицы не попадают
  const dup = dirDuplicates(byDir);
  const dirs = [...byDir.entries()].filter(([d]) => !dup.has(d)).sort((a, b) =>
    (a[0] === "./" ? -1 : b[0] === "./" ? 1 : b[1].length - a[1].length));

  push("## Карта проекта");
  push("");
  for (const [dir, files] of dirs) {
    const totalKb = files.reduce((s, f) => s + f.kb, 0);
    const exts = [...new Set(files.map(f => f.ext))].join("/");
    const dp = dirPurpose(g, dir);
    push(`- \`${dir}\` — ${files.length} файлов, ${totalKb} КБ (${exts})${dp ? " · " + dp : ""}`);
  }
  const dupList = [...dup.entries()];
  if (dupList.length) push(`- копии без отдельного разбора: ${dupList.map(([d, c]) => `\`${d}\` → \`${c}\``).join(", ")}`);
  push("");

  // хабы
  const hubs = fileNodes.filter(n => (n.in || 0) + (n.out || 0) > 0)
    .sort((a, b) => (b.in + b.out) - (a.in + a.out)).slice(0, 14);
  if (hubs.length) {
    push("## Хабы (на них ссылаются чаще всего)");
    push("");
    for (const n of hubs) push(`- \`${n.id}\` — ${n.in || 0}↓ ${n.out || 0}↑${n.purpose ? " · " + cut(n.purpose, 60) : ""}`);
    push("");
  }

  // индекс файлов: имена по каталогам (без назначений — они в JSON, см. dir/show)
  push("## Файлы по каталогам");
  push("");
  push("Назначение и связи любого файла: `node tools/graph.cjs show <путь>`; весь каталог сразу: `node tools/graph.cjs dir <путь>`.");
  push("");
  for (const [dir, files] of dirs) {
    if (files.length === 0) continue;
    const names = files.slice().sort((a, b) => (b.in + b.out || 0) - (a.in + a.out || 0) || a.id.localeCompare(b.id))
      .map(f => f.id.slice(dir === "./" ? 0 : dir.length) + ((f.in + f.out) ? "*" : ""));
    push(`- \`${dir}\` ${names.join(", ")}`);
  }
  push("");
  push("`*` — на файл ссылаются или он ссылается на другие (полный список — `show`).");
  push("");

  // дом
  const kv = g.domain && g.domain.kvartira, dom = g.domain && g.domain.dom;
  if ((kv && !kv.error) || (dom && !dom.error)) {
    push("## Дом: граф помещений");
    push("");
    if (kv && !kv.error) {
      push(`**Квартира 53,76 м²** — источник \`${kv.source}\`, ${kv.rooms.length} помещений, ${kv.edges.length} связей.`);
      push("");
      for (const r of kv.rooms) {
        const conn = kv.edges.filter(e => e.from === r.id || e.to === r.id)
          .map(e => (e.from === r.id ? e.to : e.from).replace("kv:", "") + ` (${e.kind} ${e.mm} мм)`);
        push(`- **${r.n}** \`${r.key}\`${r.m2 ? `, ${r.m2} м²` : ""} → ${conn.join(", ") || "связей нет"}`);
      }
      if (kv.ext.length) push(`- наружу: ${kv.ext.map(e => `${e.kind} ${e.mm} мм (${e.room.replace("kv:", "")})`).join(", ")}`);
      push("");
    }
    if (dom && !dom.error) {
      push(`**Дом 11×9** — источник \`${dom.source}\`, ${dom.rooms.length} помещений, ${dom.edges.length} связей.`);
      push("");
      for (const r of dom.rooms) {
        const conn = dom.edges.filter(e => e.from === r.id || e.to === r.id)
          .map(e => (e.from === r.id ? e.to : e.from).replace("dom:", "") + ` (${e.kind} ${e.mm} мм)`);
        push(`- **${r.n}** \`${r.key}\` → ${conn.join(", ") || "связей нет"}`);
      }
      if (dom.ext.length) push(`- наружу: ${dom.ext.map(e => `${e.kind} ${e.mm} мм (${e.room.replace("dom:", "")})`).join(", ")}`);
      push("");
    }
    push("Ребро — только проход между помещениями (дверь/проём, а также балконная дверь с остеклением). Окно наружу и входная дверь — в строке «наружу».");
    push("");
  }

  // как искать
  push("## Быстрые запросы");
  push("");
  push("```");
  push("node tools/graph.cjs find покер       # узлы, где встречается текст (путь или назначение)");
  push("node tools/graph.cjs show server.js   # назначение + связи файла");
  push("node tools/graph.cjs dir tests        # все файлы каталога с назначениями");
  push("```");
  push("");
  return L.join("\n");
}

/* ---------- запросы ---------- */
function load() {
  if (!fs.existsSync(OUT_JSON)) { console.error("нет PROJECT-GRAPH.json — сначала запусти node tools/graph.cjs"); process.exit(1); }
  return JSON.parse(fs.readFileSync(OUT_JSON, "utf8"));
}
function find(q) {
  const g = load(), s = q.toLowerCase();
  const hits = g.nodes.filter(n => n.id.toLowerCase().includes(s) || (n.purpose || "").toLowerCase().includes(s));
  console.log(`${hits.length} узлов по «${q}»:`);
  for (const n of hits.slice(0, 60)) {
    if (n.type === "dir") console.log(`  ${n.id}  [каталог, ${n.files} файлов]`);
    else if (n.type === "room") console.log(`  ${n.id}  [помещение] ${n.purpose}`);
    else console.log(`  ${n.id}  ${n.kb}КБ ${n.lines}стр in${n.in || 0}/out${n.out || 0}  ${n.purpose || ""}`);
  }
  if (hits.length > 60) console.log(`  … ещё ${hits.length - 60}`);
}
function dirList(p) {
  const g = load();
  let s = p.replace(/\\/g, "/").replace(/^\.\//, "").replace(/\/$/, "") + "/";
  if (s === "/") s = "./";
  const files = g.nodes.filter(n => n.type === "file" && n.id.startsWith(s) && !n.id.slice(s.length).includes("/"));
  if (!files.length) { console.error(`нет файлов в каталоге: ${p}`); process.exit(1); }
  console.log(`${s} — ${files.length} файлов`);
  for (const n of files.sort((a, b) => (b.in + b.out || 0) - (a.in + a.out || 0) || a.id.localeCompare(b.id))) {
    const links = (n.in || n.out) ? ` ${n.in || 0}↓${n.out || 0}↑` : "";
    console.log(`  ${n.id.slice(s.length)}  ${n.kb}К${links}  ${cut(n.purpose || "", 110)}`);
  }
}
function show(p) {
  const g = load(), s = p.replace(/\\/g, "/").replace(/^\.\//, "");
  let n = g.nodes.find(x => x.id === s || x.id === s + "/");
  if (!n) { const c = g.nodes.filter(x => x.id.includes(s)); if (c.length === 1) n = c[0]; }
  if (!n) { console.error(`узел не найден: ${p}`); process.exit(1); }
  console.log(`${n.id}  ${n.type}${n.kb ? `  ${n.kb} КБ, ${n.lines} строк` : ""}${n.purpose ? "  — " + n.purpose : ""}`);
  const out = g.edges.filter(e => e.from === n.id && e.kind !== "contains");
  const inc = g.edges.filter(e => e.to === n.id && e.kind !== "contains");
  const cont = g.edges.filter(e => e.from === n.id && e.kind === "contains");
  if (cont.length) console.log(`\nсодержит (${cont.length}): ${cont.slice(0, 30).map(e => e.to).join(", ")}`);
  console.log(`\n→ ссылается (${out.length}):`);
  for (const e of out) console.log(`  [${e.kind}] ${e.to}`);
  console.log(`\n← ссылаются (${inc.length}):`);
  for (const e of inc) console.log(`  [${e.kind}] ${e.from}`);
}

const [cmd, arg] = process.argv.slice(2);
if (!cmd || cmd === "build") build();
else if (cmd === "find") { if (!arg) { console.error("нужен текст"); process.exit(1); } find(arg); }
else if (cmd === "show") { if (!arg) { console.error("нужен путь"); process.exit(1); } show(arg); }
else if (cmd === "dir") { if (!arg) { console.error("нужен каталог"); process.exit(1); } dirList(arg); }
else { console.error("команды: build | find <текст> | show <путь> | dir <каталог>"); process.exit(1); }
