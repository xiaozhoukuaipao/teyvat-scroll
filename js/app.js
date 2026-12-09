const ELEMENTS = [
  { id: "anemo", name: "风", color: "#73E0D6" },
  { id: "geo", name: "岩", color: "#F6C431" },
  { id: "electro", name: "雷", color: "#7A45C9" },
  { id: "dendro", name: "草", color: "#4EBE62" },
  { id: "hydro", name: "水", color: "#1F6FE0" },
  { id: "pyro", name: "火", color: "#E23B3B" },
  { id: "cryo", name: "冰", color: "#8FD4EA" }
];

const REGIONS = [
  { id: "mondstadt", name: "蒙德", note: "风从城门进来，披风比五官更先被记住。" },
  { id: "liyue", name: "璃月", note: "岩色压在金边上，留白要像契约一样克制。" },
  { id: "inazuma", name: "稻妻", note: "雷光只许一闪，其余交给暗部。" },
  { id: "sumeru", name: "须弥", note: "绿意从纸边漫进来，光斑比轮廓更重要。" },
  { id: "fontaine", name: "枫丹", note: "水面要留得住高光，才不像一块蓝布。" },
  { id: "natlan", name: "纳塔", note: "火光贴着地平线走，不要把整张纸烧透。" },
  { id: "snezhnaya", name: "至冬", note: "雪比轮廓先到，颜色收着，别把整张纸冻住。" }
];

const HOME_REGIONS = ["mondstadt", "liyue", "inazuma"];
const WEAPONS = ["单手剑", "双手剑", "长柄", "法器", "弓"];

const SIGILS = {
  anemo: () => `<path fill="#fff" d="M32 8c-1 8-8 12-15 9 5 6 10 8 12 16-8 2-13 9-9 16 8-3 13-10 14-16 1 6 6 13 14 16 4-7-1-14-9-16 2-8 7-10 12-16-7 3-14-1-19-9z"/>`,
  geo: () => `<path fill="#fff" d="M20 16h18v7H27v5h14v7H20v-7h11v-5H20z"/>`,
  electro: () => [0, 120, 240].map((deg) => `<path fill="#fff" transform="rotate(${deg} 32 32)" d="M32 6c7 0 11 6 8 12-3 4-8 3-10-1 1 6 7 9 12 6 5-4 4-12-4-16-2-.4-4-.6-6-1z"/>`).join(""),
  dendro: () => `<path fill="#fff" d="M32 8c3 5 3 9 0 12-3-3-3-7 0-12z"/><path fill="#fff" d="M32 44c-12-8-20-16-15-26 7-1 13 6 15 14 2-8 8-15 15-14 5 10-3 18-15 26z"/><path fill="#fff" d="M12 30c7-2 10 3 7 7-5 1-9-2-7-7zM52 30c-7-2-10 3-7 7 5 1 9-2 7-7z"/>`,
  hydro: () => `<path fill="#7EEDFF" d="M40 12c12 8 14 22 4 32-9 8-22 6-28-2 10 3 18-4 16-12-2-7-10-8-16-3 2-12 14-22 24-15z"/><circle cx="18" cy="30" r="3.4" fill="#B8F6FF"/><circle cx="14" cy="39" r="2.1" fill="#B8F6FF"/>`,
  pyro: () => `<path fill="#FFD0C2" d="M34 10c6 8 16 10 18 20 1 8-6 16-14 18-2-6 2-10 0-16-4 4-12 4-14-2 4 2 8-2 6-8-6 4-14 2-16-6 6 0 10-2 12-8 2 2 6 4 8 2z"/>`,
  cryo: () => `<g fill="#fff"><rect x="29" y="6" width="6" height="52" rx="3"/><rect x="29" y="6" width="6" height="52" rx="3" transform="rotate(60 32 32)"/><rect x="29" y="6" width="6" height="52" rx="3" transform="rotate(120 32 32)"/><circle cx="32" cy="32" r="5" fill="#8FD4EA"/><circle cx="32" cy="32" r="2.6"/></g>`
};

