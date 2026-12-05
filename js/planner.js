(function () {
  const K = () => window.DMZ_KNOWLEDGE;

  function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function riskLevel(input) {
    let score = 0;
    if (input.squadSize === "solo") score += 2;
    if (num(input.cash) >= 40000) score += 2;
    if (num(input.cash) >= 80000) score += 1;
    if (input.plates === "none" || input.plates === "1") score += 2;
    if (!input.selfRevive) score += 1;
    if (input.backpack === "small") score += 1;
    if (input.hunt) score += 3;
    if (input.minutesLeft <= 8) score += 2;
    if (score >= 7) return { id: "high", label: "Extract-first" };
    if (score >= 4) return { id: "mid", label: "Bank and rotate" };
    return { id: "low", label: "You can still farm" };
  }

  function moneyGoal(cash) {
    const c = num(cash);
    if (c < 20000) return "Hit ~$20–40k via one easy contract, then buy plates.";
    if (c < 50000) return "Dead-drop the wallet, then one loot building — do not stack all cash on-body.";
    if (c < 100000) return "You are a target. Bank excess, kit up, extract on a clean window.";
    return "Greed is the wipe. Extract or dead-drop; only fight if you must.";
  }

  function nextActions(input, map, risk) {
    const actions = [];
    if (input.plates === "none" || input.plates === "1") {
      actions.push("Get plates (bots, buy station, or a cleared stronghold) before any second contract.");
    }
    if (num(input.cash) >= 40000) {
      actions.push("Dead-drop or spend cash now so a wipe does not erase the raid.");
    }
    if (input.hunt) {
      actions.push("Drop the hunt or reverse it from cover; do not run a cargo/hostage while hunted.");
    }
    if (input.minutesLeft <= 8) {
      actions.push("Move to " + (map.extracts[0] || "the nearest extract") + " and stop looting.");
    }
    if (input.contracts.length) {
      const c = K().contracts[input.contracts[0]];
      if (c) actions.push("Finish or abandon " + c.label + ": " + c.tip);
    }
    if (actions.length < 3) {
      actions.push("One loot stop toward extract: backpack upgrade or keyed door, then leave.");
    }
    if (actions.length < 3) {
      actions.push("Call a secondary extract (" + (map.extracts[1] || "backup exfil") + ") if the first is contested.");
    }
    return actions.slice(0, 3);
  }

  function contractAdvice(ids) {
    if (!ids.length) {
      return "No contract tagged. Pick one close contract that matches risk — skip Hunt if you are money-running.";
    }
    return ids
      .map((id) => K().contracts[id])
      .filter(Boolean)
      .map((c) => c.label + " — " + c.when + ". " + c.tip)
      .join(" ");
  }

  function loadout(input) {
    const mode =
      input.goal === "pvp" ? "pvp" : input.goal === "loot" ? "quiet" : "money";
    return K().loadouts[mode];
  }

  window.planMatch = function planMatch(input) {
    const map = K().maps[input.map] || K().maps["al-mazrah"];
    const risk = riskLevel(input);
    const kit = loadout(input);
    return {
      mapLabel: map.label,
      risk,
      kpis: {
        cash: "$" + num(input.cash).toLocaleString(),
        time: input.minutesLeft + " min",
        squad: input.squadSize,
        focus: input.goal,
      },
      money: moneyGoal(input.cash),
      loot: map.loot,
      extracts: map.extracts,
      actions: nextActions(input, map, risk),
      contracts: contractAdvice(input.contracts),
      kit,
      notes:
        input.notes ||
        "No extra notes. Report what you see next: hunt, circle, squads on extract.",
    };
  };
})();
