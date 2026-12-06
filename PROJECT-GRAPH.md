# Граф проекта — покер

**cardscan** — Локальное приложение для распознавания покерных карт на скриншотах
Точки входа: `server.js`. Скрипты: `start`, `dev`, `check`, `test`, `test:ui`, `test:offline`, `test:cloud`, `test:all`.

Сгенерирован `node tools/graph.cjs` · 2026-12-06 07:17 UTC · 247 узлов, 371 рёбер, 181 текстовых файлов, 1032 медиа.

> **Читай этот файл вместо обхода каталогов.** Он даёт назначение каждого файла, кто на кого ссылается,
> и граф помещений дома. Файлы читай только те, что названы здесь. После изменения структуры проекта
> пересобери: `node tools/graph.cjs`. Запросы: `find <текст>`, `show <путь>`, `dir <каталог>`.
> Назначения файлов и все связи — в `PROJECT-GRAPH.json`, он же источник для этих команд.

Не индексируются (vendor/бинарники, не читать для исследования): .claude/, .freebuff/, .git/, .kilo/, .vscode/, llama-bin/, llama.cpp/, relay16-modbus/firmware/tests/__pycache__/, relay4-modbus/firmware/tests/__pycache__/, tg-archivist/.venv/, tg-archivist/archivist/__pycache__/.

## Карта проекта

- `./` — 17 файлов, 329 КБ (md/cjs/ps1/json/js/txt/bat)
- `tg-archivist/archivist/` — 14 файлов, 125 КБ (py)
- `tests/` — 12 файлов, 37 КБ (cjs)
- `kvartira-offline/исходники/` — 11 файлов, 939 КБ (js/html)
- `dom-11x9-offline/` — 9 файлов, 4884 КБ (html)
- `relay16-modbus/hardware/` — 9 файлов, 66 КБ (py/sh)
- `relay4-modbus/hardware/` — 9 файлов, 64 КБ (py/sh)
- `tg-archivist/` — 7 файлов, 26 КБ (bat/md/txt/py/vbs) · Архивариус Telegram-чатов
- `kvartira-offline/` — 6 файлов, 6784 КБ (html/js)
- `relay16-modbus/firmware/` — 6 файлов, 30 КБ (c/h)
- `relay4-modbus/firmware/` — 6 файлов, 28 КБ (c/h)
- `Тиристор/Новая папка/v4 — модульная (Т160)/pcb/scripts/` — 6 файлов, 37 КБ (py/sh)
- `kvartira-offline/dl/` — 5 файлов, 736 КБ (css/js)
- `relay16-modbus/firmware/tests/` — 4 файлов, 53 КБ (py/c)
- `relay16-modbus/` — 4 файлов, 25 КБ (md) · RELAY16-MB — модуль 16 реле по 4 А, Modbus RTU (RS-485) для умного дома
- `relay4-modbus/firmware/tests/` — 4 файлов, 52 КБ (py/c)
- `relay4-modbus/` — 4 файлов, 38 КБ (md) · RELAY4-MB — 4-канальный релейный модуль Modbus RTU
- `research_notes/Пассивный доход в Беларуси/` — 4 файлов, 188 КБ (md)
- `kvartira-offline/исходники/off/` — 3 файлов, 6155 КБ (html)
- `kvartira-offline/исходники/site/` — 3 файлов, 3342 КБ (html)
- `kvartira-offline/исходники/вариант-сканди/` — 3 файлов, 64 КБ (js/html)
- `public/` — 3 файлов, 69 КБ (js/html/css)
- `tools/` — 3 файлов, 29 КБ (cjs)
- `Тиристор/Новая папка/` — 3 файлов, 29 КБ (html/txt)
- `kvartira-offline/исходники/art/` — 2 файлов, 1066 КБ (html)
- `relay16-modbus/hardware/pcb/` — 2 файлов, 5 КБ (json)
- `relay4-modbus/hardware/pcb/` — 2 файлов, 49 КБ (json)
- `reports/` — 2 файлов, 73 КБ (md)
- `Тиристор/Новая папка/v4 — модульная (Т160)/` — 2 файлов, 245 КБ (md/html)
- `dom-11x9-offline/tools/` — 1 файлов, 2 КБ (cjs)
- `kvartira-offline/исходники/dl/` — 1 файлов, 94 КБ (js)
- `relay4-modbus/hardware/pcb/backup_2oz/` — 1 файлов, 45 КБ (json)
- `uchastok-sloboda/` — 1 файлов, 169 КБ (html)
- `Схемы_AutoCAD/` — 1 файлов, 19 КБ (py)
- `Тиристор/Новая папка/v2 — 220 В до 30 А/firmware/ThyristorRegulator/` — 1 файлов, 5 КБ (md) · Прошивка ThyristorRegulator
- `Тиристор/Новая папка/v2 — 220 В до 30 А/` — 1 файлов, 25 КБ (md)
- `Тиристор/Новая папка/v2.1 — 220 В до 30 А (безопасность)/firmware/ThyristorRegulator21/` — 1 файлов, 7 КБ (md) · Прошивка ThyristorRegulator21 (схема ред. 2.1, безопасность)
- `Тиристор/Новая папка/v2.1 — 220 В до 30 А (безопасность)/` — 1 файлов, 31 КБ (md)
- `Тиристор/Новая папка/v3 — 30 кА/firmware/ThyristorRegulator30kA/` — 1 файлов, 5 КБ (md) · Прошивка ThyristorRegulator30kA (схема ред. 3, выход до 30 кА)
- `Тиристор/Новая папка/v3 — 30 кА/` — 1 файлов, 21 КБ (md)
- `Тиристор/Новая папка/v3.1 — 30 кА (безопасность)/firmware/ThyristorRegulator31/` — 1 файлов, 7 КБ (md) · Прошивка ThyristorRegulator31 (схема ред. 3.1 — 30 кА, безопасность)
- `Тиристор/Новая папка/v3.1 — 30 кА (безопасность)/` — 1 файлов, 27 КБ (md)
- `Тиристор/Новая папка/v4 — модульная (Т160)/firmware/ThyristorRegulator4/` — 1 файлов, 9 КБ (md) · Прошивка ThyristorRegulator4 (схема ред. 4 — модульная, тиристоры Т161-160)
- `Тиристор/Новая папка/v4 — модульная (Т160)/pcb/` — 1 файлов, 4 КБ (md) · Плата блока управления v4 (Т161-160) — односторонняя, под ЛУТ
- `Тиристор/Новая папка/v4С — на симисторах ТС-160/` — 1 файлов, 39 КБ (html)

