const $ = (selector) => document.querySelector(selector);
const home = $("#home"),
  paper = $("#paper"),
  result = $("#result");
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const story = $("#story");
const plans = [
  [
    "花树下的长椅",
    "去找那只橘猫，给它起个名字",
    "我会带两瓶汽水，把靠近花树的位置留给你。",
  ],
  [
    "黄昏的海岸",
    "沿着海岸，一起看一场日落",
    "我会带一束小花，陪你走到路灯一盏盏亮起。",
  ],
  [
    "星空下的灯塔",
    "去灯塔下，等一颗流星",
    "我会带一条毯子和一壶热可可。许愿的时候，我保证闭上眼睛。",
  ],
];
const chapters = [
  [
    "15:20",
    "藏在照片背面",
    "一只睡着的猫",
    "午后，我在一张长椅边停了下来。一片花瓣落在小猫的耳朵上，它抖了抖，没醒。",
    "我蹲在那里拍了七张，挑了最可爱的一张。",
    "翻到照片背面",
    "拍照的时候，我已经在想，你看到它，会不会也跟着眯起眼睛笑。",
    "第一张照片，想先给你看。",
  ],
  [
    "18:42",
    "草稿箱里的晚霞",
    "一条没发出的消息",
    "回去的路上，海面忽然变成了橘子汽水的颜色。我打开聊天框，打下了一句话。",
    "「你那边的晚霞，也这么好看吗？」",
    "看看删掉的那句话",
    "「其实，我想说的是……」",
    "光把晚霞拍给你，好像已经不够了。我想站在你身边，听你说一声，哇。",
  ],
  [
    "21:16",
    "跨年的三个愿望",
    "借三颗星星",
    "灯塔亮了。趁 2026 年还没结束，我想借三颗星星，许下新年的愿望。",
    "点亮星星，看看我许了什么愿。",
  ],
  [
    "一张机票",
    "写给你的航线",
    "第三个愿望，有了日期",
    "许完愿，我想了想。要是一直等流星，得等到哪一天，才能站到你身边呢？",
    "所以，我买好了 2027 年 1 月 8 日的机票。那天，我会坐上飞机，去你在的城市。",
  ],
  [
    "见面那天",
    "留白的一页",
    "下一站，你来选",
    "我想象过好多次，见到你以后，我们会怎样度过那一天。",
    "如果你也想见面，最喜欢故事里的哪一幕？",
  ],
];
const wishes = [
  "愿你在 2027 年每个忙乱的日子里，都有一段可以慢慢走的路。",
  "愿你遇到好玩的事，回头就能找到一个人分享。",
  "还有一点私心。愿你回头的时候，那个人恰好是我。",
];
// Keep the sky and fireworks live while the foreground changes.
let activeTurn;
function transition(update, kind = "forward") {
  if (reduced || !document.startViewTransition) return update();
  activeTurn?.skipTransition();
  document.documentElement.dataset.turn = kind;
  const turn = document.startViewTransition(update);
  activeTurn = turn;
  turn.finished.then(() => {
    if (activeTurn === turn) {
      activeTurn = null;
      delete document.documentElement.dataset.turn;
    }
  });
}
let step, plan, lit, seen;
function start() {
  lit = new Set();
  seen = new Set();
  plan = null;
  chapter(0);
}
function action(label, fn, cls = "primary", motion = "forward") {
  const b = document.createElement("button");
  b.textContent = label;
  b.className = cls;
  b.onclick = cls === "star" ? fn : () => transition(fn, motion);
  $("#actions").append(b);
  return b;
}
function chapter(n) {
  if (n < 0) return show(home);
  if (n === 5) return show(paper);
  step = n;
  show(story);
  const [time, caption, title, one, two, button, extra, note] = chapters[n];
  story.dataset.step = n;
  $("#chapter").textContent = "0" + (n + 1) + " / 06　 ·　" + time;
  $("#caption").textContent = caption;
  $("#story h2").textContent = title;
  $("#progress").textContent = "●".repeat(n + 1) + "○".repeat(5 - n);
  $("#lines").innerHTML = "<p>" + one + "</p><p>" + two + "</p>";
  $("#actions").replaceChildren();
  const art = $(".art");
  art.style.setProperty("--pos", (n === 4 ? (plan ?? 1) : n) * 50 + "%");
  art.className = "art";
  art.textContent = "";
  $("#back").textContent = n ? "← 上一页" : "← 封面";
  const next = () =>
    action(
      [
        "沿着海岸走 →",
        "等天黑 →",
        "一起倒数，迎接 2027 →",
        "想象见面的那天 →",
        "读最后的信 →",
      ][n],
      () => (n === 2 ? newYear() : chapter(n + 1)),
    );
  if (n < 2) {
    function reveal() {
      seen.add(n);
      $("#actions").replaceChildren();
      if (n === 0) {
        art.classList.add("reverse");
        art.textContent = extra;
        $("#lines").lastChild.textContent = note;
      } else {
        $("#lines").lastChild.textContent = extra;
        $("#lines").insertAdjacentHTML(
          "beforeend",
          "<blockquote>" + note + "</blockquote>",
        );
      }
      next();
    }
    if (seen.has(n)) reveal();
    else action(button, reveal, "primary", n === 0 ? "flip" : "note");
  } else if (n === 2) {
    function addWish(index) {
      const line = document.createElement("p");
      line.textContent = "✦　" + wishes[index];
      $("#lines").append(line);
      return line;
    }
    if (lit.size) $("#lines").replaceChildren();
    for (let j = 0; j < lit.size; j++) addWish(j);
    if (lit.size === 3) next();
    else
      for (let i = 0; i < 3; i++) {
        const b = action(
          lit.has(i) ? "★" : "☆",
          () => {
            lit.add(i);
            b.disabled = true;
            b.textContent = "★";
            b.ariaLabel = "已点亮";
            if (lit.size === 1) $("#lines").replaceChildren();
            const line = addWish(lit.size - 1);
            if (!reduced) {
              line.animate(
                [
                  { opacity: 0, translate: "0 6px" },
                  { opacity: 1, translate: "0 0" },
                ],
                { duration: 320, easing: "ease-out" },
              );
              b.animate(
                [
                  { scale: ".88" },
                  { scale: "1.18", offset: 0.45 },
                  { scale: "1" },
                ],
                { duration: 340 },
              );
            }
            if (lit.size === 3) {
              const proceed = next();
              if (!reduced)
                proceed.animate(
                  [
                    { opacity: 0, translate: "0 8px" },
                    { opacity: 1, translate: "0 0" },
                  ],
                  { duration: 320, easing: "ease-out" },
                );
            }
            $("#actions button:not(:disabled)")?.focus({ preventScroll: true });
          },
          "star",
        );
        b.disabled = lit.has(i);
        b.ariaLabel = b.disabled ? "已点亮" : "点亮第" + (i + 1) + "颗星";
      }
  } else if (n === 3) {
    art.classList.add("journey");
    art.append($("#flightCard").content.cloneNode(true));
    next();
  } else {
    plans.forEach(([place], i) =>
      action(
        place + "　→",
        () => {
          plan = i;
          art.style.setProperty("--pos", i * 50 + "%");
          $("#lines").innerHTML =
            "<p>那就把「" +
            place +
            "」写进我们的愿望清单吧。</p><p>" +
            plans[i][2] +
            "</p>";
          $("#actions").replaceChildren();
          next();
          action("重新选", () => chapter(4), "change");
        },
        "place",
        "select",
      ),
    );
  }
  if (!reduced && !document.startViewTransition)
    $(".spread").animate(
      [
        { opacity: 0, transform: "translateX(16px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 480 },
    );
  $("#story h2").focus({ preventScroll: true });
  story.scrollTop = 0;
}
$("#back").onclick = () => transition(() => chapter(step - 1), "back");
$("#skip").onclick = () => transition(() => show(paper));
$("#previous").onclick = () => transition(() => chapter(4), "back");
const midnight = $("#midnight");
function newYear() {
  show(midnight);
  let count = 3;
  const year = $("#year");
  function celebrate() {
    clearInterval(showTimer);
    year.textContent = "2027";
    if (!reduced)
      year.animate(
        [
          { opacity: 0, scale: ".8" },
          { opacity: 1, scale: "1" },
        ],
        { duration: 600, easing: "cubic-bezier(.16,1,.3,1)" },
      );
    $("#greeting").hidden = false;
    $("#skipCount").hidden = true;
    $("#revealFlight").focus({ preventScroll: true });
    if (reduced) return;
    burst(innerWidth * 0.22, innerHeight * 0.23, true);
    burst(innerWidth * 0.8, innerHeight * 0.26, false);
    showTimer = setInterval(
      () =>
        burst(
          innerWidth * (0.1 + rand() * 0.8),
          innerHeight * (0.12 + rand() * 0.45),
          rand() < 0.35,
        ),
      850,
    );
  }
  if (reduced) return celebrate();
  $("#greeting").hidden = true;
  $("#skipCount").hidden = false;
  $("#skipCount").onclick = celebrate;
  $("#skipCount").focus({ preventScroll: true });
  year.textContent = count;
  showTimer = setInterval(() => {
    if (--count === 0) celebrate();
    else {
      year.textContent = count;
      year.animate(
        [
          { opacity: 0.25, scale: ".82" },
          { opacity: 1, scale: "1" },
        ],
        { duration: 420, easing: "ease-out" },
      );
    }
  }, 900);
}
$("#revealFlight").onclick = () => transition(() => chapter(3));
let showTimer, opener;
function show(page) {
  if (chaseStep) resetChase();
  clearInterval(showTimer);
  particles.length = 0;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  for (const el of [home, paper, result, story, midnight])
    el.hidden = el !== page;
  document.body.className =
    page === home
      ? ""
      : page === paper || page === story
        ? "reading"
        : "ending";
  if (page === paper) {
    $("#words p:nth-child(2)").textContent =
      plan === null
        ? "我在心里排练过好多次，见到你时第一句要说什么。可我猜，到时候我大概只会傻笑着说一句「嗨」。"
        : "你选了「" +
          plans[plan][0] +
          "」。我也想和你一起" +
          plans[plan][1] +
          "。可我猜，真见到你的时候，我大概只会傻笑着说一句「嗨」。";
    $("#invite").textContent =
      "如果你也愿意，这次我们见一面好吗？时间由你来选。";
    $("#paper .close").focus();
    paper.scrollTop = 0;
  } else if (page === home) opener.focus();
  else if (page === result) $("#again").focus();
}
for (const button of [$("#open"), $("#seal")])
  button.onclick = () => {
    opener = button;
    transition(start, "open");
  };
for (const b of document.querySelectorAll(".close,#restart"))
  b.onclick = () => transition(() => show(home), "back");
$("#again").onclick = () => transition(() => show(paper), "back");
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && home.hidden) transition(() => show(home), "back");
});
function answer(yes) {
  $("#result .label").textContent = yes ? "2027 · YOU & ME" : "TAKE YOUR TIME";
  $("#result h2").textContent = yes ? "好想快点见到你。" : "慢慢来，没关系。";
  $("#result p").textContent = yes
    ? "点一点夜空，放一场只属于我们的烟花。"
    : "机票是我自己决定买的。你可以慢慢想，也可以不见面。";
  $("#ticket").hidden = $("#save").hidden = !yes;
  const chosen = plans[plan] ?? ["见面那天", "一起走走，聊聊沿途的小事"];
  $("#ticket h3").textContent = chosen[0];
  $("#ticket span").textContent = chosen[1];
  show(result);
  if (yes && !reduced) {
    burst(innerWidth * 0.5, innerHeight * 0.24, true);
    showTimer = setInterval(
      () =>
        burst(
          innerWidth * (0.12 + Math.random() * 0.76),
          innerHeight * (0.1 + Math.random() * 0.65),
          Math.random() < 0.4,
        ),
      920,
    );
  }
}
$("#yes").onclick = () => transition(() => answer(true));
const later = $("#later");
const pleas = [
  "让我想想",
  "求求你啦",
  "不要不要嘛",
  "好不好嘛",
  "就再想想嘛",
  "拜托拜托啦",
  "同意",
];
let chaseStep = 0;
function resetChase() {
  later.getAnimations().forEach((a) => a.cancel());
  if (later.parentElement !== $(".choices")) $(".choices").append(later);
  chaseStep = 0;
  later.firstElementChild.textContent = pleas[0];
  later.removeAttribute("style");
  later.classList.remove("running");
}
// The translated, scrollable letter would clip a fixed child. Float it on the body instead.
const stops = [
  [0.04, 0.17],
  [0.95, 0.78],
  [0.91, 0.18],
  [0.04, 0.91],
  [0.02, 0.45],
  [0.98, 0.56],
];
function placeLater() {
  if (!chaseStep) return;
  const [u, v] = stops[chaseStep - 1];
  const w = later.offsetWidth,
    h = later.offsetHeight;
  const margin = 12;
  const obstacles = [
    ...document.querySelectorAll("header button,#paper button"),
  ]
    .filter((b) => b !== later && b.getClientRects().length)
    .map((b) => b.getBoundingClientRect());
  const xMax = Math.max(0, innerWidth - w - 2 * margin);
  const yMax = Math.max(0, innerHeight - h - 2 * margin);
  let best = Infinity;
  for (const a of [u, 0, 1, 0.5]) {
    for (const b of [v, ...Array.from({ length: 21 }, (_, i) => i / 20)]) {
      const x = margin + a * xMax,
        y = margin + b * yMax;
      const hit = obstacles.some(
        (r) =>
          x < r.right + 6 &&
          x + w > r.left - 6 &&
          y < r.bottom + 6 &&
          y + h > r.top - 6,
      );
      const score = (hit ? 10 : 0) + (a - u) ** 2 + (b - v) ** 2;
      if (score >= best) continue;
      best = score;
      later.style.left = x + "px";
      later.style.top = y + "px";
    }
  }
}
window.addEventListener("resize", placeLater);
paper.addEventListener("scroll", placeLater, { passive: true });
later.onclick = () => {
  if (chaseStep === pleas.length - 1) return transition(() => answer(true));
  const from = later.getBoundingClientRect();
  later.getAnimations().forEach((a) => a.cancel());
  const i = ++chaseStep;
  if (i === 1) {
    later.style.width = later.offsetWidth + "px";
    const focused = document.activeElement === later;
    document.body.append(later);
    later.classList.add("running");
    if (focused) later.focus({ preventScroll: true });
  }
  later.firstElementChild.textContent = pleas[i];
  later.style.setProperty("--size", 1 - i * 0.055);
  placeLater();
  if (!reduced) {
    const to = later.getBoundingClientRect();
    const dx = from.left - to.left,
      dy = from.top - to.top;
    later.animate(
      [
        { translate: dx + "px " + dy + "px" },
        {
          translate: dx * 0.45 + "px " + (dy * 0.45 - 12) + "px",
          rotate: (dx > 0 ? -7 : 7) + "deg",
          offset: 0.48,
        },
        { translate: "0 0", rotate: "0deg" },
      ],
      { duration: 420, easing: "cubic-bezier(.22,.74,.3,1)" },
    );
  }
};
$("#pauseReply").onclick = () => transition(() => answer(false));
const full = $("#full");
full.hidden = !document.fullscreenEnabled;
full.onclick = async () => {
  try {
    await (document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen());
  } catch {
    full.hidden = true;
  }
};
const canvas = $("canvas"),
  ctx = canvas.getContext("2d");