const LEGAL = "本站为个人同人画集，与米哈游 / HoYoverse 无关联、无授权。角色名与世界观元素的权利归其权利人所有。立绘为绘者独立绘制的二次创作，非官方素材。请勿冒充官方作品或用于官方未允许的商业用途。© All rights reserved by miHoYo / HoYoverse. Other properties belong to their respective owners.";

const app = document.querySelector("#app");
const foot = document.querySelector("#foot");
const robots = document.querySelector('meta[name="robots"]');

let catalog = { title: "提瓦特绘卷", artist: "", works: [] };
let editingId = "";
let db = null;

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

function elementById(id) {
  return ELEMENTS.find((item) => item.id === id) || ELEMENTS[0];
}

function regionById(id) {
  return REGIONS.find((item) => item.id === id) || REGIONS[0];
}

function works() {
  return catalog.works || [];
}

function findWork(id) {
  return works().find((item) => item.id === id);
}

function countElement(id) {
  return works().filter((item) => item.element === id).length;
}

function countRegion(id) {
  return works().filter((item) => item.region === id).length;
}

function sigil(id) {
  const item = elementById(id);
  return `<img class="vision-mark" src="img/visions/${item.id}.png?v=4" alt="${item.name}之眼">`;
}

function plum() {
  return `<img class="plum" src="img/inteyvat.png" alt="">`;
}

function hold(elementId) {
  const item = elementById(elementId);
  return `<span class="hold" style="--accent:${item.color}"><img class="hold-vision" src="img/visions/${item.id}.png?v=4" alt=""></span>`;
}

function artSrc(work) {
  if (work._preview) return work._preview;
  const file = work.file || `${work.id}.webp`;
  return `art/${encodeURIComponent(file)}?v=${encodeURIComponent(work.date || "")}`;
}

function figure(work) {
  if (work._preview || !work.sample) {
    return `<img alt="${esc(work.name)}的同人立绘" src="${esc(artSrc(work))}" data-element="${esc(work.element)}">`;
  }
  return hold(work.element);
}

function bindPlates(root) {
  root.querySelectorAll("img[data-element]").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.dataset.fell) return;
      img.dataset.fell = "1";
      const node = document.createElement("template");
      node.innerHTML = hold(img.dataset.element);
      img.replaceWith(node.content.firstElementChild);
    });
  });
}

function notesOf(work) {
  const notes = work.notes || {};
  return {
    light: notes.light || "",
    palette: notes.palette || "",
    brush: notes.brush || ""
  };
}