## Хабы (на них ссылаются чаще всего)

- `dom-11x9-offline/potolki-shtukaturka.html` — 7↓ 11↑ · Потолки и штукатурка — дом 11×9
- `dom-11x9-offline/dom-11x9-3d.html` — 8↓ 7↑ · Дом 11×9 в 3D
- `dom-11x9-offline/dom-11x9.html` — 8↓ 6↑ · Дизайн-проект дома 11×9
- `kvartira-offline/исходники/data.js` — 5↓ 9↑ · Квартира 53,76 м², серия 500/С. Геометрия снята с «Проект п…
- `dom-11x9-offline/kuhnya-chertezh.html` — 7↓ 6↑ · Чертёж кухни дома 11×9
- `dom-11x9-offline/sanuzel.html` — 6↓ 7↑ · Санузел из газоблока — дом 11×9
- `dom-11x9-offline/ventilyaciya.html` — 6↓ 6↑ · Вентиляция с рекуператором — дом 11×9
- `vision.js` — 8↓ 2↑ · Поиск карт на скриншоте: яркие прямоугольные блоки на тёмно…
- `dom-11x9-offline/dush-vyvody.html` — 1↓ 7↑ · Душ: от водорозеток до лейки — дом 11×9
- `png.js` — 8↓ 0↑ · Минимальный декодер PNG на встроенном zlib. Без внешних зав…
- `uchastok-sloboda/landshaft.html` — 7↓ 0↑ · Сад на Авиации, 22
- `dom-11x9-offline/shkaf-spalnya.html` — 2↓ 4↑ · Шкаф в спальне на всю стену — дом 11×9
- `glyphs.js` — 5↓ 0↑ · Быстрое распознавание карт без нейросети: поиск светлых пря…
- `kvartira-offline/kvartira.html` — 2↓ 2↑ · Квартира 53,76 м²

## Файлы по каталогам

Назначение и связи любого файла: `node tools/graph.cjs show <путь>`; весь каталог сразу: `node tools/graph.cjs dir <путь>`.

