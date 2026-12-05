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
      logEl.innerHTML = '<p class="empty">None yet.</p>';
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

  function speakLesson(lesson) {
    if (!lesson) return "";
    let text = "";
    if (lesson.source === "moment" || lesson.source === "local-video") {
      text = String(lesson.situation || "").trim();
    }
    if (!text) {
      const raw = String(lesson.lesson || "").trim();
      const parts = raw.split(" — ");
      if (lesson.source === "youtube") {
        const note = parts.length > 1 ? parts.slice(1).join(" — ").trim() : "";
        if (!note || /^https?:\/\//i.test(note) || note === parts[0].trim()) return "";
        text = note;
      } else if ((lesson.source === "moment" || lesson.source === "local-video") && parts.length > 1) {
        text = parts.slice(1).join(" — ").trim();
      } else {
        text = raw;
      }
    }
    if (!text || /^https?:\/\//i.test(text)) return "";
    if (text.length > 220) text = text.slice(0, 217).trim() + "…";
    if (lesson.outcome === "failed") return "Do not. " + text;
    return text;
  }

  function raidLines(matches) {
    const lines = [];
    (matches || []).forEach((row) => {
      const line = speakLesson(row.lesson);
      if (!line || lines.indexOf(line) !== -1) return;
      lines.push(line);
    });
    return lines.slice(0, 3);
  }

  function raidsBlock(lines) {
    if (!lines.length) return "";
    return `<div class="raids"><p class="kicker">From your last raids</p><ul class="raid-list">${lines
      .map((line) => `<li><span>${escapeHtml(line)}</span></li>`)
      .join("")}</ul></div>`;
  }

  function listBlock(title, lines) {
    const items = (lines || []).filter(Boolean).slice(0, 3);
    if (!items.length) return "";
    return `<article class="card"><h3>${escapeHtml(title)}</h3><ul>${items
      .map((line) => `<li>${escapeHtml(line)}</li>`)
      .join("")}</ul></article>`;
  }

  function bindBrief(text, summary) {
    const save = document.getElementById("save-brief");
    const copy = document.getElementById("copy-brief");
    if (save) {
      save.onclick = () => {
        const items = readLog();
        items.unshift({ time: new Date().toLocaleString(), summary });
        writeLog(items);
        renderLog();
      };
    }
    if (copy) {
      copy.onclick = async () => {
        try {
          await navigator.clipboard.writeText(text);
          copy.textContent = "Copied";
        } catch {
          copy.textContent = "Copy blocked";
        }
      };
    }
  }

  function renderCustom(input, matches) {
    const lines = raidLines(matches);
    output.classList.toggle("has-raids", lines.length > 0);
    const orders = lines.length ? lines : ["No orders saved under this name yet."];
    output.innerHTML = `
      <div class="brief-grid">
        <div>
          <p class="kicker">Do this</p>
          <h2 class="do-title">${escapeHtml(input.task)}</h2>
          <ol class="orders">${orders.map((line) => `<li><span>${escapeHtml(line)}</span></li>`).join("")}</ol>
          <p class="credit">This name uses only the notes you saved for it. Hajin stays on mw4-dmz.</p>
          <div class="row-actions">
            <button type="button" class="ghost" id="copy-brief">Copy orders</button>
          </div>
        </div>
      </div>`;
    bindBrief(orders.map((line, i) => i + 1 + ". " + line).join("\n"), input.task + " — " + orders[0]);
  }

  function renderPlan(plan, input) {
    const riskClass =
      plan.risk.id === "high" ? "risk-high" : plan.risk.id === "mid" ? "risk-mid" : "risk-low";
    const raids = raidLines(L().match(input, 12));
    output.classList.toggle("has-raids", raids.length > 0);
    const guide = plan.guide;
    const credit = guide
      ? `Field habits from <a href="${escapeHtml(guide.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(guide.by)}’s public guide</a>. Each order names its chapter. The beginner path sits with the video. If your FOB numbers differ, trust the FOB.`
      : escapeHtml(plan.baseline || "");
    output.innerHTML = `
      <div class="brief-grid">
        <div>
          <p class="kicker">Do this</p>
          <h2 class="do-title">${escapeHtml(plan.headline || plan.zoneLabel)}</h2>
          ${raidsBlock(raids)}
          <ol class="orders">${plan.actions.map((line) => `<li><span>${escapeHtml(line)}</span></li>`).join("")}</ol>
          <p class="credit">${credit}</p>
          <div class="row-actions">
            <button type="button" class="ghost" id="copy-brief">Copy orders</button>
            <button type="button" class="ghost" id="save-brief">Save after-action</button>
          </div>
        </div>
        <div class="side">
          <div class="meta">
            <div><span>Place</span><b>${escapeHtml(plan.zoneLabel)}</b></div>
            <div><span>Cash</span><b>${escapeHtml(plan.kpis.cash)}</b></div>
            <div><span>Clock</span><b>${escapeHtml(plan.kpis.time)}</b></div>
            <div><span>Call</span><b class="${riskClass}">${escapeHtml(plan.risk.label)}</b></div>
          </div>
          ${listBlock("Grab", [plan.pro[0]].concat(plan.loot.slice(1, 3)))}
          ${listBlock("Out", plan.extracts.slice(0, 2))}
          ${listBlock("Do not", plan.avoid)}
          ${listBlock("FOB", plan.fob.slice(0, 2))}
          <article class="card"><h3>Kit</h3><p>${escapeHtml(plan.kit.primary)} ${escapeHtml(plan.kit.gear)}</p></article>
        </div>
      </div>`;

    const text = [
      plan.headline,
      raids.length ? "From your last raids:\n" + raids.map((line) => "- " + line).join("\n") : "",
      ...plan.actions.map((line, i) => i + 1 + ". " + line),
      plan.zoneLabel + " | " + plan.phaseLabel + " | " + plan.risk.label + " | " + plan.kpis.cash,
    ]
      .filter(Boolean)
      .join("\n");
    bindBrief(text, `${plan.zoneLabel} ${plan.kpis.cash} — ${plan.actions[0]}`);
  }

  function paint() {
    const input = formInput();
    if (!L().isBaseline(input.task)) {
      renderCustom(input, L().match(input, 12));
      return;
    }
    renderPlan(window.planMatch(input), input);
  }

  function renderLessons() {
    const items = L().read();
    const names = [...new Set(items.map((item) => item.task))];
    const list = document.getElementById("task-list");
    list.innerHTML = ["mw4-dmz"].concat(names).map((name) => `<option value="${escapeHtml(name)}"></option>`).join("");
    if (!items.length) {
      lessonEl.innerHTML = '<p class="empty">Nothing saved from a raid yet.</p>';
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
        paint();
      };
    });
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    paint();
  });
  form.addEventListener("input", paint);
  form.addEventListener("change", paint);
  form.addEventListener("reset", () => {
    setTimeout(paint, 0);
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
    paint();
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

  let pendingSeek = null;

  function timeButton(start, clock, label) {
    const secs = Number(start);
    if (!Number.isFinite(secs)) return "";
    return `<button type="button" class="time" data-start="${Math.floor(secs)}" data-clock="${escapeHtml(clock || "")}">${escapeHtml(label || clock || "")}</button>`;
  }

  function renderBeginnerPath() {
    const path = window.DMZ_KNOWLEDGE && window.DMZ_KNOWLEDGE.beginnerPath;
    const orders = document.getElementById("chapter-orders");
    const questions = document.getElementById("coach-questions");
    if (!path || !orders || !questions) return;
    orders.innerHTML = (path.chapters || [])
      .map((item) => {
        const marks = [timeButton(item.start, item.clock, item.clock)];
        (item.marks || []).forEach((mark) => {
          marks.push(timeButton(mark.start, mark.clock, (mark.label ? mark.label + " " : "") + (mark.clock || "")));
        });
        return `<li>
          <div>
            <b>${escapeHtml(item.title)}</b>
            <p>${escapeHtml(item.order)}</p>
            <p class="public-title">${escapeHtml(item.publicTitle || "")}</p>
          </div>
          <div class="times">${marks.join("")}</div>
        </li>`;
      })
      .join("");
    questions.innerHTML = (path.questions || [])
      .map((item) => {
        const secs = Number(item.start);
        const startAttr = Number.isFinite(secs)
          ? ` data-start="${Math.floor(secs)}" data-clock="${escapeHtml(item.clock || "")}"`
          : "";
        const where = [item.chapter, item.clock].filter(Boolean).join(" · ");
        return `<article class="qa">
          <button type="button" class="question"${startAttr}>${escapeHtml(item.q)}</button>
          <p>${escapeHtml(item.a)}</p>
          <p class="where">${escapeHtml(where)}</p>
        </article>`;
      })
      .join("");
  }

  function seekGuide(seconds, clock) {
    const secs = Number(seconds);
    try {
      if (!Number.isFinite(secs) || secs < 0) return;
      if (showing !== "youtube" || currentLink !== BASE_LINK) {
        setMediaStatus("That chapter is in Expel’s beginners guide. The player is on something else.");
        return;
      }
      if (ytReady && ytPlayer && typeof ytPlayer.seekTo === "function") {
        ytPlayer.seekTo(secs, true);
        if (typeof ytPlayer.playVideo === "function") ytPlayer.playVideo();
        setMediaStatus(clock ? "Moved the player to " + clock + "." : "Moved the player to that chapter.");
        return;
      }
      pendingSeek = Math.floor(secs);
      const frame = document.getElementById("guide-frame");
      if (frame && typeof frame.src === "string") {
        frame.hidden = false;
        frame.src = embedSrc("eDXHxdwg_24") + "&start=" + pendingSeek;
      }
      setMediaStatus(
        clock
          ? "The player is still opening. It will start at " + clock + "."
          : "The player is still opening. It will start at that chapter."
      );
    } catch (err) {
      setMediaStatus("The player is not ready yet. The answer is on the page.");
    }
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

  function showYoutube(id) {
    hideLocal();
    showing = "youtube";
    pendingId = id;
    const frame = document.getElementById("guide-frame");
    if (frame) frame.hidden = false;
    if (ytReady && ytPlayer && typeof ytPlayer.loadVideoById === "function") {
      ytPlayer.loadVideoById(id);
      return;
    }
    if (frame) frame.src = embedSrc(id);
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
    try {
      if (ytPlayer || !window.YT || !window.YT.Player) return;
      const frame = document.getElementById("guide-frame");
      if (!frame) return;
      ytPlayer = new window.YT.Player("guide-frame", {
        events: {
          onReady: () => {
            ytReady = true;
            try {
              if (
                pendingSeek != null &&
                showing === "youtube" &&
                currentLink === BASE_LINK &&
                ytPlayer &&
                typeof ytPlayer.seekTo === "function"
              ) {
                ytPlayer.seekTo(pendingSeek, true);
                pendingSeek = null;
                return;
              }
              if (!pendingId || showing !== "youtube" || !ytPlayer || typeof ytPlayer.loadVideoById !== "function") return;
              ytPlayer.loadVideoById(pendingId);
            } catch (err) {
              /* player not ready */
            }
          },
        },
      });
    } catch (err) {
      ytPlayer = null;
      ytReady = false;
    }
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
    paint();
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
    paint();
    setMediaStatus("Playing that file on this PC. Your line is in the briefing. The video was not uploaded.");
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
    paint();
    setMediaStatus(
      (stamp ? "Saved this moment at " + stamp + ". " : "Saved this moment. ") + "In the briefing: " + sentence
    );
  });

  window.addEventListener("pagehide", hideLocal);
  renderBeginnerPath();
  const watch = document.getElementById("watch");
  if (watch) {
    watch.addEventListener("click", (event) => {
      const button = event.target.closest("[data-start]");
      if (!button || !watch.contains(button)) return;
      seekGuide(button.getAttribute("data-start"), button.getAttribute("data-clock") || "");
    });
  }
  try {
    loadYoutubeApi();
  } catch (err) {
    /* player API did not load */
  }

  document.getElementById("recap-file").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const count = L().ingestText(await file.text(), form.task.value || "mw4-dmz", recapForm.outcome.value || "note");
    renderLessons();
    paint();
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
    paint();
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
      paint();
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
  paint();
})();