function colorsOf(work) {
  return (work.colors || []).filter((color) => /^#[0-9a-fA-F]{6}$/.test(color));
}

function parseRoute() {
  const parts = (location.hash.replace(/^#/, "") || "/").split("/").filter(Boolean).map(decodeURIComponent);
  if (parts.length === 0) return { name: "home" };
  if (parts[0] === "c" && parts[1]) return { name: "detail", id: parts[1] };
  if (parts[0] === "e" && parts[1]) return { name: "element", id: parts[1] };
  if (parts[0] === "r" && parts[1]) return { name: "region", id: parts[1] };
  if (parts[0] === "lands") return { name: "lands" };
  if (parts[0] === "all") return { name: "all" };
  if (parts[0] === "studio") return { name: "studio" };
  return { name: "missing" };
}

function setAccent(color) {
  document.documentElement.style.setProperty("--accent", color || "#74C2A8");
}

function arch(work) {
  const element = elementById(work.element);
  return `<a class="arch" href="#/c/${esc(work.id)}" style="--accent:${element.color}">
    <span class="arch-window">${figure(work, "")}</span>
    <span class="arch-name">${esc(work.name)}</span>
    <span class="arch-meta">${esc(element.name)}</span>
  </a>`;
}

function compass(current) {
  return `<div class="compass">${ELEMENTS.map((item) => `<a href="#/e/${item.id}" style="--accent:${item.color}" ${current === item.id ? 'aria-current="page"' : ""}>
      <span class="disc">${sigil(item.id)}</span>
      <span class="compass-name">${item.name} <em>· ${countElement(item.id)}</em></span>
    </a>`).join("")}</div>`;
}

function renderHome() {
  const hero = works().find((item) => item.hero) || works()[0];
  const element = hero ? elementById(hero.element) : ELEMENTS[0];
  setAccent(element.color);
  const samples = works().some((item) => item.sample);
  const vision = hero ? `<a class="vision" href="#/c/${esc(hero.id)}" aria-label="打开${esc(hero.name)}">
      <span class="vision-gold"><span class="vision-dark">${figure(hero)}</span></span>
      ${hero._preview || !hero.sample ? `<span class="socket">${sigil(element.id)}</span>` : ""}
    </a>` : `<div class="vision"><span class="vision-gold"><span class="vision-dark"></span></span></div>`;
  const bands = HOME_REGIONS.map((id) => {
    const region = regionById(id);
    const list = works().filter((item) => item.region === id).slice(0, 5);
    return `<section class="band">
      <div class="band-head">
        <h2>${region.name}</h2>
        <p class="band-note">${esc(region.note)}</p>
        <a class="more" href="#/r/${region.id}">查看全部</a>
      </div>
      <div class="arches">${list.length ? list.map(arch).join("") : `<p class="hint">这里还空着。</p>`}</div>
    </section>`;
  }).join("");
  app.innerHTML = `<section class="hero">
      <div>
        <p class="kicker">绢本长卷</p>
        <h1 class="display-title">提瓦特绘卷</h1>
        <span class="rule"></span>
        <p class="lede">个人同人立绘。神之眼是画框，元素是翻卷的轴，名号旁边只留绘者自己的手记。</p>
        <ul class="stats">
          <li><a href="#/all"><strong>${works().length}</strong><span>幅</span></a></li>
          <li><a href="#/e/anemo"><strong>${ELEMENTS.length}</strong><span>元素</span></a></li>
          <li><a href="#/lands"><strong>${REGIONS.length}</strong><span>国邦</span></a></li>
        </ul>
        ${samples ? `<p class="sample-note">神之眼标着还没换上画的位置。在绘者案头选一次图就会留在这台浏览器里。</p>` : ""}
      </div>
      ${vision}
    </section>
    <section class="axis" aria-label="元素">
      <p class="axis-label">元素为轴</p>
      ${compass()}
    </section>
    ${bands}`;
  bindPlates(app);
}

function renderGallery(title, note, list, accent) {
  setAccent(accent);
  app.innerHTML = `<header class="page-head">
      <p class="kicker">绢本</p>
      <h1>${esc(title)}</h1>
      <p>${esc(note)}</p>
    </header>
    <div class="axis">${compass(title && elementById(list[0]?.element).name === title ? list[0].element : "")}</div>
    ${list.length ? `<div class="gallery">${list.map(arch).join("")}</div>` : `<p class="empty">这里还空着。到绘者案头写上第一条，选一次图就会存住。</p>`}`;
  const current = ELEMENTS.find((item) => item.name === title);
  if (current) {
    app.querySelectorAll(`.compass a[href="#/e/${current.id}"]`).forEach((link) => link.setAttribute("aria-current", "page"));
  }
  bindPlates(app);
}

function renderLands() {
  setAccent("#C9A96A");
  app.innerHTML = `<header class="page-head"><p class="kicker">国邦</p><h1>七国</h1><p>首页只展开蒙德、璃月、稻妻。其余从这里进入。</p></header>
    <div class="lands">${REGIONS.map((region) => {
      const first = works().find((item) => item.region === region.id);
      const thumb = first ? figure(first) : `<span class="land-empty"></span>`;
      return `<a class="land" href="#/r/${region.id}">${thumb}<span><h2>${region.name}</h2><p>${countRegion(region.id)} 幅 · ${esc(region.note)}</p></span></a>`;
    }).join("")}</div>`;
  bindPlates(app);
}

function renderDetail(id) {
  const work = findWork(id);
  if (!work) {
    setAccent("#C9A96A");
    app.innerHTML = `<p class="empty">这一幅不在卷里。<a href="#/">回到卷首</a></p>`;
    return;
  }
  const element = elementById(work.element);
  const region = regionById(work.region);
  const notes = notesOf(work);
  const colors = colorsOf(work);
  const index = works().findIndex((item) => item.id === work.id);
  const prev = index > 0 ? works()[index - 1] : null;
  const next = index < works().length - 1 ? works()[index + 1] : null;
  setAccent(element.color);
  document.title = `${work.name} · 提瓦特绘卷`;
  const colorBlock = colors.length ? `<section class="block"><h2>取色</h2><ul class="swatches">${colors.map((color) => `<li><i style="background:${color}"></i><span>${color.toUpperCase()}</span></li>`).join("")}</ul></section>` : "";
  const noteBlock = (notes.light || notes.palette || notes.brush) ? `<section class="block"><h2>画面笔记</h2><dl class="log">
      ${notes.light ? `<div><dt>光源</dt><dd>${esc(notes.light)}</dd></div>` : ""}
      ${notes.palette ? `<div><dt>主色</dt><dd>${esc(notes.palette)}</dd></div>` : ""}
      ${notes.brush ? `<div><dt>笔刷</dt><dd>${esc(notes.brush)}</dd></div>` : ""}
    </dl></section>` : "";
  app.innerHTML = `<article class="detail">
    <div class="plate">
      ${figure(work, "")}
      <label class="upload-btn">换上这幅画<input type="file" accept="image/*" data-pick="${esc(work.id)}" hidden></label>
    </div>
    <div class="dossier">
      <p class="status" id="status"></p>
      <p class="crumb"><a href="#/">绘卷</a> / <a href="#/r/${region.id}">${region.name}</a> / ${esc(work.name)}</p>
      <h1 class="char-name">${esc(work.name)}</h1>
      ${work.epithet ? `<p class="epithet">${esc(work.epithet)}</p>` : ""}
      <p><span class="element-pill">${sigil(element.id, element.color)}${element.name}元素</span></p>
      <p class="meta-line">${esc(work.weapon || "未记武器")} · ${esc(work.date || "未记日期")}</p>
      ${work.essay ? `<section class="block"><h2>绘者手记</h2><p>${esc(work.essay)}</p></section>` : ""}
      ${colorBlock}
      ${noteBlock}
      ${(prev || next) ? `<nav class="pager">${prev ? `<a href="#/c/${esc(prev.id)}">上一幅 · ${esc(prev.name)}</a>` : "<span></span>"} ${next ? `<a href="#/c/${esc(next.id)}">${esc(next.name)} · 下一幅</a>` : "<span></span>"}</nav>` : ""}
      <p class="legal">${LEGAL}</p>
    </div>
  </article>`;
  bindPlates(app);
}

function blankWork() {
  return {
    id: "",
    name: "",
    epithet: "",
    element: "anemo",
    region: "mondstadt",
    weapon: "单手剑",
    date: new Date().toISOString().slice(0, 10),
    hero: false,
    sample: false,
    essay: "",
    colors: ["#74C2A8", "#0A0E14", "#F4EDE0", "#C9A96A", "#9AA5B2"],
    notes: { light: "", palette: "", brush: "" }
  };
}

function formWork() {
  const current = editingId ? findWork(editingId) : null;
  return current || blankWork();
}

function renderStudio() {
  setAccent("#C9A96A");
  document.title = "绘者案头 · 提瓦特绘卷";
  const work = formWork();
  const notes = notesOf(work);
  const colors = [...colorsOf(work)];
  while (colors.length < 5) colors.push("#000000");
  app.innerHTML = `<section class="studio">
    <p class="kicker">绘者案头</p>
    <h1 class="display-title" style="font-size:48px">放入一幅</h1>
    <p class="studio-lead"><strong>不需要管理端，也不需要账号。</strong>画册只认两样东西：<code>art/{id}.webp</code>，和 <code>data/index.json</code>。这页改的是浏览器里的名录，预览会立刻跟着变；要留下，就下载这份 JSON 盖回去，或在 Chrome / Edge 里直接写进站点文件夹。</p>
    <p class="status" id="status"></p>
    <div class="studio-grid">
      <div>
        <div class="actions">
          <button class="btn tiny" type="button" data-act="new">新的一条</button>
        </div>
        <div class="work-list">${works().map((item) => `<div class="work-row${item.id === editingId ? " active" : ""}">
            <p>${esc(item.name)} <small>${esc(elementById(item.element).name)} · ${esc(regionById(item.region).name)}${item.hero ? " · 圆窗" : ""}${item._preview ? " · 已存画稿" : ""}${item.sample ? " · 待上传" : ""}</small></p>
            <div class="row-actions">
              <button class="btn tiny" type="button" data-act="up" data-id="${esc(item.id)}">上</button>
              <button class="btn tiny" type="button" data-act="down" data-id="${esc(item.id)}">下</button>
              <button class="btn tiny" type="button" data-act="edit" data-id="${esc(item.id)}">改</button>
            </div>
          </div>`).join("") || `<p class="hint">名录是空的。</p>`}</div>
      </div>
      <form id="studio-form" class="stack" onsubmit="event.preventDefault()">
        <div class="picker">
          ${work._preview ? `<img class="picker-preview" alt="" src="${esc(work._preview)}">` : hold(work.element).replace('class="hold"', 'class="hold picker-preview"')}
          <label class="btn solid">选择图片，立刻保存<input name="image" type="file" accept="image/*" hidden></label>
          <p class="hint">先在左侧点「改」，再选图。选中后不用再按一次保存，画会马上出现。</p>
        </div>
        <div class="form-grid">
          <label>id（文件名）<input name="id" required pattern="[a-z0-9-]+" value="${esc(work.id)}" ${editingId ? "readonly" : ""} placeholder="venti"></label>
          <label>名字<input name="name" required value="${esc(work.name)}"></label>
          <label>名号<input name="epithet" value="${esc(work.epithet || "")}"></label>
          <label>日期<input name="date" type="date" value="${esc(work.date || "")}"></label>
          <label>元素<select name="element">${ELEMENTS.map((item) => `<option value="${item.id}" ${item.id === work.element ? "selected" : ""}>${item.name}</option>`).join("")}</select></label>
          <label>地区<select name="region">${REGIONS.map((item) => `<option value="${item.id}" ${item.id === work.region ? "selected" : ""}>${item.name}</option>`).join("")}</select></label>
          <label>武器<select name="weapon">${WEAPONS.map((item) => `<option ${item === work.weapon ? "selected" : ""}>${esc(item)}</option>`).join("")}</select></label>
          <div class="checks span-2"><label><input name="hero" type="checkbox" ${work.hero ? "checked" : ""}> 放进首屏圆窗</label><label><input name="sample" type="checkbox" ${work.sample ? "checked" : ""}> 仍是占位样例</label></div>
          <label class="span-2">绘者手记<textarea name="essay">${esc(work.essay || "")}</textarea></label>
          <label class="span-2">取色（从你的画里吸五个色）
            <span class="colors-edit">${colors.slice(0, 5).map((color, index) => `<input name="color-${index}" type="color" value="${color}">`).join("")}</span>
          </label>
          <label>光源<input name="light" value="${esc(notes.light)}"></label>
          <label>主色<input name="palette" value="${esc(notes.palette)}"></label>
          <label class="span-2">笔刷<input name="brush" value="${esc(notes.brush)}"></label>
        </div>
        <div class="actions">
          <button class="btn solid" type="button" data-act="save">${editingId ? "更新这一条" : "加入名录"}</button>
          ${editingId ? `<button class="btn danger" type="button" data-act="delete" data-id="${esc(editingId)}">从名录移除</button>` : ""}
          <button class="btn" type="button" data-act="write-dir">拷到文件夹</button>
        </div>
        <p class="hint">id 用小写英文和连字符。勾了「首屏圆窗」的那一幅会出现在首页右边。手机里的 HEIC 请先另存为 JPG。本机若安装了字体家族名为 HouZunSongTi 的猴尊宋体，标题会用它。</p>
      </form>
    </div>
  </section>`;
}

function readForm(form) {
  const data = Object.fromEntries(new FormData(form).entries());
  return {
    id: String(data.id || "").trim(),
    name: String(data.name || "").trim(),
    epithet: String(data.epithet || "").trim(),
    element: data.element,
    region: data.region,
    weapon: data.weapon,
    date: data.date,
    hero: form.hero.checked,
    sample: form.sample.checked,
    essay: String(data.essay || "").trim(),
    colors: [0, 1, 2, 3, 4].map((index) => String(data[`color-${index}`] || "")),
    notes: {
      light: String(data.light || "").trim(),
      palette: String(data.palette || "").trim(),
      brush: String(data.brush || "").trim()
    }
  };
}

function exportCatalog() {
  return {
    title: catalog.title || "提瓦特绘卷",
    artist: catalog.artist || "",
    works: works().map((work) => {
      const copy = { ...work, file: `${work.id}.webp` };
      delete copy._preview;
      delete copy._blob;
      return copy;
    })
  };
}

function openDb() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("teyvat-scroll", 1);
    request.onupgradeneeded = () => {
      const base = request.result;
      if (!base.objectStoreNames.contains("meta")) base.createObjectStore("meta");
      if (!base.objectStoreNames.contains("images")) base.createObjectStore("images");
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idbGet(store, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readonly");
    const request = tx.objectStore(store).get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function idbSet(store, key, value) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).put(value, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

function idbDelete(store, key) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(store, "readwrite");
    tx.objectStore(store).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function persistCatalog() {
  if (!db) return;
  await idbSet("meta", "catalog", exportCatalog());
}

function upsert(work) {
  const list = works();
  const index = list.findIndex((item) => item.id === work.id);
  const previous = index >= 0 ? list[index] : null;
  if (work.hero) list.forEach((item) => { item.hero = false; });
  const next = { ...(previous || {}), ...work, file: `${work.id}.webp` };
  if (previous?._preview && !work._preview) next._preview = previous._preview;
  if (work._preview) {
    if (previous?._preview && previous._preview !== work._preview) URL.revokeObjectURL(previous._preview);
    next._preview = work._preview;
    next._blob = work._blob;
    next.sample = false;
  }
  if (index >= 0) list[index] = next;
  else list.push(next);
  catalog.works = list;
  editingId = work.id;
}

async function fileToWebp(file) {
  const maxEdge = 2000;
  let source = null;
  let sourceUrl = "";
  try {
    source = await createImageBitmap(file);
  } catch (error) {
    sourceUrl = URL.createObjectURL(file);
    source = await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("decode"));
      img.src = sourceUrl;
    });
  }
  const width = source.width || source.naturalWidth;
  const height = source.height || source.naturalHeight;
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext("2d").drawImage(source, 0, 0, canvas.width, canvas.height);
  if (source.close) source.close();
  if (sourceUrl) URL.revokeObjectURL(sourceUrl);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/webp", 0.9))
    || await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error("decode");
  return blob;
}

async function storeImage(id, file) {
  const work = findWork(id);
  if (!work) throw new Error("missing");
  const blob = await fileToWebp(file);
  if (work._preview) URL.revokeObjectURL(work._preview);
  work._preview = URL.createObjectURL(blob);
  work._blob = blob;
  work.sample = false;
  await persistCatalog();
  await idbSet("images", id, blob);
}

function downloadJson() {
  const blob = new Blob([JSON.stringify(exportCatalog(), null, 2) + "\n"], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "index.json";
  link.click();
  URL.revokeObjectURL(link.href);
  const status = document.querySelector("#status");
  if (status) status.textContent = "已下载名录。画稿本身在这台浏览器里，这份 JSON 不含图片。";
}

async function writeDirectory() {
  const status = document.querySelector("#status");
  if (!window.showDirectoryPicker) {
    downloadJson();
    if (status) status.textContent = "这个浏览器不能直接写文件夹，已改为下载 index.json。";
    return;
  }
  const dir = await window.showDirectoryPicker({ mode: "readwrite" });
  const dataDir = await dir.getDirectoryHandle("data", { create: true });
  const jsonHandle = await dataDir.getFileHandle("index.json", { create: true });
  const writer = await jsonHandle.createWritable();
  await writer.write(JSON.stringify(exportCatalog(), null, 2) + "\n");
  await writer.close();
  const pending = [];
  for (const item of works()) {
    const blob = item._blob || await idbGet("images", item.id);
    if (blob instanceof Blob) pending.push({ id: item.id, blob });
  }
  if (pending.length) {
    const artDir = await dir.getDirectoryHandle("art", { create: true });
    for (const item of pending) {
      const handle = await artDir.getFileHandle(`${item.id}.webp`, { create: true });
      const stream = await handle.createWritable();
      await stream.write(item.blob);
      await stream.close();
    }
  }
  if (status) status.textContent = pending.length ? `已拷出 ${pending.length} 张画稿和名录。平时浏览不用做这一步。` : "名录已拷出。这台浏览器里还没有画稿。";
}

function move(id, step) {
  const list = works();
  const index = list.findIndex((item) => item.id === id);
  const target = index + step;
  if (index < 0 || target < 0 || target >= list.length) return;
  const [item] = list.splice(index, 1);
  list.splice(target, 0, item);
  persistCatalog().then(() => draw());
}

function renderFooter(route) {
  if (route.name === "detail") {
    foot.innerHTML = "";
    return;
  }
  foot.innerHTML = `<div class="foot">
    <nav class="foot-lands" aria-label="国邦">
      ${REGIONS.map((region) => `<a href="#/r/${region.id}">${region.name}</a>`).join("")}
    </nav>
    <p class="legal">${LEGAL}</p>
  </div>`;
}

function draw() {
  const route = parseRoute();
  document.body.dataset.page = route.name;
  robots.setAttribute("content", route.name === "studio" ? "noindex" : "index,follow");
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const on = (route.name === "home" && link.getAttribute("href") === "#/")
      || (route.name === "lands" && link.getAttribute("href") === "#/lands")
      || (route.name === "all" && link.getAttribute("href") === "#/all")
      || (route.name === "studio" && link.getAttribute("href") === "#/studio");
    if (on) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  if (route.name !== "detail" && route.name !== "studio") document.title = "提瓦特绘卷";
  if (route.name === "home") renderHome();
  else if (route.name === "element") {
    const element = elementById(route.id);
    renderGallery(element.name, `${element.name}之一轴。数字是这一轴上的幅数，不是游戏里的属性筛选。`, works().filter((item) => item.element === route.id), element.color);
  } else if (route.name === "region") {
    const region = regionById(route.id);
    renderGallery(region.name, region.note, works().filter((item) => item.region === route.id), "#C9A96A");
  } else if (route.name === "all") {
    renderGallery("全卷", "按名录顺序展开。首页每条长卷只取该国前五幅，这里才是全部。", works(), "#C9A96A");
  } else if (route.name === "lands") renderLands();
  else if (route.name === "detail") renderDetail(route.id);
  else if (route.name === "studio") renderStudio();
  else {
    setAccent("#C9A96A");
    app.innerHTML = `<p class="empty">没有这一页。<a href="#/">回到卷首</a></p>`;
  }
  renderFooter(route);
  window.scrollTo(0, 0);
}

document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-act]");
  if (!button) return;
  const act = button.dataset.act;
  const id = button.dataset.id;
  if (act === "edit") {
    editingId = id;
    draw();
  } else if (act === "new") {
    editingId = "";
    draw();
  } else if (act === "up") move(id, -1);
  else if (act === "down") move(id, 1);
  else if (act === "delete") {
    if (!confirm("从这台浏览器的名录里拿掉这一条？画稿也会一起删掉。")) return;
    catalog.works = works().filter((item) => item.id !== id);
    editingId = "";
    Promise.all([persistCatalog(), db ? idbDelete("images", id) : Promise.resolve()]).then(() => draw());
  } else if (act === "save") {
    const form = document.querySelector("#studio-form");
    if (form) saveStudio(form);
  } else if (act === "download") downloadJson();
  else if (act === "write-dir") {
    writeDirectory().catch((error) => {
      const status = document.querySelector("#status");
      if (status) status.textContent = error && error.name === "AbortError" ? "已取消选择文件夹。" : "没能写入。可以改用下载 index.json。";
    });
  }
});