- `./` vision.js*, png.js*, glyphs.js*, rankfeatures.js*, server.js*, selftest.js*, gto.js*, rank-templates.json*, AGENTS.md, fps-server.cjs, gen-glyphs.ps1, glyphs-generated.json, package.json, PROJECT-GRAPH.json, PROJECT-GRAPH.md, ranges_GTO.txt, start-all.bat
- `tg-archivist/archivist/` __init__.py, agent.py, bot.py, config.py, db.py, extract.py, ingest.py, llm.py, login.py, main.py, textutil.py, transcribe.py, vision.py, worker.py
- `tests/` features.cjs*, ranking.cjs*, audit-ranks.cjs*, inspect-card.cjs*, corner.cjs*, make-templates.cjs*, split.cjs*, check-ui.cjs, cloudtest.cjs, full.cjs, offlinetest.cjs, uitest.cjs
- `kvartira-offline/исходники/` data.js*, build.js*, page2d.html*, page3d.html*, rozetki.html*, chase.js, check.js, reach.js, vars-block.js, walk.js, walk2.js
- `dom-11x9-offline/` potolki-shtukaturka.html*, dom-11x9-3d.html*, dom-11x9.html*, kuhnya-chertezh.html*, sanuzel.html*, ventilyaciya.html*, dush-vyvody.html*, shkaf-spalnya.html*, shkaf-varianty.html*
- `relay16-modbus/hardware/` analysis.py, design.py, export_fab.sh, gen_sch.py, make_docs.py, make_jlc.py, make_pcb.py, run_pcb.sh, tht_pos.py
- `relay4-modbus/hardware/` analysis.py, design.py, export_fab.sh, gen_sch.py, make_docs.py, make_jlc.py, make_pcb.py, run_pcb.sh, tht_pos.py
- `tg-archivist/` login.bat, README.md, requirements.txt, selftest.py, setup.bat, start.bat, watchdog.vbs
- `kvartira-offline/` kvartira.html*, fps.html*, kvartira-3d.html*, rozetki.html*, three.min.js*, fps-full.html*
- `relay16-modbus/firmware/` main.c*, modbus.h*, persist.h*, modbus.c*, persist.c*, startup_stm32g030.c
- `relay4-modbus/firmware/` main.c*, modbus.h*, persist.h*, modbus.c*, persist.c*, startup_stm32g030.c
- `Тиристор/Новая папка/v4 — модульная (Т160)/pcb/scripts/` build.py, dsnpatch.py, export.sh, fix_missing.py, parts.py, post.py
- `kvartira-offline/dl/` f2d.css, f3d.css, GLTFLoader.js, OrbitControls.js, three.min.js
- `relay16-modbus/firmware/tests/` test_device.c*, test_persist.c*, bench_modbus.py, test_modbus.c
- `relay16-modbus/` ЗАКАЗ_НА_ПРОИЗВОДСТВО.md, ПРОГРАММА_ИСПЫТАНИЙ.md, README.md, STRESS_TEST_calc.md
- `relay4-modbus/firmware/tests/` test_device.c*, test_persist.c*, bench_modbus.py, test_modbus.c
- `relay4-modbus/` ЗАКАЗ_НА_ПРОИЗВОДСТВО.md, ПРОГРАММА_ИСПЫТАНИЙ.md, README.md, STRESS_TEST_calc.md
- `research_notes/Пассивный доход в Беларуси/` cifrovye_idei.md, finansovye_instrumenty.md, nalogi_i_status.md, platezhi_i_platformy.md
- `kvartira-offline/исходники/off/` kvartira.html*, kvartira-3d.html*, rozetki.html*
- `kvartira-offline/исходники/site/` kvartira.html*, rozetki.html*, index.html*
- `kvartira-offline/исходники/вариант-сканди/` data.js*, page2d.html*, page3d.html*
- `public/` index.html*, app.js*, styles.css*
- `tools/` _syntax.cjs, embed-tex.cjs, graph.cjs
- `Тиристор/Новая папка/` Оптосимисторы вместо импульсных трансформаторов.html, текст подкл.txt, что спросить.txt
- `kvartira-offline/исходники/art/` kvartira-3d.html, kvartira.html
- `relay16-modbus/hardware/pcb/` drc.json, erc.json
- `relay4-modbus/hardware/pcb/` drc.json, erc.json
- `reports/` Идеи пассивного дохода - детальный разбор.md, Пассивный доход в Беларуси.md
- `Тиристор/Новая папка/v4 — модульная (Т160)/` Описание схемы v4.md, Регулятор v4 — модульная схема (Т161-160).html
- `dom-11x9-offline/tools/` embed-mat.cjs
- `kvartira-offline/исходники/dl/` GLTFLoader.js
- `relay4-modbus/hardware/pcb/backup_2oz/` drc.json
- `uchastok-sloboda/` landshaft.html*
- `Схемы_AutoCAD/` make_schemes.py
- `Тиристор/Новая папка/v2 — 220 В до 30 А/firmware/ThyristorRegulator/` README.md
- `Тиристор/Новая папка/v2 — 220 В до 30 А/` Описание схемы v2.md
- `Тиристор/Новая папка/v2.1 — 220 В до 30 А (безопасность)/firmware/ThyristorRegulator21/` README.md
- `Тиристор/Новая папка/v2.1 — 220 В до 30 А (безопасность)/` Описание схемы v2.1.md
- `Тиристор/Новая папка/v3 — 30 кА/firmware/ThyristorRegulator30kA/` README.md
- `Тиристор/Новая папка/v3 — 30 кА/` Описание схемы v3.md
- `Тиристор/Новая папка/v3.1 — 30 кА (безопасность)/firmware/ThyristorRegulator31/` README.md
- `Тиристор/Новая папка/v3.1 — 30 кА (безопасность)/` Описание схемы v3.1.md
- `Тиристор/Новая папка/v4 — модульная (Т160)/firmware/ThyristorRegulator4/` README.md
- `Тиристор/Новая папка/v4 — модульная (Т160)/pcb/` README.md
- `Тиристор/Новая папка/v4С — на симисторах ТС-160/` Ключ на двух ТС-160 — симистор + диод.html

