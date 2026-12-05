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

  function renderCustom(input, matches) {
    const lines = matches.filter((row) => row.lesson.outcome !== "failed").map((row) => row.lesson.lesson);
    const avoid = matches.filter((row) => row.lesson.outcome === "failed").map((row) => row.lesson.lesson);
    const actions = (lines.length ? lines : ["Feed a lesson for this task. The Hajin baseline stays saved and is not used here."]).slice(0, 3);
    output.innerHTML = `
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
      <div class="kpis">
        <div class="kpi"><span>Hajin</span><b>${escapeHtml(plan.zoneLabel)}</b></div>
        <div class="kpi"><span>Wallet</span><b>${escapeHtml(plan.kpis.cash)}</b></div>
        <div class="kpi"><span>Clock</span><b>${escapeHtml(plan.kpis.time)}</b></div>
        <div class="kpi"><span>Stance</span><b class="${riskClass}">${escapeHtml(plan.risk.label)}</b></div>
      </div>
      <div class="plan">
        <div class="card">
          <h3>Next three actions</h3>
          <ol>${plan.actions.map((a) => `<li>${escapeHtml(a)}</li>`).join("")}</ol>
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
      `${plan.mapLabel} / ${plan.zoneLabel} | ${plan.risk.label} | ${plan.kpis.cash}`,
      "Actions:",
      ...plan.actions.map((a, i) => `${i + 1}. ${a}`),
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
      .map(
        (item) => `<div class="lesson">
          <b>${escapeHtml(item.task)} · ${escapeHtml(item.outcome)}</b>
          <span>${escapeHtml(item.lesson)}</span>
          <button type="button" class="ghost" data-id="${escapeHtml(item.id)}">Delete</button>
        </div>`
      )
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
