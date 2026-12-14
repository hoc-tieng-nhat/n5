// =====================================================================
//  japanesewithhuong.io.vn – tự nhận biết các trang và phân mục
//  Chỉ cần đẩy file .html lên repo, đặt tên theo quy ước:
//    tuvung-bai3.html   → Từ vựng        (hoặc bai3-tuvung.html)
//    nguphap-bai3.html  → Ngữ pháp       (bai3.html cũ cũng tính là Ngữ pháp)
//    dochieu-....html   → Đọc hiểu
//    nghehieu-....html  → Nghe hiểu
//    jlpt-....html      → Ôn luyện JLPT
//  Số bài lấy từ chữ "bai" + số trong tên file (bai3 → Bài 3).
//  Tên hiển thị lấy từ thẻ <title> của file; dòng mô tả lấy từ
//  <meta name="description" content="..."> nếu có.
// =====================================================================
(function () {
const SITE = { owner: "hoc-tieng-nhat", repo: "n5", branch: "main" };

const CATS = [
  { id: "tuvung",   name: "Từ vựng",       icon: "🔤", color: "#B23A2E", keys: ["tuvung"] },
  { id: "nguphap",  name: "Ngữ pháp",      icon: "📖", color: "#2E5E4E", keys: ["nguphap"] },
  { id: "dochieu",  name: "Đọc hiểu",      icon: "📰", color: "#3B5B8C", keys: ["dochieu"] },
  { id: "nghehieu", name: "Nghe hiểu",     icon: "🎧", color: "#7A4E8C", keys: ["nghehieu"] },
  { id: "jlpt",     name: "Ôn luyện JLPT", icon: "🎯", color: "#C99A3B", keys: ["jlpt"] },
];

// Dự phòng khi không đọc được danh sách từ GitHub (mất mạng, vượt giới hạn…)
const FALLBACK = ["bai1.html", "bai2.html", "bai1-tuvung.html"];

// Mô tả cho các trang cũ chưa có <meta name="description">
const DESC = {
  "bai1.html": "は · です · じゃ ありません · ですか · も · の · ～さん",
  "bai2.html": "これ／それ／あれ · この／その／あの · そうです · ～か、～か · の · お～ · そうですか",
  "bai1-tuvung.html": "41 từ · thẻ ghi nhớ · trắc nghiệm",
};

const SKIP = ["index.html", "404.html"];

function classify(file) {
  const f = file.toLowerCase();
  if (!f.endsWith(".html") || SKIP.includes(f)) return null;
  const flat = f.replace(/[-_ .]/g, "");
  for (const c of CATS) if (c.keys.some((k) => flat.includes(k))) return c.id;
  if (/^bai\d+\.html$/.test(f)) return "nguphap"; // trang ngữ pháp kiểu cũ
  return null;
}
const lessonNo = (file) => { const m = file.toLowerCase().match(/bai[-_]?(\d+)/); return m ? +m[1] : null; };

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
  const out = { title: "", desc: DESC[file] || "", cat: null };
  try {
    const r = await fetch(file, { cache: "no-cache" });
    if (!r.ok) return null; // file chưa có trên web
    const doc = new DOMParser().parseFromString(await r.text(), "text/html");
    out.title = (doc.querySelector("title") || {}).textContent || "";
    const d = doc.querySelector('meta[name="description"]');
    if (d && d.content) out.desc = d.content;
    const m = doc.querySelector('meta[name="muc"]'); // tuỳ chọn: ép mục, vd <meta name="muc" content="nghehieu">
    if (m && CATS.some((c) => c.id === m.content)) out.cat = m.content;
  } catch (e) {}
  return out;
}

async function loadPages() {
  const files = (await listFiles()).filter(classify);
  const metas = await Promise.all(files.map(readMeta));
  return files
    .map((f, i) => metas[i] && { file: f, cat: metas[i].cat || classify(f), n: lessonNo(f), title: metas[i].title, desc: metas[i].desc })
    .filter(Boolean)
    .sort((a, b) => (a.n ?? 9999) - (b.n ?? 9999) || a.file.localeCompare(b.file));
}

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const cleanTitle = (t) => t.replace(/\s*[–-]\s*Minna no Nihongo\s*$/i, "").replace(/\s+Minna no Nihongo\s*$/i, "").replace(/^Ôn tập\s+/i, "").trim();

  {
  const css = `
  .lnav { max-width: 960px; margin: 0 auto; padding: 14px 24px 0; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 14px; }
  .lnav a { text-decoration: none; color: #1F2430; background: #F5EEEE; padding: 7px 14px; border-radius: 999px; font-weight: 600; }
  .lnav a:hover { background: #EFD9D6; }
  .lnav a.cur { background: #B23A2E; color: #fff; }
  .lnav .sp { flex: 1; }
  .lnav a.off { opacity: .35; pointer-events: none; }
  .lsub { max-width: 960px; margin: 0 auto; padding: 10px 24px 0; display: flex; gap: 6px; flex-wrap: wrap; font-size: 14px; }
  .lsub a { text-decoration: none; color: #2E5E4E; background: #E3ECE8; padding: 6px 14px; border-radius: 8px; font-weight: 600; }
  .lsub a.cur { background: #2E5E4E; color: #fff; }
  .cats { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 28px; }
  .cats a { text-decoration: none; color: #1F2430; background: #F5EEEE; padding: 10px 16px; border-radius: 12px; font-weight: 700; font-size: 15px; }
  .cats a:hover { background: #EFD9D6; }
  .cats a small { color: #5B6475; font-weight: 600; margin-left: 6px; }
  .cat { margin-bottom: 36px; scroll-margin-top: 16px; }
  .cat > h2 { display: flex; align-items: center; gap: 12px; font-size: 22px; margin: 0 0 14px; }
  .cat > h2 .ic { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; font-size: 20px; flex: none; }
  .cat > h2 small { color: #5B6475; font-size: 14px; font-weight: 600; }
  .lessons { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
  .lesson { display: flex; gap: 14px; align-items: flex-start; text-decoration: none; color: #1F2430; background: #F5EEEE; border-radius: 16px; padding: 18px; transition: transform .15s; }
  .lesson:hover { transform: translateY(-2px); background: #EFD9D6; }
  .lesson .no { width: 48px; height: 48px; border-radius: 50%; color: #fff; display: grid; place-items: center; font-size: 20px; font-weight: 700; flex: none; }
  .lesson h3 { margin: 2px 0 4px; font-size: 18px; }
  .lesson p { margin: 0; color: #5B6475; font-size: 14px; line-height: 1.6; font-family: "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif; }
  .empty { color: #5B6475; background: #FAF7F7; border: 1px dashed #E6E1E1; border-radius: 14px; padding: 18px; font-size: 15px; }
  .loading { color: #5B6475; }
  @media (prefers-reduced-motion: reduce) { .lesson { transition: none; } }`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // ---------- Trang chủ ----------
  const list = document.getElementById("lessonList");
  if (list) {
    list.innerHTML = `<p class="loading">Đang tải danh sách bài…</p>`;
    loadPages().then((pages) => {
      const by = (id) => pages.filter((p) => p.cat === id);
      list.innerHTML =
        `<nav class="cats">${CATS.map((c) => `<a href="#${c.id}">${c.icon} ${c.name}<small>${by(c.id).length}</small></a>`).join("")}</nav>` +
        CATS.map((c) => {
          const ps = by(c.id);
          return `<section class="cat" id="${c.id}">
            <h2><span class="ic" style="background:${c.color}22">${c.icon}</span>${c.name} <small>${ps.length ? ps.length + " bài" : ""}</small></h2>
            ${ps.length ? `<div class="lessons">${ps.map((p) => `<a class="lesson" href="${esc(p.file)}">
                <span class="no" style="background:${c.color}">${p.n ?? c.icon}</span>
                <span><h3>${p.n ? "Bài " + p.n : esc(cleanTitle(p.title) || p.file)}</h3><p>${esc(p.desc || cleanTitle(p.title))}</p></span></a>`).join("")}</div>`
              : `<div class="empty">Sắp có bài trong mục này.</div>`}
          </section>`;
        }).join("");
      if (location.hash) { const t = document.querySelector(location.hash); if (t) t.scrollIntoView(); }
    });
  }

  // ---------- Thanh điều hướng trên mỗi trang bài ----------
  const nav = document.getElementById("lessonNav");
  if (nav) {
    const me = decodeURIComponent(location.pathname.split("/").pop() || "");
    nav.className = "lnav";
    nav.innerHTML = `<a href="index.html">🏠 Trang chủ</a>`;
    loadPages().then((pages) => {
      const cur = pages.find((p) => p.file === me);
      const catId = cur ? cur.cat : classify(me);
      const cat = CATS.find((c) => c.id === catId);
      if (!cat) return;
      const same = pages.filter((p) => p.cat === catId);
      const i = same.findIndex((p) => p.file === me);
      const prev = i > 0 ? same[i - 1] : null, next = i >= 0 ? same[i + 1] : null;
      nav.innerHTML =
        `<a href="index.html">🏠 Trang chủ</a><a href="index.html#${cat.id}" class="cur">${cat.icon} ${cat.name}</a>` +
        `<span class="sp"></span>` +
        `<a href="${prev ? esc(prev.file) : "#"}" class="${prev ? "" : "off"}">← Bài trước</a>` +
        `<a href="${next ? esc(next.file) : "#"}" class="${next ? "" : "off"}">Bài sau →</a>`;
      // Các mục khác của cùng số bài (vd Bài 1: Ngữ pháp | Từ vựng)
      const n = cur ? cur.n : lessonNo(me);
      const sib = n == null ? [] : pages.filter((p) => p.n === n);
      if (sib.length > 1) {
        const sub = document.createElement("div");
        sub.className = "lsub";
        sub.innerHTML = `<b style="align-self:center;color:#5B6475">Bài ${n}:</b>` + CATS.map((c) => {
          const p = sib.find((s) => s.cat === c.id);
          return p ? `<a href="${esc(p.file)}" class="${p.file === me ? "cur" : ""}">${c.icon} ${c.name}</a>` : "";
        }).join("");
        nav.after(sub);
      }
    });
  }
}
})();
