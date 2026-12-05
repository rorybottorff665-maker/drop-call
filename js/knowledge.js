/** Public MW4 DMZ baseline for Hajin. Seasons change names, spawns, and payouts. */
window.DMZ_KNOWLEDGE = {
  game: "Modern Warfare 4 DMZ",
  mapLabel: "Hajin Exclusion Zone",
  baseline:
    "Baseline: MW4 DMZ: ULTIMATE Beginners Guide to Get BETTER! (Best Tips & Tricks for DMZ) by Expel. https://www.youtube.com/watch?v=eDXHxdwg_24",
  guideHabits: {
    gear: "Gear up at the FOB before a hard zone.",
    money: "Take one money job.",
    pocket: "Put rare loot in a secure pocket.",
    leave: "Leave when the storm closes.",
  },
  extracts: [
    "Pick the closest green-smoke exfil and a backup before you call. Flares are loud and easy to camp",
    "Call the twin-rotor heli from cover, then hold the pad. Pressure goes up while you wait",
    "Step on together. Launch notes: solo starts a 5-second count; a squad waits until everyone is on, then a short final count",
    "Leave when the radiation timer is short. A Fulton or a flare is the other way out if the pad is a trap",
  ],
  phases: {
    first: {
      label: "Opening",
      doFirst: "Kit up before a second fight: plates, a backpack with a Secure Slot, and a rifle you can lose.",
      lines: [
        "Loot caches on the way. Searching containers is how the FOB and your DMZ level move",
        "One Dynamic Op if you want cash. Start it from the deploy menu or a field phone. Skip Hunt Operators",
        "Put keys and red items in a Secure Slot. Anything else dies with you",
      ],
    },
    mid: {
      label: "Middle",
      doFirst: "Finish the job you came for, Secure Slot the keepers, then rotate before the response climbs.",
      lines: [
        "Chain the next Dynamic Op by where it sits. Skip The Grid, the air-base bunker, and the prison Citadel until you are plated",
        "A radio-tower Side Op only shows a Lieutenant's general area. Look before you shoot",
        "If the HUD threat climbs, break contact toward quieter ground. Players are not on that meter",
      ],
    },
    late: {
      label: "Leave",
      doFirst: "Stop new fights. Move to the backup exfil and get out with what already counts.",
      lines: [
        "A Lieutenant dog tag marks you for the whole map. Take it only if you can board a heli now. Leaving it still paid the kill",
        "Do not start Hunt Operators, a Commander, or a second boss with a full bag",
        "Radiation closes from the storm timer. The early yellow circle drifting outward is a hint at the final exfil",
      ],
    },
  },
  avoid: [
    "Do not sell past the Bank cap. There is no warning, and the extra cash is deleted",
    "Do not sell Gold Bars or upgrade papers early. A lot of 'cash' items are also printer parts",
    "Do not take a Free Loadout on an operator you would hate to pay to recover",
    "Do not loot a body with no vultures until you have checked for Possum",
    "Do not fly a helicopter over downtown SAMs or Chang-san. The missile is fast",
  ],
  zones: {
    imjin: {
      label: "Imjin Farmland",
      threat: "Low (Rice Mill is Medium)",
      pro: "Use the fields to get plates and a pack. The ground is open, so move with a vehicle and do not cross the mill yard in the open.",
      loot: [
        "Quiet kit-up: plates, a backpack, and a clean rifle",
        "Secure Slot keys and red valuables before you drive north",
      ],
    },
    deadtown: {
      label: "Deadtown",
      threat: "Low outside, Medium in the Re-Education Centers",
      pro: "Short street loop, then the road out. The centers are where the troops stack up.",
      loot: ["Clinic and gas stations on the way through", "Do not clear every block"],
    },
    cheongun: {
      label: "Cheongun Village",
      threat: "Low (Heavenly Luck Casino is High)",
      pro: "Village streets are a kit-up. The casino is a dark multi-floor fight. Bring NVGs or stay outside.",
      loot: ["Gear from houses, then leave if the response climbs", "Casino vault runs are a story job, not a wander"],
    },
    hospital: {
      label: "Mirae General Hospital",
      threat: "Low on the published map; squads still cut through",
      pro: "Take meds and plates, then leave the lobby. Other squads path between the city and the north.",
      loot: ["Medkits repair a tourniquet wound. Bandages only hide it", "The chemical lab is a keyed stop, not the whole hospital"],
    },
    heights: {
      label: "Hajin River Heights",
      threat: "Medium",
      pro: "One apartment cluster, then the river road. Use it to rotate, not to camp.",
      loot: ["Loot one building line", "Vehicle out toward a green-smoke pad"],
    },
    array: {
      label: "Cheonwang Peak Array",
      threat: "Medium",
      pro: "Roof for a look, safes and the weapon locker, then down. A Colossus can roam the summit.",
      loot: ["High ground third-parties you if you linger", "Thermite is what launch runs used on a Colossus"],
    },
    stadium: {
      label: "Wolves Stadium",
      threat: "Medium (the Grid edge is the bad side)",
      pro: "One stand or the streets outside. Do not reset in the bowl, and do not push north into The Grid.",
      loot: ["In and out", "The theatre side is the calmer half"],
    },
    wharf: {
      label: "Songdo Wharf",
      threat: "Low",
      pro: "The wharf itself is a quiet lane. Take the loot you came for. La Grande Vie and the city edge are where it stops being quiet.",
      loot: ["Train and shoreline for a rotate", "Do not treat Low threat as empty of players"],
    },
    mall: {
      label: "NuriGO Mall",
      threat: "East Medium, West High",
      pro: "NVGs for the underground shops. Lieutenant Jang-ui's area is a weapons-program fight, not a shopping loop.",
      loot: ["Surface shops if the pack is small", "Do not linger in the dark tunnels"],
    },
    prison: {
      label: "14th Political Prison",
      threat: "High (the Citadel is Critical)",
      pro: "One wing and the key room, then rotate. The Citadel is a maze that isolates squads.",
      loot: ["Do not tour the whole prison", "Suppressed shots keep the response down"],
    },
    airbase: {
      label: "Chang-san Air Base",
      threat: "Critical outside, Extreme in the bunker",
      pro: "Stay out of the bunker until you have plates and a self-revive. Lieutenant Bale is a bunker fight.",
      loot: ["Grab the objective on the surface and leave", "The clinic has chemical lockers if you came geared"],
    },
    grid: {
      label: "The Grid",
      threat: "Critical (Nenshin Tech is Extreme)",
      pro: "Endgame only. DBN tower, Hanex, and Nenshin are plated stops. Go in for the tag or the key, then leave.",
      loot: ["Vertical fights and few ground exits", "Bad place to chain Dynamic Ops for XP"],
    },
    reactor: {
      label: "Haneul Nuclear Reactor",
      threat: "High, plus radiation",
      pro: "Mask and radiation gear before the line. Durable masks spawn around the site early. A hazmat suit buys time and is lost when you exfil.",
      loot: [
        "Official advice: do not enter unprotected. Water or the Compound Delta tunnel are the ways in",
        "Reactor 02 is the breach. The red zone burns masks, so carry a spare",
        "Open an irradiated container at decontamination, or Secure Slot it for next raid",
      ],
    },
  },
  contracts: {
    dynamic: {
      label: "Dynamic Operation",
      when: "You want Bank cash and a supply drop without starting a player hunt",
      tip: "Finish it and take the drop. The drop climbs Common, then Uncommon, then Rare. Launch reports put about $10,000–$20,000 into the Bank as soon as it completes, even if you die after. Treat that range as a baseline.",
    },
    side: {
      label: "Side Op",
      when: "You are learning a district or still in a basic pack",
      tip: "Trucks, lost drops, and radio towers. A tower only rough-locates a Lieutenant. Leave if operators collapse on the ping.",
    },
    order: {
      label: "DMZ Order",
      when: "You deployed for a story or FOB task",
      tip: "Do the order, Secure Slot the required item, then exfil. Orders are how the FOB grows.",
    },
    lieutenant: {
      label: "Lieutenant",
      when: "You have plates, a self-revive, and a squad that can hold a long fight",
      tip: "Study the ground first. The dog-tag case marks you on every Tac Map. Take it only if you can exfil immediately. Leaving the tag still pays XP, cash, and sometimes a room key.",
    },
    hunt: {
      label: "Hunt Operators",
      when: "Your kit is done and you want a player fight",
      tip: "This Dynamic Op is a full squad. Skip it on a money or crafting run.",
    },
  },
  loadouts: {
    quiet: {
      primary: "Suppressed rifle you can replace if you die",
      secondary: "Keep the second slot light until the pack is bigger than a basic 8-slot bag",
      gear: "Plates, self-revive, Secure Slot for keys. NVGs for NuriGO underground or the casino.",
    },
    money: {
      primary: "A reliable rifle. Dynamic Ops and the Vendor both pull fights",
      secondary: "Close weapon for the mall, prison, hospital, or casino",
      gear: "Plates and a gas mask if the route touches the reactor. Extract printer parts before a second boss.",
    },
    pvp: {
      primary: "Best rifle you are willing to lose, or a recovery-slot weapon",
      secondary: "Close weapon for interiors",
      gear: "Plate carrier and a self-revive before you hunt. A UAV tower finds people; a DDoS or a sedative inhaler is how launch players hid from it. Watch bodies for Possum.",
    },
  },
  fob: [
    "Upgrade the Bank before a big sale. Selling past the cap deletes the extra cash",
    "Offload printer ingredients and valuables into the shared Stash after every exfil",
    "Keep a mule operator for keys, with no weapon and no carrier, so a misclick warns you",
    "Infil refills equipped plates, ammo, and throwables. It does not refill the backpack",
  ],
  beginner: {
    first:
      "Find better loot and a gun you can fight with before a second fight. You have to survive both the AI and other players. Learn the FOB and your orders while you do that.",
    mid:
      "Traits and a better weapon are how this beginners guide says you get stronger. Find where the Lieutenant or the boss is before you start that fight.",
  },
  guides: [
    {
      title: "MW4 DMZ: ULTIMATE Beginners Guide to Get BETTER! (Best Tips & Tricks for DMZ)",
      by: "Expel",
      url: "https://www.youtube.com/watch?v=eDXHxdwg_24",
      note: "Public title and author are from YouTube oEmbed. The basic plan starts from four habits in this guide: gear at the FOB before a hard zone, one money job, a secure pocket for rare loot, and leave when the storm closes.",
    },
  ],
  beginnerPath: {
    chapters: [
      {
        title: "How DMZ works",
        publicTitle: "How to Play MW4 DMZ (DMZ Explained)",
        start: 30,
        clock: "0:30",
        order: "Learn the loop before you wander: kit at the FOB, one job, pocket what you must keep, and get out.",
      },
      {
        title: "Forward Operating Base",
        publicTitle: "NEW MW4 DMZ FOB Explained!",
        start: 60,
        clock: "1:00",
        order: "At the FOB, take plates, a backpack with a Secure Slot, and a rifle you can lose before a hard zone.",
      },
      {
        title: "Orders",
        publicTitle: "MW4 DMZ Orders and Missions Explained!",
        start: 490,
        clock: "8:10",
        order: "Run the order you deployed for, put what it needs in the safe pocket, then leave.",
      },
      {
        title: "Traits",
        publicTitle: "MW4 DMZ Traits Explained!",
        start: 1965,
        clock: "32:45",
        order: "Set a trait that helps the next fight. This guide treats traits as how you get stronger.",
      },
      {
        title: "Better weapons / loot",
        publicTitle: "MW4 DMZ How to Get Better Weapons!",
        start: 2490,
        clock: "41:30",
        order: "Find a better gun before a second fight, and put keys and red loot in the Secure Slot.",
      },
      {
        title: "Finding a Lieutenant",
        publicTitle: "How to Find Lieutenant and Boss in MW4 DMZ!",
        start: 2740,
        clock: "45:40",
        order: "Find the Lieutenant before you shoot. Plates and a self-revive first.",
      },
      {
        title: "Boss",
        publicTitle: "How to Find Lieutenant and Boss in MW4 DMZ!",
        start: 2740,
        clock: "45:40",
        order: "Look at the boss ground first. Do not start that fight while a bag you need is still on you.",
      },
      {
        title: "Getting better and leveling",
        publicTitle: "How to Get Better at MW4 DMZ (DMZ 2 Gameplay)",
        start: 2920,
        clock: "48:40",
        marks: [{ clock: "1:21:00", start: 4860, label: "Leveling" }],
        order: "Leave when the storm closes. Get better by finishing the raid. Leveling in this video starts at 1:21:00.",
      },
    ],
    questions: [
      {
        q: "What do I do at the FOB first?",
        a: "Gear up before you walk off. Plates, a backpack with a Secure Slot, and a rifle you can lose. Leave the hard zone until that kit is on you.",
        chapter: "Forward Operating Base",
        start: 60,
        clock: "1:00",
      },
      {
        q: "When do I take a Lieutenant?",
        a: "After you have found them, and only with plates and a self-revive. The dog tag marks you on the whole map, so pick it up only if you can leave now.",
        chapter: "Finding a Lieutenant",
        start: 2740,
        clock: "45:40",
      },
      {
        q: "What do I keep if I die?",
        a: "Whatever is already in the Secure Slot. Keys and red items stay. Loose loot on your body is gone.",
        chapter: "Better weapons / loot",
        start: 2490,
        clock: "41:30",
      },
      {
        q: "When do I leave?",
        a: "When the storm closes. Stop the new fight and move to the exfil you already picked.",
        chapter: "Getting better and leveling",
        start: 2920,
        clock: "48:40",
      },
      {
        q: "Do I start the boss yet?",
        a: "Not on a fresh kit. Find the ground first, with plates and a self-revive. If the bag you care about is still on you, leave instead.",
        chapter: "Boss",
        start: 2740,
        clock: "45:40",
      },
      {
        q: "What is the first loop?",
        a: "Kit at the FOB, take one job, pocket what you must keep, and get out. You have to live through the AI and other players.",
        chapter: "How DMZ works",
        start: 30,
        clock: "0:30",
      },
    ],
  },
};
