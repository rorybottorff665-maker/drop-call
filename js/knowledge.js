/** Public, high-level DMZ playbook. Treat names as planning labels; seasons change. */
window.DMZ_KNOWLEDGE = {
  maps: {
    "al-mazrah": {
      label: "Al Mazrah",
      extracts: ["closest marked exfil", "secondary if hunt is on you", "final/forced extract if the timer is gone"],
      money: [
        "Bank cash at a dead drop as soon as you pass ~$40k so a wipe does not zero the wallet",
        "Buy station: plates, gas mask, self revive before chasing more loot",
        "High cash density: city blocks, strongholds, locked spaces, supply drops after you can hold a fight",
      ],
      loot: [
        "Prioritize backpack upgrades and insured-weapon replacements over random guns",
        "Keys and keyed doors beat wandering for high-tier loot",
        "If backpack is small, extract or dead-drop valuables instead of greed-looting",
      ],
    },
    "ashika": {
      label: "Ashika Island",
      extracts: ["boat/shore extracts if you are loaded", "inland extract only with plates and a clear"],
      money: [
        "Short raids: one contract + one loot building, then leave",
        "Do not overstay once you have a backpack upgrade and a insured replacement",
      ],
      loot: ["Castle and town interiors", "Water routes for reposition, not for AFK looting"],
    },
    "vondel": {
      label: "Vondel",
      extracts: ["plan two extracts before you commit to a fight in the canals"],
      money: ["Cruise control: one high-pay contract, dead drop, then a keyed interior"],
      loot: ["Vertical buildings and museum-style interiors", "Swim/reposition if operators collapse"],
    },
    "building-21": {
      label: "Building 21",
      extracts: ["extract on the first clean window after you have the items you entered for"],
      money: ["This is a kit raid, not a wallet raid — take weapons/items, leave"],
      loot: ["Stick to the floor plan you briefed; do not third-party unless you have plates"],
    },
  },
  contracts: {
    raid: {
      label: "Raid weapon stash",
      pay: "high",
      when: "You have plates and a squad that can hold a building",
      tip: "Clear the site, grab the case, rotate immediately. Do not linger on the objective.",
    },
    hvt: {
      label: "Eliminate HVT",
      pay: "medium",
      when: "Early raid, you need a quick cash spike",
      tip: "Treat it as a bot fight with operator risk. Reset if you hear a third party.",
    },
    cargo: {
      label: "Cargo / deliver",
      pay: "medium-high",
      when: "You control a vehicle and the route is not hunted",
      tip: "Drive off-route. If hunted, dump the contract and keep the cash you already have.",
    },
    hostage: {
      label: "Hostage",
      pay: "high",
      when: "Squad of 2–3, you can hold a small site",
      tip: "Secure, wait, extract the hostage. Do not start this if you are already loaded.",
    },
    intel: {
      label: "Secure intel / spy drone",
      pay: "medium",
      when: "Solo or quiet play",
      tip: "Good filler while rotating toward extract. Low greed.",
    },
    hunt: {
      label: "Hunt squad",
      pay: "high risk",
      when: "You want PvP and your kit is complete",
      tip: "Skip this if you are money-running. Taking a hunt is how loaded squads lose the wallet.",
    },
  },
  loadouts: {
    quiet: {
      primary: "Suppressed mid-range AR or SMG you can replace in-raid",
      secondary: "Sniper or marksman only if you have a large backpack later",
      gear: "3-plate vest goal, medium backpack, UAV / heartbeat if found, self revive",
    },
    money: {
      primary: "Reliable AR — fights will find you at buy stations",
      secondary: "Pistol until you find a shotgun or SMG for interiors",
      gear: "Gas mask, plates, dead-drop cash often",
    },
    pvp: {
      primary: "Your best insured AR/SMG",
      secondary: "Launcher or shotgun depending on map interiors",
      gear: "Do not hunt until you have plates + self revive",
    },
  },
};
