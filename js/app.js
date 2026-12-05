(function () {
  const form = document.getElementById("brief-form");
  const teachForm = document.getElementById("teach-form");
  const recapForm = document.getElementById("recap-form");
  const output = document.getElementById("output");
  const logEl = document.getElementById("session-log");
  const lessonEl = document.getElementById("lesson-list");
  const clearBtn = document.getElementById("clear-log");
  const L = () => window.DMZ_LEARNER;

  const LOG_KEY = "mw-dmz-session-log";

  function readLog() {
    try {
      return JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
    } catch {
      return [];
    }
  }

  function writeLog(items) {
    localStorage.setItem(LOG_KEY, JSON.stringify(items.slice(0, 20)));
  }

  function renderLog() {
    const items = readLog();
    if (!items.length) {
      logEl.innerHTML = '<p class="empty">Plans you save will show up here.</p>';
      return;
    }
    logEl.innerHTML = items
      .map(
        (item) =>
          `<div class="log-item">${escapeHtml(item.time)} — ${escapeHtml(item.summary)}</div>`
      )
      .join("");
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function formInput() {
    const data = new FormData(form);
    const contracts = [...form.querySelectorAll('input[name="contract"]:checked')].map(
      (el) => el.value
    );
    return {
      map: data.get("map"),
      spawn: data.get("spawn") || "unspecified spawn",
      squadSize: data.get("squad"),
      cash: data.get("cash"),
      backpack: data.get("backpack"),
      plates: data.get("plates"),
      selfRevive: data.get("selfRevive") === "on",
      hunt: data.get("hunt") === "on",
      minutesLeft: Number(data.get("minutes") || 20),
      goal: data.get("goal"),
      contracts,
      notes: data.get("notes") || "",
      task: (data.get("task") || "mw4-dmz").trim() || "mw4-dmz",
    };
  }

  function learnedCard(matches) {
    if (!matches.length) {
      return `<div class="card"><h3>From your lessons</h3><p>No saved lesson matches this brief yet.</p></div>`;
    }
    return `<div class="card"><h3>From your lessons</h3><ul>${matches
      .map((row) => {
        const mark = row.lesson.outcome === "failed" ? "Avoid: " : "";
        return `<li>${escapeHtml(mark + row.lesson.lesson)} <span class="empty">(${escapeHtml(row.lesson.task)})</span></li>`;
      })
      .join("")}</ul></div>`;
  }

  function baselineLine(plan) {
    const g = plan.guide;
    if (!g) return `<p class="hint">${escapeHtml(plan.baseline || "")}</p>`;
    return `<p class="hint">Baseline: ${escapeHtml(g.title)} by ${escapeHtml(g.by)}. <a class="lesson-link" href="${escapeHtml(g.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(g.url)}</a></p>`;
  }

  function renderCustom(input, matches) {
    const lines = matches.filter((row) => row.lesson.outcome !== "failed").map((row) => row.lesson.lesson);
    const avoid = matches.filter((row) => row.lesson.outcome === "failed").map((row) => row.lesson.lesson);
    const actions = (lines.length ? lines : ["Feed a lesson for this task. The Hajin baseline stays saved and is not used here."]).slice(0, 3);
    output.innerHTML = `
      <h2><span class="step-no">2</span>Your plan</h2>
      <div class="kpis">
        <div class="kpi"><span>Task</span><b>${escapeHtml(input.task)}</b></div>
        <div class="kpi"><span>Lessons</span><b>${matches.length}</b></div>
        <div class="kpi"><span>Baseline</span><b>mw4-dmz</b></div>
        <div class="kpi"><span>Stance</span><b class="risk-mid">Your notes</b></div>
      </div>
      <div class="plan">
        <div class="card"><h3>Next three actions</h3><ol>${actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ol></div>
        <div class="card"><h3>Avoid</h3><p>${escapeHtml(avoid[0] || "No failed lesson matches this task.")}</p></div>
        <p class="empty">Hajin rules stay on file as the baseline. This task uses only lessons you saved under ${escapeHtml(input.task)}.</p>
      </div>`;
  }

  function renderPlan(plan, input) {
    const riskClass =
      plan.risk.id === "high" ? "risk-high" : plan.risk.id === "mid" ? "risk-mid" : "risk-low";
    output.innerHTML = `
      <h2><span class="step-no">2</span>Your plan</h2>
      <div class="kpis">
        <div class="kpi"><span>Hajin</span><b>${escapeHtml(plan.zoneLabel)}</b></div>
        <div class="kpi"><span>Wallet</span><b>${escapeHtml(plan.kpis.cash)}</b></div>
        <div class="kpi"><span>Clock</span><b>${escapeHtml(plan.kpis.time)}</b></div>
        <div class="kpi"><span>Stance</span><b class="${riskClass}">${escapeHtml(plan.risk.label)}</b></div>
      </div>
      ${baselineLine(plan)}
      <div class="plan">
        <div class="card">
          <h3>Next three actions</h3>
          <ol>${plan.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ol>
        </div>
        <div class="card">
          <h3>What a pro would do · ${escapeHtml(plan.phaseLabel)}</h3>
          <ul>${plan.pro.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
        </div>
        <div class="card">
          <h3>Skip this</h3>
          <ul>${plan.avoid.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
        </div>
        <div class="card">
          <h3>Money</h3>
          <p>${escapeHtml(plan.money)}</p>
          <p>${escapeHtml(plan.contracts)}</p>
        </div>
        <div class="card">
          <h3>Loot path</h3>
          <ul>${plan.loot.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
          <p>Threat here: ${escapeHtml(plan.threat)}. You reported: ${escapeHtml(input.spawn || "no landmark")}.</p>
        </div>
        <div class="card">
          <h3>Extract windows</h3>
          <ol>${plan.extracts.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ol>
        </div>
        <div class="card">
          <h3>Loadout desk (${escapeHtml(input.goal)})</h3>
          <ul>
            <li>Primary: ${escapeHtml(plan.kit.primary)}</li>
            <li>Secondary: ${escapeHtml(plan.kit.secondary)}</li>
            <li>Field: ${escapeHtml(plan.kit.gear)}</li>
          </ul>
        </div>
        <div class="card">
          <h3>Back at the FOB</h3>
          <ul>${plan.fob.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ul>
        </div>
        ${learnedCard(L().match(input, 5))}
      </div>
      <div class="actions">
        <button type="button" class="primary" id="save-brief">Save after-action</button>
        <button type="button" class="ghost" id="copy-brief">Copy plan</button>
      </div>
    `;

    const text = [
      plan.baseline,
      `${plan.mapLabel} / ${plan.zoneLabel} | ${plan.phaseLabel} | ${plan.risk.label} | ${plan.kpis.cash}`,
      "Actions:",
      ...plan.actions.map((a, i) => `${i + 1}. ${a}`),
      "Pro:",
      ...plan.pro.map((a) => "- " + a),
      "Money: " + plan.money,
    ].join("\n");

    document.getElementById("save-brief").onclick = () => {
      const items = readLog();
      items.unshift({
        time: new Date().toLocaleString(),
        summary: `${plan.zoneLabel} ${plan.kpis.cash} — ${plan.actions[0]}`,
      });
      writeLog(items);
      renderLog();
    };
    document.getElementById("copy-brief").onclick = async () => {
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        /* ignore */
      }
    };
  }

  function renderLessons() {
    const items = L().read();
    const names = [...new Set(items.map((item) => item.task))];
    const list = document.getElementById("task-list");
    list.innerHTML = ["mw4-dmz"].concat(names).map((name) => `<option value="${escapeHtml(name)}"></option>`).join("");
    if (!items.length) {
      lessonEl.innerHTML = '<p class="empty">No lessons yet.</p>';
      return;
    }
    lessonEl.innerHTML = items
      .map((item) => {
        const link = L().safeLink(item.link);
        const linkHtml = link
          ? `<a class="lesson-link" href="${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">${escapeHtml(link)}</a>`
          : "";
        const fileHtml = item.fileName
          ? `<span class="empty">File on this PC: ${escapeHtml(item.fileName)}</span>`
          : "";
        return `<div class="lesson">
          <b>${escapeHtml(item.task)} · ${escapeHtml(item.outcome)}</b>
          <span>${escapeHtml(item.lesson)}</span>
          ${linkHtml}
          ${fileHtml}
          <button type="button" class="ghost" data-id="${escapeHtml(item.id)}">Delete</button>
        </div>`;
      })
      .join("");
    lessonEl.querySelectorAll("button[data-id]").forEach((button) => {
      button.onclick = () => {
        L().remove(button.getAttribute("data-id"));
        renderLessons();
      };
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = formInput();
    if (!L().isBaseline(input.task)) {
      renderCustom(input, L().match(input, 5));
      return;
    }
    renderPlan(window.planMatch(input), input);
  });

  recapForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(recapForm);
    const task = form.task.value || "mw4-dmz";
    const submitter = e.submitter && e.submitter.value;
    let count = 0;
    if (submitter === "quick") {
      const quick = String(data.get("quick") || "").trim();
      if (!quick) return;
      L().add({ task, situation: quick.slice(0, 90), lesson: quick, outcome: "note" });
      count = 1;
      recapForm.querySelector('[name="quick"]').value = "";
    } else {
      count = L().ingestText(data.get("recap"), task, data.get("outcome"));
      recapForm.querySelector('[name="recap"]').value = "";
    }
    renderLessons();
    if (!count) {
      lessonEl.insertAdjacentHTML("afterbegin", '<p class="empty">Nothing to save in that recap.</p>');
    }
  });

  function taskNow() {
    return form.task.value || "mw4-dmz";
  }

  function setMediaStatus(text) {
    const el = document.getElementById("media-status");
    if (el) el.textContent = text;
  }

  const BASE_LINK = "https://www.youtube.com/watch?v=eDXHxdwg_24";
  const BLOCKED_VIDEO = "TQqZHknXohI";
  let ytPlayer = null;
  let ytReady = false;
  let localUrl = "";
  let showing = "youtube";
  let pendingId = "";
  let currentLink = BASE_LINK;
  let currentFileName = "";
  let currentLabel = "Expel’s MW4 DMZ beginners guide";

  function parseYoutube(raw) {
    let url;
    try {
      url = new URL(String(raw || "").trim());
    } catch {
      return { error: "bad" };
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") return { error: "bad" };
    const host = url.hostname.replace(/^www\./, "");
    const youtube =
      host === "youtu.be" ||
      host === "youtube.com" ||
      host === "youtube-nocookie.com" ||
      host.endsWith(".youtube.com") ||
      host.endsWith(".youtube-nocookie.com");
    if (!youtube) return { error: "bad" };
    const parts = url.pathname.split("/").filter(Boolean);
    if (parts[0] === "live") return { error: "live" };
    let id = "";
    if (host === "youtu.be") id = parts[0] || "";
    else if (parts[0] === "embed" || parts[0] === "shorts") id = parts[1] || "";
    else id = url.searchParams.get("v") || "";
    id = String(id).split(/[^A-Za-z0-9_-]/)[0];
    if (!/^[A-Za-z0-9_-]{11}$/.test(id)) return { error: "bad" };
    if (id === BLOCKED_VIDEO) return { error: "blocked" };
    return { id, link: "https://www.youtube.com/watch?v=" + id };
  }

  function embedSrc(id) {
    return "https://www.youtube-nocookie.com/embed/" + id + "?enablejsapi=1&rel=0";
  }

  function formatClock(seconds) {
    const total = Math.max(0, Math.floor(seconds));
    const h = Math.floor(total / 3600);
    const m = Math.floor((total % 3600) / 60);
    const s = total % 60;
    const ss = String(s).padStart(2, "0");
    if (h) return h + ":" + String(m).padStart(2, "0") + ":" + ss;
    return m + ":" + ss;
  }

  function setNowPlaying(text) {
    const el = document.getElementById("now-playing");
    if (el) el.textContent = "Now playing: " + text;
  }

  function hideLocal() {
    const video = document.getElementById("local-player");
    if (!video) return;
    video.pause();
    video.removeAttribute("src");
    video.load();
    video.hidden = true;
    if (localUrl) {
      URL.revokeObjectURL(localUrl);
      localUrl = "";
    }
  }

  function markPlaying(id) {
    const watch = document.getElementById("watch");
    if (watch && id) watch.dataset.playing = id;
  }

  function playingId() {
    try {
      const data = ytPlayer && ytPlayer.getVideoData && ytPlayer.getVideoData();
      return (data && data.video_id) || "";
    } catch {
      return "";
    }
  }

  function showYoutube(id) {
    hideLocal();
    showing = "youtube";
    pendingId = id;
    const frame = document.getElementById("guide-frame");
    if (frame) frame.hidden = false;
    if (ytReady && ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      ytPlayer.loadVideoById(id);
      markPlaying(id);
      window.setTimeout(() => {
        const watch = document.getElementById("watch");
        if (watch) watch.dataset.confirmed = playingId();
      }, 600);
      return;
    }
    if (frame) frame.src = embedSrc(id);
    markPlaying(id);
  }

  function playLocal(file) {
    const video = document.getElementById("local-player");
    const frame = document.getElementById("guide-frame");
    try {
      if (ytPlayer && ytPlayer.pauseVideo) ytPlayer.pauseVideo();
    } catch {
      /* player not ready */
    }
    if (localUrl) URL.revokeObjectURL(localUrl);
    localUrl = URL.createObjectURL(file);
    if (frame) frame.hidden = true;
    video.hidden = false;
    video.src = localUrl;
    showing = "file";
    const started = video.play();
    if (started && started.catch) started.catch(() => {});
  }

  function currentSeconds() {
    if (showing === "file") {
      const video = document.getElementById("local-player");
      if (video && Number.isFinite(video.currentTime)) return video.currentTime;
      return null;
    }
    try {
      if (ytPlayer && typeof ytPlayer.getCurrentTime === "function") {
        const time = ytPlayer.getCurrentTime();
        if (Number.isFinite(time)) return time;
      }
    } catch {
      /* API blocked or not ready */
    }
    return null;
  }

  function bindYoutube() {
    if (ytPlayer || !window.YT || !window.YT.Player) return;
    const frame = document.getElementById("guide-frame");
    if (!frame) return;
    ytPlayer = new window.YT.Player("guide-frame", {
      events: {
        onReady: () => {
          ytReady = true;
          if (!pendingId || showing !== "youtube" || !ytPlayer.loadVideoById) return;
          const id = pendingId;
          ytPlayer.loadVideoById(id);
          markPlaying(id);
        },
      },
    });
  }

  function loadYoutubeApi() {
    if (window.YT && window.YT.Player) {
      bindYoutube();
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof previous === "function") previous();
      bindYoutube();
    };
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    document.head.appendChild(tag);
  }

  async function youtubeTitle(link) {
    try {
      const endpoint = "https://www.youtube.com/oembed?url=" + encodeURIComponent(link) + "&format=json";
      const response = await fetch(endpoint);
      if (!response.ok) return "";
      const data = await response.json();
      return String(data.title || "").trim();
    } catch {
      return "";
    }
  }

  document.getElementById("youtube-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const parsed = parseYoutube(document.getElementById("youtube-url").value);
    if (parsed.error === "live") {
      setMediaStatus("Paste a finished YouTube video. This page does not watch a live stream.");
      return;
    }
    if (parsed.error === "blocked") {
      setMediaStatus("That link is not used on this page.");
      return;
    }
    if (!parsed.id) {
      setMediaStatus("Paste a youtube.com or youtu.be link.");
      return;
    }
    const button = e.submitter;
    if (button) button.disabled = true;
    const title = await youtubeTitle(parsed.link);
    if (button) button.disabled = false;
    const lesson = title ? title + " — " + parsed.link : parsed.link;
    L().add({
      task: taskNow(),
      situation: (title || "YouTube video").slice(0, 90),
      lesson,
      outcome: "note",
      source: "youtube",
      link: parsed.link,
    });
    currentLink = parsed.link;
    currentFileName = "";
    currentLabel = title || "YouTube video";
    showYoutube(parsed.id);
    setNowPlaying(currentLabel);
    document.getElementById("youtube-url").value = "";
    renderLessons();
    setMediaStatus(
      title
        ? "Playing that video. Saved the title and the link. The file was not downloaded."
        : "Playing that video. Saved the link. A title did not come back, and the file was not downloaded."
    );
  });

  document.getElementById("gameplay-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const picker = document.getElementById("gameplay-file");
    const file = picker.files && picker.files[0];
    const note = document.getElementById("gameplay-note").value.trim();
    if (!file) {
      setMediaStatus("Choose a finished recording on this PC.");
      return;
    }
    if (!note) {
      setMediaStatus("Type one line: what should the coach remember?");
      return;
    }
    L().add({
      task: taskNow(),
      situation: note.slice(0, 90),
      lesson: file.name + " — " + note,
      outcome: "note",
      source: "local-video",
      fileName: file.name,
    });
    currentLink = "";
    currentFileName = file.name;
    currentLabel = file.name;
    playLocal(file);
    setNowPlaying(file.name);
    document.getElementById("gameplay-note").value = "";
    renderLessons();
    setMediaStatus("Playing that file on this PC. Saved the file name and your line. The video was not uploaded.");
  });

  document.getElementById("moment-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const sentence = document.getElementById("moment-note").value.trim();
    if (!sentence) return;
    const seconds = currentSeconds();
    const stamp = seconds == null ? "" : formatClock(seconds);
    const lesson = stamp ? currentLabel + " at " + stamp + " — " + sentence : currentLabel + " — " + sentence;
    L().add({
      task: taskNow(),
      situation: sentence.slice(0, 90),
      lesson,
      outcome: "note",
      source: "moment",
      link: showing === "youtube" ? currentLink : "",
      fileName: showing === "file" ? currentFileName : "",
    });
    document.getElementById("moment-note").value = "";
    renderLessons();
    setMediaStatus(stamp ? "Saved this moment at " + stamp + "." : "Saved this moment. The player did not report a time.");
  });

  window.addEventListener("pagehide", hideLocal);
  loadYoutubeApi();

  document.getElementById("recap-file").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const count = L().ingestText(await file.text(), form.task.value || "mw4-dmz", recapForm.outcome.value || "note");
    renderLessons();
    lessonEl.insertAdjacentHTML(
      "afterbegin",
      `<p class="empty">Saved ${count} notes from ${escapeHtml(file.name)}.</p>`
    );
    e.target.value = "";
  });

  teachForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = new FormData(teachForm);
    L().add({
      task: data.get("task"),
      situation: data.get("situation"),
      lesson: data.get("lesson"),
      outcome: data.get("outcome"),
    });
    teachForm.reset();
    teachForm.querySelector('[name="task"]').value = form.task.value || "mw4-dmz";
    renderLessons();
  });

  document.getElementById("export-lessons").onclick = () => {
    const blob = new Blob([L().exportText()], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "mw4-lessons.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  document.getElementById("import-lessons").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    try {
      const count = L().importText(await file.text());
      renderLessons();
      lessonEl.insertAdjacentHTML("afterbegin", `<p class="empty">Added ${count} from ${escapeHtml(file.name)}.</p>`);
    } catch (err) {
      lessonEl.insertAdjacentHTML("afterbegin", `<p class="empty">Could not read that file. Use a JSON list of task, situation, and lesson.</p>`);
    }
    e.target.value = "";
  });

  clearBtn.addEventListener("click", () => {
    writeLog([]);
    renderLog();
  });

  renderLog();
  renderLessons();
})();