async function saveStudio(form) {
  const work = readForm(form);
  if (!/^[a-z0-9-]+$/.test(work.id)) {
    document.querySelector("#status").textContent = "id 只能用小写英文、数字和连字符。";
    return;
  }
  if (!editingId && findWork(work.id)) {
    document.querySelector("#status").textContent = "这个 id 已经在卷里。";
    return;
  }
  const imageInput = form.elements.namedItem("image");
  const image = imageInput && imageInput.files ? imageInput.files[0] : null;
  if (image) {
    try {
      const blob = await fileToWebp(image);
      work._preview = URL.createObjectURL(blob);
      work._blob = blob;
      work.sample = false;
    } catch (error) {
      const status = document.querySelector("#status");
      if (status) status.textContent = "这张图没有读进去。请换一张 JPG 或 PNG。手机里的 HEIC 要先另存成 JPG。";
      return;
    }
  }
  upsert(work);
  try {
    await persistCatalog();
    if (work._blob) await idbSet("images", work.id, work._blob);
  } catch (error) {
    document.querySelector("#status").textContent = "名录写进浏览器时失败了，这页还能看，刷新后可能丢失。";
    draw();
    return;
  }
  draw();
  const status = document.querySelector("#status");
  if (status) status.textContent = work._blob ? "画稿已存在这台浏览器里，刷新也不会丢。" : "条目已存下。还没有选图片。";
}

