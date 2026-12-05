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

  function habits() {
    return K().guideHabits;
  }

  function armorWord(plates) {
    if (plates === "none") return "none";
    if (plates === "common") return "weak";
    if (plates === "epic") return "strong";
    return "okay";
  }

  function hardZone(zone) {
    const main = String(zone.threat).split("(")[0];
    return /Extreme|Critical|High/.test(main);
  }

  function moneyGoal(input) {
    const lead = habits().money;
    const c = num(input.cash);
    const closing = input.minutesLeft <= 8 || input.hunt;
    if (closing) {
      const why = input.hunt ? "You are hunted." : input.minutesLeft + " minutes left.";
      return lead + " Skip it. " + why + " " + habits().leave;
    }
    if (input.goal === "loot" && c < 20000) {
      return lead + " After that, loot the keyed room, Secure Slot the manual or the red item, then leave. Cash on your body is not in the Bank yet.";
    }
    if (c < 10000) {
      return lead + " Run one Dynamic Op. Launch reports put about $10,000–$20,000 into the Bank when it finishes, plus a supply drop. That dollar range is a baseline. Cash on you is $" + c.toLocaleString() + ".";
    }
    if (c < 20000) {
      return lead + " You are around one op's payout ($" + c.toLocaleString() + "). Secure Slot the keepers and finish the drop. Do not add a second job.";
    }
    return lead + " You are already carrying $" + c.toLocaleString() + ". Do not add another. Carried cash and loose loot only count after exfil. At the FOB, upgrade the Bank if this sale would pass the cap.";
  }

  function nextActions(input, zone) {
    const h = habits();
    const hard = hardZone(zone);
    const thin = input.plates === "none" || input.plates === "common";
    const closing = input.minutesLeft <= 8 || input.hunt;
    const cash = num(input.cash);
    const armor = armorWord(input.plates);

    let gear = h.gear + " Armor is " + armor + ".";
    if (thin && hard) {
      gear += " " + zone.label + " is a hard zone, so kit up at the FOB before you push it.";
    } else if (thin) {
      gear += " Kit up before you leave " + zone.label + " for a hard zone.";
    } else if (hard) {
      gear += " " + zone.label + " is a hard zone. Use the armor you have, or reset at the FOB if it is spent.";
    } else {
      gear += " " + zone.label + " is not that hard zone. Keep this kit for when you move to one.";
    }

    let money = h.money;
    if (closing) {
      money += input.hunt ? " Skip it. Someone is hunting you." : " Skip it. The storm is closing.";
    } else if (cash >= 20000) {
      money += " You are already carrying $" + cash.toLocaleString() + ", so do not add another.";
    } else if (cash >= 10000) {
      money += " Finish that one. Cash on you is $" + cash.toLocaleString() + ".";
    } else {
      money += " Cash on you is $" + cash.toLocaleString() + ".";
    }

    const pocket = h.pocket + (closing ? " Do that, then go." : " " + h.leave);
    const leave = h.leave + (input.hunt ? " Someone is hunting you." : " " + input.minutesLeft + " minutes left.");

    if (closing) return [leave, gear, pocket];
    return [gear, money, pocket];
  }

  function lootLines(zone) {
    return [habits().pocket].concat(zone.loot);
  }

  function extractLines(input) {
    const leave = habits().leave;
    const lines = [leave];
    if (input.hunt) lines.push("Someone is hunting you. Move to the backup and get out.");
    else if (input.minutesLeft <= 8) lines.push(input.minutesLeft + " minutes left. Stop looting and move.");
    return lines.concat(K().extracts);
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

  function contractAdvice(input) {
    const ids = contractsOf(input);
    if (input.minutesLeft <= 8 || input.hunt) {
      return habits().leave + " Do not start another job.";
    }
    if (!ids.length) {
      return "No op tagged. A nearby Dynamic Op is that one money job, or a Side Op if the pack is still basic.";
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
      loot: lootLines(zone),
      extracts: extractLines(input),
      actions: nextActions(input, zone),
      guide: (K().guides && K().guides[0]) || null,
      pro: proLines(input, zone, phaseId),
      avoid: avoidNow(input, zone),
      contracts: contractAdvice(input),
      kit: loadout(input),
      fob: K().fob,
      guides: K().guides || [],
      notes: input.notes || "Add a note if you are radiated, holding a dog tag, or out of plates.",
    };
  };
})();