const particles = [],
  rand = Math.random,
  tau = 2 * Math.PI;
function resize() {
  const scale = Math.min(devicePixelRatio, 2);
  canvas.width = innerWidth * scale;
  canvas.height = innerHeight * scale;
  ctx.scale(scale, scale);
}
resize();
window.addEventListener("resize", resize);
const stars = Array.from({ length: 52 }, () => [
  rand(),
  rand(),
  rand() * tau,
  1 + rand() * 4,
]);
function burst(x, y, heart) {
  const color = ["#ff91b8", "#ffe1a8", "#f7bcff", "#fff7df"][
    Math.floor(rand() * 4)
  ];
  const speed = Math.min(innerWidth, innerHeight) * 0.24;
  for (let i = 0; i < 110; i++) {
    const a = (i * tau) / 110;
    const r = speed * (heart ? 0.96 + rand() * 0.08 : Math.sqrt(rand()));
    const vx = r * (heart ? Math.sin(a) ** 3 : Math.sin(a));
    const vy =
      -r *
      (heart
        ? (13 * Math.cos(a) -
            5 * Math.cos(2 * a) -
            2 * Math.cos(3 * a) -
            Math.cos(4 * a)) /
          16
        : Math.cos(a));
    particles.push({
      x,
      y,
      vx,
      vy,
      color: i % 4 ? color : "#fff",
      age: 0,
      life: 1.3 + rand() * 0.85,
    });
  }
  if (particles.length > 1100) particles.splice(0, 110);
}
document.addEventListener("click", (e) => {
  if (e.target.closest("button, #paper, #story") || !paper.hidden) return;
  if (reduced) {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "#fff";
    ctx.font = "36px serif";
    ctx.fillText("♡", e.clientX - 18, e.clientY);
  } else burst(e.clientX, e.clientY, true);
});
let previous = 0;
function frame(ms) {
  const dt = Math.min(0.05, (ms - previous) / 1000);
  previous = ms;
  ctx.clearRect(0, 0, innerWidth, innerHeight);
  ctx.fillStyle = "#fffde0";
  for (const [u, v, phase, size] of stars) {
    const x = u * innerWidth,
      y = v * innerHeight + Math.sin(ms / 1800 + phase) * 9;
    ctx.globalAlpha = 0.48 + 0.46 * Math.sin(ms / 900 + phase);
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.quadraticCurveTo(x, y, x, y - size * 1.45);
    ctx.quadraticCurveTo(x, y, x + size, y);
    ctx.quadraticCurveTo(x, y, x, y + size * 1.45);
    ctx.quadraticCurveTo(x, y, x - size, y);
    ctx.fill();
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.age += dt;
    if (p.age >= p.life) {
      particles.splice(i, 1);
      continue;
    }
    const d = 1 - Math.exp(-2.8 * p.age);
    const x = p.x + p.vx * d,
      y = p.y + p.vy * d + 21 * p.age * p.age;
    ctx.globalAlpha = (1 - p.age / p.life) * (0.7 + 0.3 * rand());
    ctx.strokeStyle = p.color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(
      x - p.vx * (1 - d) * 0.085,
      y - p.vy * (1 - d) * 0.085 - p.age * 1.5,
    );
    ctx.stroke();
  }
  requestAnimationFrame(frame);
}
if (!reduced) requestAnimationFrame(frame);
$("#save").onclick = () => {
  const card = document.createElement("canvas");
  card.width = 1080;
  card.height = 1440;
  const c = card.getContext("2d");
  const gradient = c.createLinearGradient(0, 0, 1080, 1440);
  gradient.addColorStop(0, ["#ffe4cf", "#ffc6bc", "#47406f"][plan ?? 1]);
  gradient.addColorStop(1, ["#de90a4", "#b882ad", "#9893cc"][plan ?? 1]);
  c.fillStyle = gradient;
  c.fillRect(0, 0, 1080, 1440);
  c.fillStyle = "#fff8ec";
  c.beginPath();
  c.roundRect(85, 110, 910, 1220, 38);
  c.fill();
  c.textAlign = "center";
  function line(text, y, size, color = "#592d46") {
    c.font = size + 'px "Songti SC",SimSun,serif';
    c.fillStyle = color;
    c.fillText(text, 540, y, 820);
  }
  line("心 动 邮 局   /   ADMIT TWO", 245, 38);
  line("尹先生   ♡   谭女士", 445, 70, "#b34165");
  line($("#ticket h3").textContent, 620, 90);
  line($("#ticket span").textContent, 735, 43);
  line("2027 年 1 月 8 日出发   ·   见面时间一起定", 865, 36);
  c.strokeStyle = "#b38480";
  c.setLineDash([12, 10]);
  c.beginPath();
  c.moveTo(100, 995);
  c.lineTo(980, 995);
  c.stroke();
  line("我喜欢你。", 1140, 63, "#b34165");
  line("下一页，我们一起写。", 1230, 36);
  const a = document.createElement("a");
  a.download = "尹先生和谭女士-" + $("#ticket h3").textContent + "-双人票.png";
  a.href = card.toDataURL();
  a.click();
};
