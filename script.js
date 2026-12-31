// 자동 처리용 파일입니다. 보통은 고칠 일이 없습니다.
const PARTS = { "글": "part-text.html", "그림": "part-art.html", "영상": "part-video.html" };
const $ = selector => document.querySelector(selector);

function make(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

document.querySelectorAll("[data-book]").forEach(el => { el.textContent = BOOK[el.dataset.book]; });

// ---------- 첫 화면: 스크롤 한 번에 설원 속으로 ----------
const stage = $(".stage");
if (stage) {
  document.title = BOOK.title;
  const choose = $("#choose"), credit = $(".credit-link"), hint = $(".hint");
  let inside = false, changed = -9999;

  function go(next, instantly) {
    const now = performance.now();
    if (!instantly && (next === inside || now - changed < 1100)) return;
    changed = now;
    inside = next;
    stage.classList.toggle("inside", inside);
    choose.inert = credit.inert = !inside;
    hint.inert = inside;
    if (!instantly) {
      dispatchEvent(new Event("snow-rush"));
      history.replaceState(null, "", inside ? "#choose" : location.pathname + location.search);
    }
  }

  // 목록에서 돌아왔을 때는 설원을 건너뛰고 바로 선택 화면
  stage.classList.add("no-motion");
  go(location.hash === "#choose", true);
  const images = [...stage.querySelectorAll("img")].map(img => img.decode().catch(() => {}));
  Promise.race([Promise.all(images), new Promise(r => setTimeout(r, 4000))]).then(() => {
    stage.classList.remove("no-motion");
    stage.classList.add("ready");
    setTimeout(() => hint.classList.add("show"), 3000);
  });

  addEventListener("wheel", e => { if (Math.abs(e.deltaY) > 6) go(e.deltaY > 0); }, { passive: true });
  let startY = null;
  addEventListener("touchstart", e => { startY = e.touches[0].clientY; }, { passive: true });
  addEventListener("touchmove", e => {
    if (startY === null) return;
    const moved = startY - e.touches[0].clientY;
    if (Math.abs(moved) > 36) { go(moved > 0); startY = null; }
  }, { passive: true });
  addEventListener("keydown", e => {
    if (["ArrowDown", "PageDown", "End"].includes(e.key) || (e.key === " " && e.target === document.body)) go(true);
    if (["ArrowUp", "PageUp", "Home"].includes(e.key)) go(false);
  });
  hint.addEventListener("click", () => go(true));
}

// ---------- 글 / 그림 / 영상 목록 ----------
const part = document.body.dataset.part;
if (part) {
  document.title = part + " | " + BOOK.title;
  WORKS.filter(work => work.part === part).forEach(work => {
    const item = make("li"), link = make("a");
    link.href = work.file;
    if (work.thumb) {
      const img = make("img");
      img.src = work.thumb;
      img.alt = "";
      link.append(img);
    }
    const text = make("span", "item-text");
    text.append(make("strong", "", work.title), make("span", "", work.author));
    if (work.warn) text.append(make("span", "warn", work.warn));
    link.append(text);
    item.append(link);
    $("#list").append(item);
  });
}

// ---------- 작품 페이지 공통 ----------
const work = WORKS.find(item => item.file === document.body.dataset.work);
let before, after;
if (work) {
  document.title = work.title + " | " + BOOK.title;
  document.querySelectorAll("[data-work-info]").forEach(el => {
    const value = work[el.dataset.workInfo];
    if (value) el.textContent = value; else el.remove();
  });
  document.querySelectorAll("[data-list]").forEach(el => { el.href = PARTS[work.part]; });
  // 같은 파트 안에서만 이전/다음으로 이동합니다.
  const same = WORKS.filter(item => item.part === work.part), at = same.indexOf(work);
  before = same[at - 1];
  after = same[at + 1];
}

// ---------- 글: 원고를 붙여 넣은 그대로 문단으로 ----------
const manuscript = $("[data-manuscript]");
if (manuscript) {
  let blank = true;
  const html = manuscript.innerHTML.replace(/<!--[\s\S]*?-->/g, "").split("\n").map(line => {
    line = line.trim();
    if (!line) { blank = true; return ""; }
    const first = blank;
    blank = false;
    if (/^(\*\s*){3}$/.test(line)) { blank = true; return "<hr>"; }
    if (/^<(h2|h3|blockquote|img|hr|ul|ol|div|p)\b/i.test(line)) return line;
    return (first ? "<p>" : '<p class="ln">') + line + "</p>";
  }).join("");
  manuscript.innerHTML = html;
}

// ---------- 글·영상: 이전/다음 ----------
const postNav = $(".post-nav");
if (postNav && work) {
  if (before) { const a = make("a"); a.href = before.file; a.append(make("small", "", "이전 글"), before.title); postNav.append(a); }
  if (after) { const a = make("a", "next"); a.href = after.file; a.append(make("small", "", "다음 글"), after.title); postNav.append(a); }
  if (!before && !after) postNav.remove();
}
const workNav = $("#work-nav");
if (workNav && work) {
  [["이전", before], ["다음", after]].forEach(([label, target]) => {
    const link = make("a");
    link.href = target ? target.file : PARTS[work.part];
    link.append(make("small", "", target ? label : "목록으로"), make("span", "", target ? target.title : work.part));
    workNav.append(link);
  });
}

// ---------- 그림: 스크롤 / 슬라이드 ----------
const tools = $(".tools");
if (tools && work) {
  const pages = $(".pages"), count = $(".count");
  const [left, right] = [$("#left"), $("#right")];
  if (work.view === "slide") {
    document.body.classList.add("slide");
    pages.tabIndex = 0;
    pages.setAttribute("aria-label", "그림. 좌우 화살표로 넘깁니다");
    const total = pages.children.length;
    let now = 0;
    const show = () => {
      count.textContent = (now + 1) + " / " + total;
      left.disabled = now === 0;
      right.disabled = now === total - 1;
    };
    const move = step => {
      now = Math.max(0, Math.min(total - 1, now + step));
      pages.scrollTo({ left: now * pages.clientWidth, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      show();
    };
    left.addEventListener("click", () => move(-1));
    right.addEventListener("click", () => move(1));
    pages.addEventListener("click", e => move(e.clientX < innerWidth / 2 ? -1 : 1));
    addEventListener("keydown", e => {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); move(e.key === "ArrowLeft" ? -1 : 1); }
    });
    let settle;
    pages.addEventListener("scroll", () => {
      clearTimeout(settle);
      settle = setTimeout(() => { now = Math.round(pages.scrollLeft / pages.clientWidth); show(); }, 90);
    });
    addEventListener("resize", () => { pages.scrollLeft = now * pages.clientWidth; });
    show();
  } else {
    // 스크롤 방식에서는 화살표가 이전/다음 작품으로 갑니다.
    count.remove();
    [[left, before, "이전 작품"], [right, after, "다음 작품"]].forEach(([button, target, label]) => {
      button.setAttribute("aria-label", label);
      if (target) button.addEventListener("click", () => { location.href = target.file; });
      else button.disabled = true;
    });
  }
}

// ---------- 유튜브: 누르기 전에는 내 표지만 보이고, 끝나면 다시 표지로 ----------
document.querySelectorAll("[data-youtube]").forEach(box => {
  const id = box.dataset.youtube, play = box.querySelector(".play");
  if (!/^[\w-]{11}$/.test(id)) {
    play.disabled = true;
    box.append(make("p", "note", "data-youtube에 영상 ID 11자리를 넣어 주세요"));
    return;
  }
  play.addEventListener("click", () => {
    const frame = make("iframe");
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    frame.allow = "autoplay; fullscreen; encrypted-media; picture-in-picture";
    frame.allowFullscreen = true;
    frame.title = work ? work.title : "영상";
    const origin = location.protocol.startsWith("http") ? "&origin=" + encodeURIComponent(location.origin) : "";
    frame.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&playsinline=1&rel=0&iv_load_policy=3&enablejsapi=1" + origin;
    const listen = e => {
      if (e.source !== frame.contentWindow || typeof e.data !== "string") return;
      let data;
      try { data = JSON.parse(e.data); } catch { return; }
      const state = data.event === "onStateChange" ? data.info : data.info && data.info.playerState;
      if (state === 0) { removeEventListener("message", listen); frame.remove(); play.focus(); }
    };
    addEventListener("message", listen);
    frame.addEventListener("load", () => frame.contentWindow.postMessage('{"event":"listening","id":1}', "*"));
    box.append(frame);
  });
});
