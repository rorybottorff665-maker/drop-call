(function () {
  const K = () => window.DMZ_KNOWLEDGE;

  function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function zoneOf(id) {
    return K().zones[id] || K().zones.imjin;
  }

  function riskLevel(input, zone) {
    let score = 0;
    if (input.squadSize === "solo") score += 2;
    if (num(input.cash) >= 40000) score += 2;
    if (num(input.cash) >= 80000) score += 1;
    if (input.plates === "none" || input.plates === "common") score += 2;
    if (!input.selfRevive) score += 1;
    if (input.backpack === "basic") score += 1;
    if (input.hunt) score += 3;
    if (input.minutesLeft <= 8) score += 2;
    if (/Extreme|Radiation/.test(zone.threat)) score += 1;
    if (score >= 7) return { id: "high", label: "Exfil now" };
    if (score >= 4) return { id: "mid", label: "Secure and rotate" };
    return { id: "low", label: "You can still farm" };
  }

  function moneyGoal(cash) {
    const c = num(cash);
    if (c < 20000) return "Run one Dynamic Op. About $10–20k goes to the Bank, plus a supply drop.";
    if (c < 50000) return "Put red valuables in a Secure Slot, then exfil so the Bank and Stash actually keep them.";
    if (c < 100000) return "You are worth hunting. Two exfil options, then leave. At the FOB, check the Bank cap before you sell.";
    return "Extract. Upgrade the Bank if this haul would sell past the cap, or the extra cash is deleted.";
  }

  function nextActions(input, zone) {
    const actions = [];
    if (input.plates === "none" || input.plates === "common") {
      actions.push("Get a better plate carrier from caches or a cleared site before a second objective.");
    }
    if (zone.threat === "Radiation" && !/mask|hazmat|rad/i.test(input.notes)) {
      actions.push("Gas mask or hazmat before you push Haneul. Durable masks spawn around the reactor.");
    }
    if (num(input.cash) >= 40000) {
      actions.push("Stop stacking cash on the operator. Exfil it into the Bank.");
    }
    if (input.hunt) {
      actions.push("Drop Hunt Operators and move. Do not run a Lieutenant tag while squads are on you.");
    }
    if (input.minutesLeft <= 8) {
      actions.push("Radiation is closing. Move to the backup exfil and stop looting.");
    }
    if (input.contracts.length) {
      const c = K().contracts[input.contracts[0]];
      if (c) actions.push(c.label + ": " + c.tip);
    }
    if (actions.length < 3) {
      actions.push("One loot stop in " + zone.label + ", Secure Slot the keys, then leave.");
    }
    if (actions.length < 3) {
      actions.push(K().extracts[1]);
    }
    return actions.slice(0, 3);
  }

  function contractAdvice(ids) {
    if (!ids.length) {
      return "No op tagged. Take a nearby Dynamic Op for Bank cash, or a Side Op if the pack is still basic.";
    }
    return ids
      .map((id) => K().contracts[id])
      .filter(Boolean)
      .map((c) => c.label + " — " + c.when + ". " + c.tip)
      .join(" ");
  }

  function loadout(input) {
    const mode = input.goal === "pvp" ? "pvp" : input.goal === "loot" ? "quiet" : "money";
    return K().loadouts[mode];
  }

  window.planMatch = function planMatch(input) {
    const zone = zoneOf(input.map);
    const risk = riskLevel(input, zone);
    const kit = loadout(input);
    return {
      mapLabel: K().mapLabel,
      zoneLabel: zone.label,
      threat: zone.threat,
      risk,
      kpis: {
        cash: "$" + num(input.cash).toLocaleString(),
        time: input.minutesLeft + " min",
        squad: input.squadSize,
        focus: input.goal,
      },
      money: moneyGoal(input.cash),
      loot: zone.loot,
      extracts: K().extracts,
      actions: nextActions(input, zone),
      contracts: contractAdvice(input.contracts),
      kit,
      fob: K().fob,
      notes: input.notes || "Add a note if you are radiated, holding a dog tag, or out of plates.",
    };
  };
})();
