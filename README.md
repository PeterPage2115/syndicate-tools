# Syndicate Tools

Tools for The Syndicate family in [Mafia Reborn](https://mafiareborn.com).

| File | What it is |
| --- | --- |
| `syndicate-family-panel.user.js` | **For every member.** Your own panel beside the game: best missions, gang war, timers, what you gained today, your activity points and your damage. |
| `syndicate-activity-reporter.user.js` | Tampermonkey script for leaders: the leader panel on the Family tab, Discord reports, leaderboard, war alerts, recruits and invites, boost reminders. |
| `syndicate-mission-picker.html` | The Mission Reader bookmarklet, for members who don't want a script. Open the file and drag the button to the bookmarks bar. |
| `tools/build-member.js` | Makes the member panel out of the leader script. |
| `screenshots/` | Pictures for the Discord posts. |

## The family panel (for members)

A panel at the right of the game with five tabs:

- **🎯 Missions**: which of your missions gives the most XP, cash or stats for its energy, and when your running mission is done.
- **🗺️ Gang war**: your chances against each district's next opponent.
- **⏱ Timers**: black market, corner shop, Wanted, gang war, survival and the bonus opponent, in every city.
- **📈 Today**: the XP, cash and gold you gained today and where from, your activity points, how many more you need for the full family bonus, and your last 14 days.
- **💥 Damage**: how hard you hit each class with your current gear.

Shortly before a family war, a red bar says whether you're registered.

It only reads what the game already shows you. It never plays for you, posts nothing anywhere, and keeps everything in your own browser.

### Installing

1. Install [Tampermonkey](https://www.tampermonkey.net/) in your browser (Chrome, Edge, Opera GX, Firefox).
2. In Chrome, Edge or Opera: open the browser's extensions page, click **Details** on Tampermonkey and turn on **Allow user scripts** (on older versions: turn on **Developer mode** at the top right of the extensions page).
3. Open **[this install link](https://raw.githubusercontent.com/albidzn/syndicate-tools/main/syndicate-family-panel.user.js)** and click **Install**.
4. Open or reload [mafiareborn.com](https://mafiareborn.com). The panel appears at the right. The `–` button makes it small, the `×` closes it until you open the Godfather bar or the Family tab again.

Updates come by themselves whenever a new version is put here (Tampermonkey checks about once a day).

### Changing it yourself

It's plain JavaScript and open to everyone. Open the Tampermonkey dashboard, click the script and edit it. If you change your copy, turn off its updates in Tampermonkey's settings for that script, so an update doesn't replace your changes.

## Installing the leader script

1. Install [Tampermonkey](https://www.tampermonkey.net/) and allow user scripts in the browser's extension settings.
2. Open [the script's raw file](https://raw.githubusercontent.com/albidzn/syndicate-tools/main/syndicate-activity-reporter.user.js). Tampermonkey offers to install it.
3. Open the game's Family tab. The panel appears at the top right.

Tampermonkey checks this repository for new versions by itself, about once a day. To update right away: Tampermonkey dashboard → Installed scripts → Syndicate Activity Reporter → Check for updates.

Discord webhook links, member links and history are saved only in each browser, never in this repository. Use the panel's backup button to move them between PCs.

Only one of the two scripts runs at a time in a browser, so leaders don't need the family panel.

## Making a change

1. Edit `syndicate-activity-reporter.user.js`.
2. Raise the version in **both** places: `// @version` in the header and `var VERSION` near the top. Tampermonkey only updates when `@version` goes up. Versions are `major.minor.patch`:
   - **patch** (2.0.0 → 2.0.1) for fixes and small tweaks,
   - **minor** (2.0.1 → 2.1.0) for new features,
   - **major** (2.x → 3.0.0) only for big redesigns.
3. Add a short entry for the new version to `CHANGES` near the top of the script. The first time the new version runs on the PC with the leadership webhook, these notes are posted to the leadership chat.
4. Optional, to pass the change on to members: `npm install` once, then `npm run build-member`. That rewrites `syndicate-family-panel.user.js` from the leader script. Code only for leaders is marked with `MEMBER` checks and is left out of the member file completely.
5. Commit and push to `main`. Everyone gets the new version with the next update check.

The Mission Reader has no automatic updates: after a change, raise its `VERSION`, and members re-add the bookmark from the new file.
