(function () {
  const K = () => window.DMZ_KNOWLEDGE;

  function num(v) {
    const n = Number(v);
    return Number.isFinite(n) ? n : 0;
  }

  function zoneOf(id) {
    return K().zones[id] || K().zones.imjin;
  }

  function contractsOf(input) {
    return Array.isArray(input.contracts) ? input.contracts : [];
  }

  function phaseOf(input, zone) {
    const contracts = contractsOf(input);
    const thinKit = input.plates === "none" || input.plates === "common" || input.backpack === "basic";
    const hotZone = /Extreme|Critical/.test(zone.threat) && input.minutesLeft <= 12;
    const tagRun = contracts.indexOf("lieutenant") !== -1 && num(input.cash) > 0;
    if (input.minutesLeft <= 8 || input.hunt) return "late";
    if (!thinKit && (hotZone || tagRun)) return "late";
    if (thinKit || input.minutesLeft >= 22) return "first";
    return "mid";
  }

  function riskLevel(input, zone, phase) {
    let score = 0;
    if (input.squadSize === "solo") score += 2;
    if (input.plates === "none" || input.plates === "common") score += 2;
    if (!input.selfRevive) score += 1;
    if (input.backpack === "basic") score += 1;
    if (input.hunt) score += 3;
    if (input.minutesLeft <= 8) score += 2;
    if (/Extreme|Critical|Radiation|radiation/.test(zone.threat)) score += 1;
    if (contractsOf(input).indexOf("lieutenant") !== -1) score += 1;
    if (num(input.cash) >= 20000) score += 1;
    if (phase === "late") score += 1;
    if (score >= 7) return { id: "high", label: "Exfil now" };
    if (score >= 4) return { id: "mid", label: "Secure and rotate" };
    return { id: "low", label: "You can still farm" };
  }

  function moneyGoal(input) {
    const c = num(input.cash);
    if (input.goal === "loot" && c < 20000) {
      return "Loot the keyed room, Secure Slot the manual or the red item, then leave. Cash on your body is not in the Bank yet.";
    }
    if (c < 10000) {
      return "Run one Dynamic Op. Launch reports put about $10,000–$20,000 into the Bank when it finishes, plus a supply drop. That dollar range is a baseline.";
    }
    if (c < 20000) {
      return "You are around one op's payout. Secure Slot the keepers and finish the drop, then decide if a second op is worth the bag.";
    }
    return "Carried cash and loose loot only count after exfil. At the FOB, upgrade the Bank if this sale would pass the cap.";
  }

  function nextActions(input, zone, phase) {
    const book = K().phases[phase];
    const actions = [book.doFirst];
    if (input.plates === "none" || input.plates === "common") {
      actions.push("Get a better plate carrier from a cache or a cleared Low district before a second objective.");
    }
    if (/radiation/i.test(zone.threat) && !/mask|hazmat|rad/i.test(input.notes)) {
      actions.push("Gas mask and radiation gear before Haneul. A spare mask. The red zone burns them.");
    }
    if (input.hunt || contractsOf(input).indexOf("hunt") !== -1) {
      actions.push("Drop the player hunt unless the bag is empty. Do not carry a Lieutenant tag while squads are on you.");
    }
    if (input.minutesLeft <= 8) {
      actions.push("Radiation is closing. Move to the backup exfil and stop looting.");
    }
    if (contractsOf(input).length) {
      const c = K().contracts[contractsOf(input)[0]];
      if (c) actions.push(c.label + ": " + c.tip);
    }
    const repeatsZone = actions.some((line) => line === zone.pro || (/mask|radiation/i.test(line) && /mask|radiation/i.test(zone.pro)));
    if (actions.length < 3 && !repeatsZone) actions.push(zone.pro);
    if (actions.length < 3) actions.push(K().extracts[0]);
    const seen = {};
    return actions.filter((line) => {
      if (seen[line]) return false;
      seen[line] = true;
      return true;
    }).slice(0, 3);
  }

  function proLines(input, zone, phase) {
    const book = K().phases[phase];
    const lines = [zone.pro].concat(book.lines);
    if (input.goal === "pvp" && phase !== "late") {
      lines.push("Hunt only after plates and a self-revive. Four operator kills is the launch path to Wanted.");
    }
    if (input.squadSize === "solo") {
      lines.push("Turn squad fill off if you want to be alone. You can still meet full squads.");
    }
    const out = lines.slice(0, 4);
    const extra = K().beginner && K().beginner[phase];
    if (extra) out.push(extra);
    return out;
  }

  function avoidNow(input, zone) {
    const list = [];
    if (/radiation/i.test(zone.threat)) {
      list.push("Do not cross the reactor line with no mask. Official advice is to stay out without protective gear.");
    }
    if (contractsOf(input).indexOf("hunt") !== -1 || input.hunt) {
      list.push("Do not stack a Hunt Operators op on a crafting run. It pulls a full squad.");
    }
    if (contractsOf(input).indexOf("lieutenant") !== -1 || /Extreme|Critical/.test(zone.threat)) {
      list.push("Do not pick up the dog tag unless the exfil is already the next move.");
    }
    K().avoid.forEach((line) => list.push(line));
    const seen = {};
    return list.filter((line) => {
      if (seen[line]) return false;
      seen[line] = true;
      return true;
    }).slice(0, 3);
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
    const phaseId = phaseOf(input, zone);
    const phase = K().phases[phaseId];
    const risk = riskLevel(input, zone, phaseId);
    return {
      mapLabel: K().mapLabel,
      baseline: K().baseline,
      zoneLabel: zone.label,
      threat: zone.threat,
      phaseId,
      phaseLabel: phase.label,
      risk,
      kpis: {
        cash: "$" + num(input.cash).toLocaleString(),
        time: input.minutesLeft + " min",
        squad: input.squadSize,
        focus: input.goal,
      },
      money: moneyGoal(input),
      loot: zone.loot,
      extracts: K().extracts,
      actions: nextActions(input, zone, phaseId),
      pro: proLines(input, zone, phaseId),
      avoid: avoidNow(input, zone),
      contracts: contractAdvice(contractsOf(input)),
      kit: loadout(input),
      fob: K().fob,
      guides: K().guides || [],
      notes: input.notes || "Add a note if you are radiated, holding a dog tag, or out of plates.",
    };
  };
})();
