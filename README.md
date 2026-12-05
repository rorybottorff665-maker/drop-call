# MW DMZ Assistant

A **standalone match coach** for DMZ-style Call of Duty extraction. It never injects into the game, never reads memory, and never draws an overlay on the client. You type what you see in raid; it returns a plan for loot, cash, contracts, and extract.

This is not a cheat, trainer, ESP, aim helper, or game modification. Using injected mods or third-party software that interacts with the Call of Duty client can violate Activision’s security and account policies. Keep this app in a browser while you play.

## Run

Open `index.html` in a browser, or from this folder:

```powershell
python -m http.server 5173
```

Then visit `http://localhost:5173`.

## What it does

- **Match brief** — spawn, squad, cash, backpack, plates, time, contracts → a next-three-actions plan
- **Loadout desk** — insured-slot and field-upgrade suggestions from your risk level
- **Session log** — after-action notes stored in this browser only (`localStorage`)

No account, no API key, no connection to the game.