`*` — на файл ссылаются или он ссылается на другие (полный список — `show`).

## Дом: граф помещений

**Квартира 53,76 м²** — источник `kvartira-offline/исходники/data.js`, 9 помещений, 8 связей.

- **Гостиная** `liv`, 18.04 м² → b1 (окно + дверь 1400 мм), hall (дверь 1200 мм)
- **Спальня** `bed`, 13.91 м² → b2 (окно + дверь 1400 мм), hall (дверь 840 мм)
- **Кухня** `kit`, 9.45 м² → cor (дверь 750 мм)
- **Прихожая** `hall`, 5.29 м² → liv (дверь 1200 мм), bed (дверь 840 мм), cor (проём 830 мм)
- **Коридор** `cor`, 3.14 м² → hall (проём 830 мм), kit (дверь 750 мм), bath (дверь 600 мм), wc (дверь 600 мм)
- **Ванная** `bath`, 2.68 м² → cor (дверь 600 мм)
- **Туалет** `wc`, 0.95 м² → cor (дверь 600 мм)
- **Балкон гостиной** `b1`, 4 м² → liv (окно + дверь 1400 мм)
- **Балкон спальни** `b2`, 6.2 м² → bed (окно + дверь 1400 мм)
- наружу: окно наружу 2100 мм (kit), входная дверь 890 мм (hall)

**Дом 11×9** — источник `dom-11x9-offline/potolki-shtukaturka.html`, 5 помещений, 4 связей.

- **Детская** `kid` → liv (дверь 800 мм)
- **Санузел** `bath` → liv (дверь 800 мм)
- **Спальня** `bed` → liv (дверь 800 мм)
- **Кухня-гостиная** `liv` → kid (дверь 800 мм), bath (дверь 800 мм), bed (дверь 800 мм), hall (дверь 800 мм)
- **Прихожая** `hall` → liv (дверь 800 мм)
- наружу: окно 2150 мм (kid), окно 2120 мм (kid), окно 600 мм (bath), окно 2150 мм (bed), окно 3200 мм (liv), окно 1700 мм (liv), входная дверь 900 мм (hall), окно 700 мм (hall)

Ребро — только проход между помещениями (дверь/проём, а также балконная дверь с остеклением). Окно наружу и входная дверь — в строке «наружу».

## Быстрые запросы

```
node tools/graph.cjs find покер       # узлы, где встречается текст (путь или назначение)
node tools/graph.cjs show server.js   # назначение + связи файла
node tools/graph.cjs dir tests        # все файлы каталога с назначениями
```
