(function () {
  const form = document.getElementById("brief-form");
  const output = document.getElementById("output");
  const logEl = document.getElementById("session-log");
  const clearBtn = document.getElementById("clear-log");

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
      logEl.innerHTML = '<p class="empty">No after-action notes yet. Generate a brief, then save it.</p>';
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
    };
  }

  function renderPlan(plan, input) {
    const riskClass =
      plan.risk.id === "high" ? "risk-high" : plan.risk.id === "mid" ? "risk-mid" : "risk-low";
    output.innerHTML = `
      <div class="kpis">
        <div class="kpi"><span>Map</span><b>${escapeHtml(plan.mapLabel)}</b></div>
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
          <p>Spawn note: ${escapeHtml(input.spawn)}</p>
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
      </div>
      <div class="actions">
        <button type="button" class="primary" id="save-brief">Save after-action</button>
        <button type="button" class="ghost" id="copy-brief">Copy plan</button>
      </div>
    `;

    const text = [
      `${plan.mapLabel} | ${plan.risk.label} | ${plan.kpis.cash}`,
      "Actions:",
      ...plan.actions.map((a, i) => `${i + 1}. ${a}`),
      "Money: " + plan.money,
    ].join("\n");

    document.getElementById("save-brief").onclick = () => {
      const items = readLog();
      items.unshift({
        time: new Date().toLocaleString(),
        summary: `${plan.mapLabel} ${plan.kpis.cash} — ${plan.actions[0]}`,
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

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const input = formInput();
    renderPlan(window.planMatch(input), input);
  });

  clearBtn.addEventListener("click", () => {
    writeLog([]);
    renderLog();
  });

  renderLog();
})();
