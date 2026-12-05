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

  function moneyOrder(input) {
    const cash = num(input.cash);
    const closing = input.minutesLeft <= 8 || input.hunt;
    const onYou = "Cash on you is $" + cash.toLocaleString() + ".";
    if (closing) {
      return "No new job. " + (input.hunt ? "You are hunted." : "The storm is closing.") + " " + onYou;
    }
    if (input.goal === "pvp") {
      return "Plates and a self-revive before you hunt anyone. Skip Hunt Operators if this bag has to come home. " + onYou;
    }
    if (input.goal === "loot") {
      return "Hit the keyed room. Pocket the manual or the red item. Take a Dynamic Op only if the Bank is still thin. " + onYou;
    }
    if (cash >= 20000) {
      return "One money job is enough. You are already on $" + cash.toLocaleString() + ". Do not pick up another.";
    }
    if (cash >= 10000) {
      return "Finish that one money job, take the drop, and stop. " + onYou;
    }
    return "One money job. Grab a Dynamic Op. About $10k–$20k hits the Bank when it finishes, plus a supply drop. " + onYou;
  }

  function nextActions(input, zone) {
    const hard = hardZone(zone);
    const thin = input.plates === "none" || input.plates === "common";
    const closing = input.minutesLeft <= 8 || input.hunt;
    const armor = armorWord(input.plates);

    let gear = "FOB first. Armor is " + armor + ".";
    if (thin && hard) {
      gear += " " + zone.label + " eats a thin kit. Plates, a pack, and a rifle you can lose before you push it.";
    } else if (hard) {
      gear += " " + zone.label + " is a hard zone. Go in with this kit, or reset at the FOB if the plates are spent.";
    } else if (thin) {
      gear += " " + zone.label + " is where you build it: plates, a backpack with a Secure Slot, a rifle you can lose.";
    } else {
      gear += " " + zone.label + " is the quiet start. Take plates, a pack, and a rifle you can lose, and keep the good kit for a hard zone.";
    }

    const pocket = closing
      ? "Safe pocket now. Keys and red items go in the Secure Slot, then you move."
      : "Safe pocket. Keys and red items go in the Secure Slot. Anything loose dies with you.";

    const leave = input.hunt
      ? "Leave. Someone is hunting you. Backup exfil, call the bird from cover, get on."
      : "Leave when the storm closes. " + input.minutesLeft + " min on the clock. Green smoke, plus a backup, before you pop it.";

    const money = moneyOrder(input);
    const gearLine = gear + " From Forward Operating Base.";
    const moneyLine = input.goal === "pvp" || input.goal === "loot" ? money : money + " From Orders.";
    const pocketLine = pocket + " From Better weapons / loot.";
    const leaveLine = leave + " From Getting better and leveling.";
    if (closing) return [leaveLine, pocketLine, gearLine, moneyLine];
    return [gearLine, moneyLine, pocketLine, leaveLine];
  }

  function headline(input, zone) {
    if (input.hunt) return zone.label + ". They are on you. Pocket it and go.";
    if (input.minutesLeft <= 8) return zone.label + ". Storm is closing. Stop looting.";
    if (input.goal === "pvp") return zone.label + ". Plate up, then take the fight.";
    if (input.goal === "loot") return zone.label + ". Keyed room, then the pocket.";
    return zone.label + ". Kit, one job, pocket, out before the storm.";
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
      headline: headline(input, zone),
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
