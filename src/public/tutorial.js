"use strict";
/* 量測教學動畫：皮膚水分 3 步、ReDS 5 步。
   在主程式之前載入；只在呼叫時用到主程式的 t()、state、topbar()、title()、P。
   同一時間只播放一個動畫，render() 一開始會呼叫 Tutorial.stop()。 */
const Tutorial = (() => {
  const IMG = "img/tutorial/";
  const img = (file, cls, style = "") => `<img class="tu-im ${cls}" src="${IMG}${file}" alt=""${style ? ` style="${style}"` : ""}>`;
  const tag = (text, cls, left, top) => `<span class="tu-tag ${cls}" style="left:${left}%;top:${top}%">${text}</span>`;

  const EN = {
    "量測教學": "Measurement guide",
    "看量測教學動畫": "Watch measurement tutorials",
    "怎麼量？看動畫": "How to measure? Watch the animation",
    "動畫示範，可以暫停或重看": "Animated demo. Pause or replay any time.",
    "選擇量測教學": "Choose a tutorial",
    "皮膚水分": "Skin moisture",
    "ReDS 肺水": "ReDS lung fluid",
    "回首頁": "Back to home",
    "上一步": "Back",
    "下一步": "Next",
    "暫停": "Pause",
    "繼續": "Resume",
    "再看一次": "Watch again",
    "第 {0} 步，共 {1} 步・{2}": "Step {0} of {1} · {2}",
    "第 {0} 步：{1}": "Step {0}: {1}",
    "找位置": "Find the spot",
    "量沒有瘻管的{0}，手腕內側皮膚記號的位置。": "Measure the {0} arm, the one without a fistula, at the skin mark on the inner wrist.",
    "{0}有瘻管": "Fistula: {0} arm",
    "量{0}手腕內側": "Measure: inner {0} wrist",
    "輕輕貼上": "Touch gently",
    "探頭輕貼皮膚，壓力燈亮了就放鬆一點。": "Rest the probe lightly on the skin. When the pressure light comes on, ease off a little.",
    "燈亮了，放鬆一點": "Light on: ease off",
    "量三次": "Measure three times",
    "同一個點連量 3 次。三次差太多，系統會請你重量。": "Take 3 readings at the same spot. If they differ too much, the app will ask you to measure again.",
    "第 {0} 次": "Reading {0}",
    "坐直": "Sit up straight",
    "✓ 坐直": "✓ Sit straight",
    "量之前先在椅子上坐直。": "Sit up straight in a chair before measuring.",
    "穿上背心": "Put on the vest",
    "背心穿在衣服外面，感測片在右胸前和背後。正面圖裡，病人的右胸在畫面左邊。": "Wear the vest over your clothes, with sensors on the front and back of the right chest. In the front view, the patient's right side is on the left of the picture.",
    "正面": "Front",
    "背面": "Back",
    "感測片：右胸前": "Sensor: right chest",
    "感測片：右背": "Sensor: right back",
    "拉緊綁帶": "Tighten the strap",
    "拉緊側邊綁帶，讓感測片貼住身體。": "Tighten the side strap so the sensors sit against your body.",
    "感測片貼住身體": "Sensors against the body",
    "按開始": "Press start",
    "按開始，安靜不說話約 1 分鐘。": "Press start, then stay quiet without talking for about 1 minute.",
    "開始": "Start",
    "約 1 分鐘": "About 1 min",
    "安靜不說話": "Stay quiet",
    "輸入數字": "Enter the number",
    "量 1 次就好，盡量每次由同一個人幫你量。把螢幕上的肺水 % 輸入網頁。": "One reading is enough. Try to have the same person help each time. Enter the lung fluid % shown on the screen.",
    "肺水": "Lung fluid",
    "示範數字": "Demo number",
    "把這個數字輸入網頁": "Enter this number in the app",
    "身高 155–190 cm、BMI 22–38，而且右胸沒有心律調節器，才使用 ReDS；不符合的人，系統會跳過這一步。": "ReDS is used only for people 155–190 cm tall with a BMI of 22–38 and no pacemaker on the right chest. Otherwise the app skips this step.",
    "插圖由 Codex 生成；皮膚水分探頭與控制盒參考 MoistureMeter-D 照片，ReDS 背心參考 Rafique 等人 2022 年的照片重新繪製。28% 是示範數字，實際操作請依儀器原廠說明與醫護指導。": "Illustrations were generated with Codex. The skin moisture probe and control box are redrawn from MoistureMeter-D photos, and the ReDS vest from a photo in Rafique et al. (2022). 28% is a demo number. Follow the device instructions and your care team when measuring."
  };

  const fistulaWave = `<svg viewBox="0 0 100 50"><path d="M4 28 C16 8 28 44 40 24 S64 8 76 26 S92 34 96 22" fill="none" stroke="#C2453D" stroke-width="7" stroke-linecap="round"/></svg>`;

  function skinSteps(){
    const fistulaArm = state.profile.fistula === "right" ? t("右手") : t("左手");
    const otherArm = state.profile.fistula === "right" ? t("左手") : t("右手");
    const probeScene = (cls, extra) => `${img("forearm.png", "tu-full")}
      <div class="tu-mark tu-spot" style="left:55.3%;top:55%;width:7%"></div>
      ${img("controlbox.png", "tu-box")}<span class="tu-disp"></span>${extra}
      <div class="tu-probe ${cls}" style="left:55.3%;bottom:44%"><img src="${IMG}probe05.png" alt=""></div>`;
    return [
      { t: t("找位置"), c: t("量沒有瘻管的{0}，手腕內側皮膚記號的位置。", otherArm), d: 5000, html:
        `${img("forearm.png", "tu-armA")}${img("forearm.png", "tu-armB")}
        <div class="tu-mark tu-fist" style="left:46%;top:27%">${fistulaWave}</div>
        ${tag(t("{0}有瘻管", fistulaArm), "r t-fist", 46, 2)}
        <div class="tu-mark tu-no" style="left:66%;top:27%">✕</div>
        <div class="tu-mark tu-spot" style="left:54%;top:77%"></div>
        ${tag(t("量{0}手腕內側", otherArm), "b t-spot", 54, 88)}` },
      { t: t("輕輕貼上"), c: t("探頭輕貼皮膚，壓力燈亮了就放鬆一點。"), d: 6000, html:
        probeScene("p2", `<span class="tu-touch" style="left:55.3%;top:55%"></span>`) + tag(t("燈亮了，放鬆一點"), "b t-light", 74, 10) },
      { t: t("量三次"), c: t("同一個點連量 3 次。三次差太多，系統會請你重量。"), d: 7000, html:
        probeScene("p3", "") + `<div class="tu-count">${[1, 2, 3].map(n => `<span>${t("第 {0} 次", n)}</span>`).join("")}</div>` }
    ];
  }

  function redsSteps(){
    const vestAndMonitor = screen => `${img("vest_front.png", "", "left:0;top:20%;width:53%")}
      ${img("monitor.png", "", "left:47%;top:14%;width:50%")}<div class="tu-scr">${screen}</div>`;
    return [
      { t: t("坐直"), c: t("量之前先在椅子上坐直。"), d: 5000, html:
        `${img("seated.png", "tu-seat")}<span class="tu-vline"></span><span class="tu-say">${t("✓ 坐直")}</span>` },
      { t: t("穿上背心"), c: t("背心穿在衣服外面，感測片在右胸前和背後。正面圖裡，病人的右胸在畫面左邊。"), d: 7000, html:
        `${tag(t("正面"), "", 25, 4)}${tag(t("背面"), "", 75, 4)}
        ${img("front.png", "tu-torso", "left:1%")}${img("vest_front.png", "tu-torso vest", "left:1%")}${img("back.png", "tu-torso", "left:51%")}
        <span class="tu-halo" style="left:22.1%;top:61.4%;width:12%"></span>
        <span class="tu-pad" style="left:79.3%;top:61.4%"></span>
        ${tag(t("感測片：右胸前"), "b t-f", 22.1, 76)}${tag(t("感測片：右背"), "b t-b", 79.3, 76)}` },
      { t: t("拉緊綁帶"), c: t("拉緊側邊綁帶，讓感測片貼住身體。"), d: 6000, html:
        `${img("vest_front.png", "", "left:16.65%;top:0;width:66.7%")}
        <span class="tu-pull" style="left:64%;top:53%">→</span>${tag(t("拉緊綁帶"), "b t-pull", 72, 36)}
        <span class="tu-halo" style="left:46%;top:52%;width:14%"></span>${tag(t("感測片貼住身體"), "b t-fit", 46, 72)}` },
      { t: t("按開始"), c: t("按開始，安靜不說話約 1 分鐘。"), d: 7500, html:
        vestAndMonitor(`<span class="tu-go">${t("開始")}</span>
          <div class="tu-prog"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="none" stroke="#ffffff33" stroke-width="10"/><circle class="tu-arc" cx="50" cy="50" r="40"/></svg><small>${t("約 1 分鐘")}</small></div>`)
        + `<span class="tu-tap"></span>${tag(t("安靜不說話"), "b t-quiet", 72, 66)}` },
      { t: t("輸入數字"), c: t("量 1 次就好，盡量每次由同一個人幫你量。把螢幕上的肺水 % 輸入網頁。"), d: 6000, html:
        vestAndMonitor(`<div class="num"><small>${t("肺水")}</small><b>28%</b></div>`)
        + tag(t("示範數字"), "mini", 72, 66) + tag(t("把這個數字輸入網頁"), "b t-in", 72, 80) }
    ];
  }

  const stepsFor = kind => kind === "reds" ? redsSteps() : skinSteps();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let cur = null;

  function player(kind){
    const S = stepsFor(kind), prefix = kind === "reds" ? "tu-r" : "tu-s";
    return `<div class="tu" data-kind="${kind}">
      <div class="tu-stage" aria-hidden="true">${S.map((s, k) => `<div class="tu-sc ${prefix}${k + 1}">${s.html}</div>`).join("")}</div>
      <div class="tu-cap" aria-live="polite"><p class="n"></p><p class="c"></p></div>
      <div class="tu-dots">${S.map((s, k) => `<button type="button" data-k="${k}" aria-label="${t("第 {0} 步：{1}", k + 1, s.t)}"><i><b></b></i></button>`).join("")}</div>
      <div class="tu-ctl"><button type="button" data-act="prev">${t("上一步")}</button>${reduce.matches ? "" : `<button type="button" data-act="pause">${t("暫停")}</button>`}<button type="button" data-act="next" class="pro">${t("下一步")}</button></div>
    </div>`;
  }

  function mount(root){
    stop();
    const S = stepsFor(root.dataset.kind);
    const scenes = [...root.querySelectorAll(".tu-sc")], dots = [...root.querySelectorAll(".tu-dots button")];
    const q = s => root.querySelector(s);
    const p = cur = { i: 0, timer: 0, paused: false, left: 0, started: 0 };
    const arm = ms => {
      clearTimeout(p.timer); p.started = Date.now(); p.left = ms;
      if(!reduce.matches && !p.paused && p.i < S.length - 1) p.timer = setTimeout(() => show(p.i + 1), ms);
    };
    function show(k){
      p.i = Math.max(0, Math.min(S.length - 1, k));
      scenes.forEach(s => { s.classList.toggle("on", s === scenes[p.i]); s.classList.remove("play"); });
      void scenes[p.i].offsetWidth; scenes[p.i].classList.add("play");
      dots.forEach((d, n) => { d.classList.toggle("done", n < p.i); d.classList.remove("cur"); d.style.setProperty("--dur", S[n].d + "ms"); });
      void dots[p.i].offsetWidth; dots[p.i].classList.add("cur");
      q(".tu-cap .n").textContent = t("第 {0} 步，共 {1} 步・{2}", p.i + 1, S.length, S[p.i].t);
      q(".tu-cap .c").textContent = S[p.i].c;
      q('[data-act="prev"]').disabled = p.i === 0;
      q('[data-act="next"]').textContent = p.i === S.length - 1 ? t("再看一次") : t("下一步");
      setPaused(false);
      arm(S[p.i].d);
    }
    function setPaused(v){
      p.paused = v; root.classList.toggle("paused", v);
      const b = q('[data-act="pause"]'); if(b) b.textContent = v ? t("繼續") : t("暫停");
    }
    dots.forEach(d => d.onclick = () => show(+d.dataset.k));
    q('[data-act="prev"]').onclick = () => show(p.i - 1);
    q('[data-act="next"]').onclick = () => show(p.i === S.length - 1 ? 0 : p.i + 1);
    const pause = q('[data-act="pause"]');
    if(pause) pause.onclick = () => {
      if(p.paused){ setPaused(false); arm(p.left); }
      else { clearTimeout(p.timer); p.left -= Date.now() - p.started; setPaused(true); }
    };
    show(0);
  }

  function stop(){ if(cur){ clearTimeout(cur.timer); cur = null; } }

  // 量測精靈裡的「怎麼量？看動畫」：展開才產生播放器，收起就停止。
  const toggle = kind => `<details class="tu-how" data-kind="${kind}"><summary class="cap">${t("怎麼量？看動畫")}</summary><div class="tu-slot"></div></details>`;
  function bindToggles(){
    document.querySelectorAll(".tu-how").forEach(det => det.addEventListener("toggle", () => {
      const slot = det.querySelector(".tu-slot");
      if(det.open){ slot.innerHTML = player(det.dataset.kind); mount(slot.firstElementChild); }
      else { stop(); slot.innerHTML = ""; }
    }));
  }

  // 首頁進入的教學頁（#guide）
  let guideKind = "skin";
  const stepList = kind => {
    const S = stepsFor(kind);
    return `<div class="card"><ol class="tu-steps">${S.map((s, k) => `<li><b>${k + 1}</b><span><strong>${s.t}</strong>　${s.c}</span></li>`).join("")}${kind === "reds" ? `<li><b>!</b><span>${t("身高 155–190 cm、BMI 22–38，而且右胸沒有心律調節器，才使用 ReDS；不符合的人，系統會跳過這一步。")}</span></li>` : ""}</ol></div>`;
  };
  function view(){
    return `${topbar({ href: "#home", label: t("回首頁"), icon: P.back }, null)}
      ${title(t("動畫示範，可以暫停或重看"), t("量測教學"))}
      <div class="seg" role="group" aria-label="${t("選擇量測教學")}">${[["skin", "皮膚水分"], ["reds", "ReDS 肺水"]].map(([k, l]) => `<button type="button" data-tu-tab="${k}" class="${k === guideKind ? "on" : ""}" aria-pressed="${k === guideKind}">${t(l)}</button>`).join("")}</div>
      <div id="tuGuide">${player(guideKind)}</div>
      <div id="tuSteps">${stepList(guideKind)}</div>
      <p class="foot">${t("插圖由 Codex 生成；皮膚水分探頭與控制盒參考 MoistureMeter-D 照片，ReDS 背心參考 Rafique 等人 2022 年的照片重新繪製。28% 是示範數字，實際操作請依儀器原廠說明與醫護指導。")}</p>`;
  }
  function bindView(){
    const tabs = [...document.querySelectorAll("[data-tu-tab]")];
    const load = kind => {
      guideKind = kind;
      tabs.forEach(b => { const on = b.dataset.tuTab === kind; b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
      document.querySelector("#tuGuide").innerHTML = player(kind);
      document.querySelector("#tuSteps").innerHTML = stepList(kind);
      mount(document.querySelector("#tuGuide .tu"));
    };
    tabs.forEach(b => b.onclick = () => load(b.dataset.tuTab));
    mount(document.querySelector("#tuGuide .tu"));
  }

  return { EN, player, mount, stop, toggle, bindToggles, view, bindView };
})();
