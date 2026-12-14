// =====================================================================
//  japanesewithhuong.io.vn – tự nhận biết các trang và phân loại
//  Chỉ cần đẩy file .html lên repo, đặt tên theo quy ước:
//
//  1) Theo cấp độ N5 → N1 (ghi n5, n4, n3, n2, n1 trong tên file;
//     không ghi thì tính là N5), kèm mục:
//       n5-tuvung-bai3.html    → N5 · Từ vựng   (bai3-tuvung.html cũ = N5)
//       n4-nguphap-bai26.html  → N4 · Ngữ pháp  (bai3.html cũ = N5 · Ngữ pháp)
//       n3-dochieu-bai1.html   → N3 · Đọc hiểu
//       n2-nghehieu-bai1.html  → N2 · Nghe hiểu
//       n1-jlpt-de1.html       → N1 · Ôn luyện JLPT
//  2) Phân loại riêng (không chia cấp độ):
//       hoithoai-bai1.html     → Hội thoại
//       business-bai1.html     → Tiếng Nhật Business
//       hantu-bai1.html        → Hán tự
//
//  Số bài lấy từ chữ "bai" hoặc "unit" + số trong tên file (bai3 → Bài 3, unit2 → Unit 2).
//  Tên hiển thị lấy từ <title> của file; dòng mô tả lấy từ
//  <meta name="description" content="..."> nếu có.
// =====================================================================
(function () {
const SITE = { owner: "hoc-tieng-nhat", repo: "n5", branch: "main" };

// Thanh chọn trên cùng
const TRACKS = [
  { id: "n5", name: "N5", level: true },
  { id: "n4", name: "N4", level: true },
  { id: "n3", name: "N3", level: true },
  { id: "n2", name: "N2", level: true },
  { id: "n1", name: "N1", level: true },
  { id: "hoithoai", name: "Hội thoại", icon: "💬", color: "#3B7A8C", keys: ["hoithoai"] },
  { id: "business", name: "Tiếng Nhật Business", short: "Business", icon: "💼", color: "#4A4F6A", keys: ["business"] },
  { id: "hantu", name: "Hán tự", icon: "漢", color: "#8C5A2E", keys: ["hantu", "kanji"] },
];
const DEFAULT_TRACK = "n5";

// Các mục bên trong mỗi cấp độ
const CATS = [
  { id: "tuvung",   name: "Từ vựng",       icon: "🔤", color: "#B23A2E", keys: ["tuvung"] },
  { id: "nguphap",  name: "Ngữ pháp",      icon: "📖", color: "#2E5E4E", keys: ["nguphap"] },
  { id: "dochieu",  name: "Đọc hiểu",      icon: "📰", color: "#3B5B8C", keys: ["dochieu"] },
  { id: "nghehieu", name: "Nghe hiểu",     icon: "🎧", color: "#7A4E8C", keys: ["nghehieu"] },
  { id: "jlpt",     name: "Ôn luyện JLPT", icon: "🎯", color: "#C99A3B", keys: ["jlpt"] },
];

// Dự phòng khi không đọc được danh sách từ GitHub (mất mạng, vượt giới hạn…)
const FALLBACK = ["bai1.html", "bai2.html", "bai1-tuvung.html", "hantu-unit1.html"];

// Mô tả cho các trang cũ chưa có <meta name="description">
const DESC = {
  "bai1.html": "は · です · じゃ ありません · ですか · も · の · ～さん",
  "bai2.html": "これ／それ／あれ · この／その／あの · そうです · ～か、～か · の · お～ · そうですか",
  "bai1-tuvung.html": "41 từ · thẻ ghi nhớ · trắc nghiệm",
};

const SKIP = ["index.html", "404.html"];

// Trả về { track, cat } hoặc null nếu file không thuộc phân loại nào
function classify(file) {
  const f = file.toLowerCase();
  if (!f.endsWith(".html") || SKIP.includes(f)) return null;
  const flat = f.replace(/[-_ .]/g, "");
  for (const t of TRACKS) if (t.keys && t.keys.some((k) => flat.includes(k))) return { track: t.id, cat: null };
  const m = f.match(/(?:^|[^a-z0-9])n([1-5])(?![0-9])/);
  const track = m ? "n" + m[1] : DEFAULT_TRACK;
  for (const c of CATS) if (c.keys.some((k) => flat.includes(k))) return { track, cat: c.id };
  if (/^bai\d+\.html$/.test(f)) return { track, cat: "nguphap" }; // trang ngữ pháp kiểu cũ
  return null;
}
const lessonNo = (file) => { const m = file.toLowerCase().match(/(?:bai|unit)[-_]?(\d+)/); return m ? +m[1] : null; };
const numLabel = (file) => (/unit/i.test(file) ? "Unit " : "Bài ");

async function listFiles() {
  const KEY = "jwh-files-v1";
  try {
    const c = JSON.parse(sessionStorage.getItem(KEY) || "null");
    if (c && Date.now() - c.t < 5 * 60 * 1000) return c.files;
  } catch (e) {}
  try {
    const r = await fetch(`https://api.github.com/repos/${SITE.owner}/${SITE.repo}/contents/?ref=${SITE.branch}`);
    if (!r.ok) throw new Error(r.status);
    const files = (await r.json()).filter((x) => x.type === "file").map((x) => x.name);
    try { sessionStorage.setItem(KEY, JSON.stringify({ t: Date.now(), files })); } catch (e) {}
    return files;
  } catch (e) {
    return FALLBACK;
  }
}

async function readMeta(file) {
  const out = { title: "", desc: DESC[file] || "" };
  try {
    const r = await fetch(file, { cache: "no-cache" });
    if (!r.ok) return null; // file chưa có trên web
    const doc = new DOMParser().parseFromString(await r.text(), "text/html");
    out.title = (doc.querySelector("title") || {}).textContent || "";
    const d = doc.querySelector('meta[name="description"]');
    if (d && d.content) out.desc = d.content;
  } catch (e) {}
  return out;
}

async function loadPages() {
  const files = (await listFiles()).filter(classify);
  const metas = await Promise.all(files.map(readMeta));
  return files
    .map((f, i) => metas[i] && Object.assign({ file: f, n: lessonNo(f), title: metas[i].title, desc: metas[i].desc }, classify(f)))
    .filter(Boolean)
    .sort((a, b) => (a.n ?? 9999) - (b.n ?? 9999) || a.file.localeCompare(b.file));
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cleanTitle = (t) => t.replace(/\s*[–-]\s*Minna no Nihongo\s*$/i, "").replace(/\s+Minna no Nihongo\s*$/i, "").replace(/^Ôn tập\s+/i, "").trim();
const trackOf = (id) => TRACKS.find((t) => t.id === id);
const card = (p, color, icon) => `<a class="lesson" href="${esc(p.file)}">
  <span class="no" style="background:${color}">${p.n ?? icon}</span>
  <span><h3>${p.n ? numLabel(p.file) + p.n : esc(cleanTitle(p.title) || p.file)}</h3><p>${esc(p.desc || cleanTitle(p.title))}</p></span></a>`;

const css = `
  .lnav { max-width: 960px; margin: 0 auto; padding: 14px 24px 0; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 14px; }
  .lnav a { text-decoration: none; color: #1F2430; background: #F5EEEE; padding: 7px 14px; border-radius: 999px; font-weight: 600; }
  .lnav a:hover { background: #EFD9D6; }
  .lnav a.cur { background: #B23A2E; color: #fff; }
  .lnav a.trk { background: #1F2430; color: #fff; }
  .lnav .sp { flex: 1; }
  .lnav a.off { opacity: .35; pointer-events: none; }
  .lsub { max-width: 960px; margin: 0 auto; padding: 10px 24px 0; display: flex; gap: 6px; flex-wrap: wrap; font-size: 14px; }
  .lsub a { text-decoration: none; color: #2E5E4E; background: #E3ECE8; padding: 6px 14px; border-radius: 8px; font-weight: 600; }
  .lsub a.cur { background: #2E5E4E; color: #fff; }
  .tracks { position: sticky; top: 0; z-index: 5; background: #fff; border-bottom: 1px solid #E6E1E1; }
  .tracks div { max-width: 960px; margin: 0 auto; padding: 12px 24px; display: flex; gap: 8px; flex-wrap: wrap; }
  .tracks button { border: 2px solid #1F2430; background: #fff; color: #1F2430; font: inherit; font-size: 16px; font-weight: 800; padding: 7px 16px; border-radius: 12px; cursor: pointer; }
  .tracks button small { font-size: 12px; font-weight: 600; color: #5B6475; margin-left: 6px; }
  .tracks button.on { background: #1F2430; color: #fff; }
  .tracks button.on small { color: #E6E1E1; }
  .tracks button.lv { min-width: 64px; }
  .tracks .gap { width: 10px; }
  .trackhead { display: flex; align-items: center; gap: 14px; margin: 0 0 18px; }
  .trackhead .badge { min-width: 64px; height: 64px; padding: 0 10px; border-radius: 50%; background: #B23A2E; color: #fff; display: grid; place-items: center; font-size: 24px; font-weight: 800; }
  .trackhead h2 { margin: 0; font-size: 26px; }
  .trackhead p { margin: 0; color: #5B6475; font-size: 14px; }
  .cats { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 28px; }
  .cats a { text-decoration: none; color: #1F2430; background: #F5EEEE; padding: 10px 16px; border-radius: 12px; font-weight: 700; font-size: 15px; }
  .cats a:hover { background: #EFD9D6; }
  .cats a small { color: #5B6475; font-weight: 600; margin-left: 6px; }
  .cat { margin-bottom: 36px; scroll-margin-top: 80px; }
  .cat > h3 { display: flex; align-items: center; gap: 12px; font-size: 22px; margin: 0 0 14px; }
  .cat > h3 .ic { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; font-size: 20px; flex: none; }
  .cat > h3 small { color: #5B6475; font-size: 14px; font-weight: 600; }
  .lessons { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
  .lesson { display: flex; gap: 14px; align-items: flex-start; text-decoration: none; color: #1F2430; background: #F5EEEE; border-radius: 16px; padding: 18px; transition: transform .15s; }
  .lesson:hover { transform: translateY(-2px); background: #EFD9D6; }
  .lesson .no { width: 48px; height: 48px; border-radius: 50%; color: #fff; display: grid; place-items: center; font-size: 20px; font-weight: 700; flex: none; }
  .lesson h3 { margin: 2px 0 4px; font-size: 18px; }
  .lesson p { margin: 0; color: #5B6475; font-size: 14px; line-height: 1.6; font-family: "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif; }
  .empty { color: #5B6475; background: #FAF7F7; border: 1px dashed #E6E1E1; border-radius: 14px; padding: 18px; font-size: 15px; }
  .loading { color: #5B6475; }
  @media (max-width: 600px) { .tracks button { font-size: 14px; padding: 6px 11px; } .tracks .gap { display: none; } }
  @media (prefers-reduced-motion: reduce) { .lesson { transition: none; } }`;
const st = document.createElement("style");
st.textContent = css;
document.head.appendChild(st);

// ---------- Trang chủ ----------
const list = document.getElementById("lessonList");
if (list) {
  // Thanh chọn trên cùng, đặt ngay dưới phần đầu trang
  const bar = document.createElement("nav");
  bar.className = "tracks";
  bar.setAttribute("aria-label", "Phân loại");
  const hero = document.querySelector(".hero");
  (hero || list).insertAdjacentElement(hero ? "afterend" : "beforebegin", bar);
  list.innerHTML = `<p class="loading">Đang tải danh sách bài…</p>`;

  loadPages().then((pages) => {
    const fromHash = () => { const id = (location.hash.slice(1).split("-")[0] || "").toLowerCase(); return trackOf(id) ? id : null; };
    let saved = null; try { saved = localStorage.getItem("jwh-track"); } catch (e) {}
    let cur = fromHash() || (trackOf(saved) ? saved : DEFAULT_TRACK);

    function render() {
      bar.innerHTML = `<div>${TRACKS.map((t, i) => (i > 0 && !t.level && TRACKS[i - 1].level ? `<span class="gap"></span>` : "") +
        `<button class="${t.level ? "lv " : ""}${t.id === cur ? "on" : ""}" aria-pressed="${t.id === cur}" data-t="${t.id}">${t.icon && !t.level ? t.icon + " " : ""}${t.short || t.name}<small>${pages.filter((p) => p.track === t.id).length}</small></button>`).join("")}</div>`;
      bar.querySelectorAll("button").forEach((b) => b.onclick = () => {
        cur = b.dataset.t;
        try { localStorage.setItem("jwh-track", cur); } catch (e) {}
        history.replaceState(null, "", "#" + cur);
        render();
        window.scrollTo({ top: 0 });
      });

      const T = trackOf(cur), inT = pages.filter((p) => p.track === cur);
      let html = `<div class="trackhead"><span class="badge" style="background:${T.color || "#B23A2E"}">${T.level ? T.name : T.icon}</span>
        <span><h2>${T.level ? "Cấp độ " + T.name : T.name}</h2><p>${inT.length} bài</p></span></div>`;
      if (T.level) {
        const by = (id) => inT.filter((p) => p.cat === id);
        html += `<nav class="cats">${CATS.map((c) => `<a href="#${cur}-${c.id}">${c.icon} ${c.name}<small>${by(c.id).length}</small></a>`).join("")}</nav>` +
          CATS.map((c) => {
            const ps = by(c.id);
            return `<section class="cat" id="${cur}-${c.id}">
              <h3><span class="ic" style="background:${c.color}22">${c.icon}</span>${c.name} <small>${ps.length ? ps.length + " bài" : ""}</small></h3>
              ${ps.length ? `<div class="lessons">${ps.map((p) => card(p, c.color, c.icon)).join("")}</div>` : `<div class="empty">Sắp có bài ${c.name.toLowerCase()} ${T.name}.</div>`}
            </section>`;
          }).join("");
      } else {
        html += inT.length ? `<div class="lessons">${inT.map((p) => card(p, T.color, T.icon)).join("")}</div>` : `<div class="empty">Sắp có bài ${T.name}.</div>`;
      }
      list.innerHTML = html;
    }
    render();
    if (location.hash.includes("-")) { const t = document.getElementById(location.hash.slice(1).toLowerCase()); if (t) t.scrollIntoView(); }
  });
}

// ---------- Thanh điều hướng trên mỗi trang bài ----------
const nav = document.getElementById("lessonNav");
if (nav) {
  const me = decodeURIComponent(location.pathname.split("/").pop() || "");
  nav.className = "lnav";
  nav.innerHTML = `<a href="index.html">🏠 Trang chủ</a>`;
  loadPages().then((pages) => {
    const info = pages.find((p) => p.file === me) || Object.assign({ file: me, n: lessonNo(me) }, classify(me));
    const T = trackOf(info.track);
    if (!T) return;
    const C = CATS.find((c) => c.id === info.cat);
    const same = pages.filter((p) => p.track === info.track && p.cat === info.cat);
    const i = same.findIndex((p) => p.file === me);
    const prev = i > 0 ? same[i - 1] : null, next = i >= 0 ? same[i + 1] : null;
    nav.innerHTML =
      `<a href="index.html">🏠 Trang chủ</a><a href="index.html#${T.id}" class="trk">${T.level ? T.name : T.icon + " " + T.name}</a>` +
      (C ? `<a href="index.html#${T.id}-${C.id}" class="cur">${C.icon} ${C.name}</a>` : "") +
      `<span class="sp"></span>` +
      `<a href="${prev ? esc(prev.file) : "#"}" class="${prev ? "" : "off"}">← Bài trước</a>` +
      `<a href="${next ? esc(next.file) : "#"}" class="${next ? "" : "off"}">Bài sau →</a>`;
    // Các mục khác của cùng cấp độ và cùng số bài (vd N5 · Bài 1: Từ vựng | Ngữ pháp)
    if (T.level && info.n != null) {
      const sib = pages.filter((p) => p.track === T.id && p.n === info.n);
      if (sib.length > 1) {
        const sub = document.createElement("div");
        sub.className = "lsub";
        sub.innerHTML = `<b style="align-self:center;color:#5B6475">${T.name} · Bài ${info.n}:</b>` + CATS.map((c) => {
          const p = sib.find((s) => s.cat === c.id);
          return p ? `<a href="${esc(p.file)}" class="${p.file === me ? "cur" : ""}">${c.icon} ${c.name}</a>` : "";
        }).join("");
        nav.after(sub);
      }
    }
  });
}
})();
