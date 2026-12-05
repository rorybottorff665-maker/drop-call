(function () {
  const KEY = "mw4-learner-v1";
  const BASELINE = "mw4-dmz";

  function read() {
    try {
      const items = JSON.parse(localStorage.getItem(KEY) || "[]");
      return Array.isArray(items) ? items : [];
    } catch {
      return [];
    }
  }

  function write(items) {
    localStorage.setItem(KEY, JSON.stringify(items.slice(0, 200)));
  }

  function tokens(text) {
    return String(text || "")
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((word) => word.length > 2);
  }

  function briefText(input) {
    const zone = window.DMZ_KNOWLEDGE.zones[input.map];
    return [
      input.task,
      input.spawn,
      input.notes,
      input.goal,
      (input.contracts || []).join(" "),
      zone ? zone.label : "",
      zone ? zone.threat : "",
    ].join(" ");
  }

  function score(lesson, input) {
    const lessonTask = (lesson.task || BASELINE).toLowerCase();
    const inputTask = (input.task || BASELINE).toLowerCase();
    let points = lessonTask === inputTask ? 5 : 0;
    const have = new Set(tokens(briefText(input)));
    tokens(lesson.situation + " " + lesson.lesson).forEach((word) => {
      if (have.has(word)) points += 2;
    });
    if (lesson.outcome === "worked") points += 1;
    return points;
  }

  function add(lesson) {
    const items = read();
    items.unshift({
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      at: new Date().toISOString(),
      task: (lesson.task || BASELINE).trim() || BASELINE,
      situation: String(lesson.situation || "").trim(),
      lesson: String(lesson.lesson || "").trim(),
      outcome: lesson.outcome || "note",
    });
    write(items);
    return items[0];
  }

  function remove(id) {
    write(read().filter((item) => item.id !== id));
  }

  function match(input, limit) {
    return read()
      .map((lesson) => ({ lesson, points: score(lesson, input) }))
      .filter((row) => row.points > 0)
      .sort((a, b) => b.points - a.points)
      .slice(0, limit || 5);
  }

  function isBaseline(task) {
    return !task || String(task).trim().toLowerCase() === BASELINE;
  }

  window.DMZ_LEARNER = {
    BASELINE,
    read,
    add,
    remove,
    match,
    isBaseline,
    exportText() {
      return JSON.stringify(read(), null, 2);
    },
    importText(text) {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("File must be a list of lessons");
      const clean = parsed
        .filter((row) => row && (row.lesson || row.situation))
        .map((row) => ({
          id: row.id || Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
          at: row.at || new Date().toISOString(),
          task: String(row.task || BASELINE).trim() || BASELINE,
          situation: String(row.situation || "").trim(),
          lesson: String(row.lesson || "").trim(),
          outcome: ["worked", "failed", "note"].includes(row.outcome) ? row.outcome : "note",
        }));
      write(clean.concat(read()).slice(0, 200));
      return clean.length;
    },
  };
})();