document.addEventListener("change", async (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.type !== "file") return;
  const file = input.files && input.files[0];
  if (!file) return;
  const status = document.querySelector("#status");
  if (input.dataset.pick) {
    if (status) status.textContent = "正在读入这张图…";
    try {
      await storeImage(input.dataset.pick, file);
      draw();
      const next = document.querySelector("#status");
      if (next) next.textContent = "这幅画已经换上，并存在这台浏览器里。";
    } catch (error) {
      const next = document.querySelector("#status");
      if (next) next.textContent = "这张图没有读进去。请换一张 JPG 或 PNG。";
    }
    return;
  }
  const form = input.form;
  if (!form || form.id !== "studio-form") return;
  const id = String(new FormData(form).get("id") || "").trim();
  if (!/^[a-z0-9-]+$/.test(id) || !findWork(id)) {
    if (status) status.textContent = "先在左侧点「改」，选中要换画的那一条，再选图片。";
    return;
  }
  if (status) status.textContent = "正在读入这张图…";
  await saveStudio(form);
});

document.addEventListener("submit", (event) => {
  if (!event.target || event.target.id !== "studio-form") return;
  event.preventDefault();
  saveStudio(event.target);
});

window.addEventListener("hashchange", draw);

async function boot() {
  const response = await fetch("data/index.json", { cache: "no-store" });
  if (!response.ok) throw new Error(String(response.status));
  const seed = await response.json();
  seed.works = seed.works || [];
  db = await openDb();
  const saved = await idbGet("meta", "catalog");
  catalog = saved && Array.isArray(saved.works) && saved.works.length ? saved : seed;
  if (!(saved && Array.isArray(saved.works) && saved.works.length)) await persistCatalog();
  for (const work of works()) {
    const blob = await idbGet("images", work.id);
    if (blob instanceof Blob) {
      work._blob = blob;
      work._preview = URL.createObjectURL(blob);
      work.sample = false;
    }
  }
  draw();
}

boot().catch(() => {
  app.innerHTML = `<p class="empty">名录没有读到。请在 teyvat-scroll 目录打开本地服务后再访问，例如：<br><code>python -m http.server 8753</code><br>然后打开 http://127.0.0.1:8753/</p>`;
});
