// Danh sách các bài – thêm bài mới chỉ cần thêm một dòng vào đây
const LESSONS = [
  { n: 1, href: "bai1.html", topics: "は · です · じゃ ありません · ですか · も · の · ～さん" },
  { n: 2, href: "bai2.html", topics: "これ／それ／あれ · この／その／あの · そうです · ～か、～か · の · お～ · そうですか" },
];

(function () {
  const css = `
  .lnav { max-width: 960px; margin: 0 auto; padding: 14px 24px 0; display: flex; gap: 8px; align-items: center; flex-wrap: wrap; font-size: 14px; }
  .lnav a { text-decoration: none; color: #1F2430; background: #F5EEEE; padding: 7px 14px; border-radius: 999px; font-weight: 600; }
  .lnav a:hover { background: #EFD9D6; }
  .lnav a.cur { background: #B23A2E; color: #fff; }
  .lnav .sp { flex: 1; }
  .lnav a.off { opacity: .35; pointer-events: none; }
  .lessons { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 16px; }
  .lesson { display: flex; gap: 16px; align-items: flex-start; text-decoration: none; color: #1F2430; background: #F5EEEE; border-radius: 16px; padding: 20px; transition: transform .15s; }
  .lesson:hover { transform: translateY(-2px); background: #EFD9D6; }
  .lesson .no { width: 52px; height: 52px; border-radius: 50%; background: #B23A2E; color: #fff; display: grid; place-items: center; font-size: 22px; font-weight: 700; flex: none; }
  .lesson h3 { margin: 2px 0 6px; font-size: 20px; }
  .lesson p { margin: 0; color: #5B6475; font-size: 14px; line-height: 1.6; font-family: "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif; }
  .lesson span.go { display: inline-block; margin-top: 10px; color: #2E5E4E; font-weight: 700; font-size: 14px; }
  @media (prefers-reduced-motion: reduce) { .lesson { transition: none; } }`;
  const st = document.createElement("style");
  st.textContent = css;
  document.head.appendChild(st);

  // Thanh chuyển bài ở đầu mỗi trang bài học
  const nav = document.getElementById("lessonNav");
  if (nav) {
    const cur = Number(nav.dataset.current);
    const i = LESSONS.findIndex((l) => l.n === cur);
    const prev = LESSONS[i - 1], next = LESSONS[i + 1];
    nav.className = "lnav";
    nav.innerHTML =
      `<a href="index.html">🏠 Trang chủ</a>` +
      LESSONS.map((l) => `<a href="${l.href}" class="${l.n === cur ? "cur" : ""}">Bài ${l.n}</a>`).join("") +
      `<span class="sp"></span>` +
      `<a href="${prev ? prev.href : "#"}" class="${prev ? "" : "off"}">← Bài trước</a>` +
      `<a href="${next ? next.href : "#"}" class="${next ? "" : "off"}">Bài sau →</a>`;
  }

  // Danh sách bài trên trang chủ
  const list = document.getElementById("lessonList");
  if (list) {
    list.className = "lessons";
    list.innerHTML = LESSONS.map((l) => `<a class="lesson" href="${l.href}"><span class="no">${l.n}</span><span><h3>Bài ${l.n} · Ngữ pháp</h3><p>${l.topics}</p><span class="go">Vào ôn tập →</span></span></a>`).join("");
  }
})();
