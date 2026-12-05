/** Public MW4 DMZ notes for Hajin. Seasons change names and payouts. */
window.DMZ_KNOWLEDGE = {
  game: "Modern Warfare 4 DMZ",
  mapLabel: "Hajin Exclusion Zone",
  extracts: [
    "Pick the closest exfil and a backup before you call anything",
    "Scout roofs and doors, then call from cover. The helicopter is loud",
    "Leave when the radiation timer is short, even if a bag is not full",
  ],
  zones: {
    imjin: {
      label: "Imjin Farmland",
      threat: "Low",
      loot: [
        "Use this as a quiet kit-up: plates, a backpack, and a clean rifle",
        "Put keys and red valuables in a Secure Slot before you push north",
      ],
    },
    prison: {
      label: "14th Political Prison",
      threat: "High",
      loot: ["Clear one wing, take the key room, then rotate. Do not tour the whole prison"],
    },
    airbase: {
      label: "Chang-san Air Base",
      threat: "Extreme in the bunker",
      loot: ["Stay out of the bunker until you have plates and a self-revive", "Grab the objective and leave the airfield"],
    },
    deadtown: {
      label: "Deadtown",
      threat: "Medium",
      loot: ["Short loot loop through buildings, then a road toward exfil"],
    },
    cheongun: {
      label: "Cheongun Village",
      threat: "Medium",
      loot: ["Village interiors for gear, then disengage if threat starts climbing"],
    },
    hospital: {
      label: "Mirae General Hospital",
      threat: "High",
      loot: ["Medical loot and plates first. Other squads path through here"],
    },
    array: {
      label: "Cheonwang Peak Array",
      threat: "Medium",
      loot: ["High ground for a look, then drop before you get third-partied"],
    },
    heights: {
      label: "Hajin River Heights",
      threat: "Medium",
      loot: ["Use the river line to rotate. Loot one cluster, then move"],
    },
    mall: {
      label: "NuriGO Mall",
      threat: "High",
      loot: ["Bring NVGs for the underground shops. Do not linger in the dark with a small pack"],
    },
    grid: {
      label: "The Grid",
      threat: "Extreme at Nenshin Tech",
      loot: ["DBN tower and Nenshin are endgame stops. Go in plated, leave with the tag or the key"],
    },
    wharf: {
      label: "Songdo Wharf",
      threat: "High",
      loot: ["Wharf fights are loud. Take the loot you came for and use a vehicle out"],
    },
    stadium: {
      label: "Wolves Stadium",
      threat: "High",
      loot: ["One stand or one tunnel, then out. The bowl is a bad place to reset"],
    },
    reactor: {
      label: "Haneul Nuclear Reactor",
      threat: "Radiation",
      loot: [
        "Gas mask or a hazmat suit before you cross the line",
        "Durable masks spawn around the reactor. The suit is lost when you exfil",
      ],
    },
  },
  contracts: {
    dynamic: {
      label: "Dynamic Operation",
      when: "You want cash and a supply drop without starting a hunt",
      tip: "Finish it and take the drop. Payout is about $10–20k into the Bank, and the drop gets better each success.",
    },
    side: {
      label: "Side Op",
      when: "You are learning a district or still in a basic pack",
      tip: "Towers, trucks, and lost drops. Leave if operators collapse on the ping.",
    },
    order: {
      label: "DMZ Order",
      when: "You deployed for a story or FOB task",
      tip: "Do the order, secure the required item, then exfil. Orders are how the FOB grows.",
    },
    lieutenant: {
      label: "Lieutenant",
      when: "You have plates and a squad that can hold a long fight",
      tip: "The dog-tag case marks you on the Tac Map. Take it only if you can exfil immediately.",
    },
    hunt: {
      label: "Hunt Operators",
      when: "Your kit is done and you want PvP",
      tip: "Skip this on a money or crafting run. A hunt is how a full bag stays in Hajin.",
    },
  },
  loadouts: {
    quiet: {
      primary: "Suppressed AR you can replace if you die",
      secondary: "Keep the second slot light until the backpack is bigger than a basic pack",
      gear: "Plate carrier, self-revive, Secure Slot for keys. NVGs if you are going under NuriGO.",
    },
    money: {
      primary: "Reliable AR. Dynamic Ops and the Vendor both pull fights",
      secondary: "SMG or shotgun once you are in malls, the prison, or the hospital",
      gear: "Plates and a gas mask. Extract cash and printer ingredients before you chase a second boss.",
    },
    pvp: {
      primary: "Best rifle you are willing to lose, or a recovery-slot weapon",
      secondary: "Close weapon for interiors",
      gear: "Do not hunt until you have a plate carrier and a self-revive. Watch bodies for Possum.",
    },
  },
  fob: [
    "Upgrade the Bank before you sell a big haul. Selling past the cap deletes the extra cash",
    "Offload printer ingredients and valuables into the Stash after every exfil",
    "Keep a mule operator for keys. Do not deploy that operator by accident",
  ],
};
