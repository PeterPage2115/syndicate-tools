// ==UserScript==
// @name         Syndicate Activity Reporter
// @namespace    syndicate-tools
// @version      2.65.3
// @description  Leader panel on the Family tab, daily and weekly activity reports, a live leaderboard and war alerts in Discord.
// @match        https://mafiareborn.com/*
// @grant        none
// @run-at       document-idle
// @updateURL    https://raw.githubusercontent.com/albidzn/syndicate-tools/main/syndicate-activity-reporter.user.js
// @downloadURL  https://raw.githubusercontent.com/albidzn/syndicate-tools/main/syndicate-activity-reporter.user.js
// ==/UserScript==

// Tampermonkey runs scripts in a sandbox that can't see the game's React data,
// so the reporter is added to the page as an ordinary script and runs there.
(function () {
  var s = document.createElement("script");
  s.textContent = "(" + reporter.toString() + ")();";
  document.documentElement.appendChild(s);
  s.remove();
})();

function reporter() {
  "use strict";
  if (window.__synActivity) { return; }
  window.__synActivity = true;
  var VERSION = "2.65.3";
  // What's new, posted to the leadership chat the first time a new version runs (see announceVersion). Add an entry with every release.
  var CHANGES = {
    "2.65.3": [
      "The account chip at the top shows your family rank (Godfather, Counselor, Capo, Soldier) in the leader panel too, like the member panel already does."
    ],
    "2.65.2": [
      "Family card gear check is on in the member panel for Counselors (like their War tab). Other members see the card without it."
    ],
    "2.65.1": [
      "Family card: the gear check's progress fits its box now (\"12 / 41 fighters\", then \"Playing 40%\", with a small bar). Hover for the full step. Leader panel only."
    ],
    "2.65.0": [
      "Family card: a With gear box with a 🔍 Check button. It loads every fighter of both families with their real gear (about a second each) and plays the war out, like the War tab's gear check, and shows the win chance and how many we'd lose. Leader panel only for now, for testing."
    ],
    "2.64.1": [
      "Family card is on for members too (information only; declaring war still needs a Counselor or the Godfather in the game). Members get the change note in the Family Panel channel."
    ],
    "2.64.0": [
      "Family card: open another family's page and a strip above their Members box shows the war win chance against them, strength and levels side by side, whether they can be attacked now (and when they're free), and our past wars with them. Information only, no declare button. Leader panel only for now, for testing."
    ],
    "2.63.2": [
      "Player card is on for members too, after testing on the leader panel. Members get the change note in the Family Panel channel."
    ],
    "2.63.1": [
      "Player card: smaller, in a 2×2 layout, and it now sits in the open space above the profile, left of the game's Equipment box, instead of over your stats. Where you drag it is kept."
    ],
    "2.63.0": [
      "Player card: open a player's profile (or the fight screen for them) and a small card shows your win chance against them, the honor if you win or lose, your attacks on them today, the free attack and your past fights with them. Information only, no fight button. Drag it by its title, × closes it for that player. Christmas look in the season. Leader panel only for now; members get it once it's tested."
    ],
    "2.62.7": [
      "Police odds: fights saved before 2.60 (no result, won and lost mixed) no longer count, in the panel and in the family totals. Fix by PeterPage."
    ],
    "2.62.6": [
      "Duels scan sizes: 10, 25 and 50 (the 100 scan is gone), both panels."
    ],
    "2.62.5": [
      "Family Panel channel: a change note for the family members in the duel scan."
    ],
    "2.62.4": [
      "Duels scan: family members are listed too, marked 🎩 (both panels). Scan again to see them."
    ],
    "2.62.3": [
      "Family Panel channel: posts come from the family characters, with their picture, like the family chat."
    ],
    "2.62.2": [
      "Family Panel channel: the newest member change note now posts even when the version you're on has no note of its own, so the 2.62.0 note goes out now."
    ],
    "2.62.1": [
      "Removed the Most Wanted poster and the threat radar."
    ],
    "2.62.0": [
      "Family Panel: a ⚔️ Duels tab (scan around your rank, win % and honor per fight, damage, stat advice) in place of Damage.",
      "Family Panel: Counselors see their rank in the panel and get a 🏴 War tab with our wars, the target scan, gear checks and Attack now.",
      "Police odds: an on/off switch for your own odds and for the family odds, on by default.",
      "Christmas version of the intro (until 6 January), the usual one comes back after.",
      "New Discord setting, Family Panel channel: member panel change notes post there with the @family role and a picture."
    ],
    "2.61.0": [
      "Gained today: gold from achievements (honor ranks, duels won, missions and the rest) now has its own row, 🏆 Achievements, instead of landing on what you did just before."
    ],
    "2.60.0": [
      "Police odds only count fights you win from now on (the police never come after a lost fight). What's counted so far stays. The family police odds now also have Survival and Wanted, and both police odds show as cards in three columns."
    ],
    "2.59.0": [
      "Police odds (yours and the family's) now show as small cards: police and SWAT as a percentage of fights for gang war, duels, missions and all fights. Show lists opens the full lists with the likely ranges."
    ],
    "2.58.0": [
      "Christmas look, from Dec 1 to Jan 6 every year: fairy lights, snow (gold sparkles in Miami), a Santa hat, candy-cane tabs and a Christmas countdown on the Missions tab, in each city's own colours. The ❄️ button turns the snow off, the × hides the countdown for the day."
    ],
    "2.57.0": [
      "Family police odds: once a day every panel adds its police and SWAT counts to a family total (only the counts and a scrambled account id, no names), and Police odds on the Missions tab shows the family numbers under your own, so the real odds show up much faster. Each player can stop sharing there with one click."
    ],
    "2.56.0": [
      "Several game accounts in one browser now each keep their own panel data (missions, Today, police odds, timers, fight checks, and in the member panel the family activity too). The panel shows the name of the account logged in at the top. What was saved before goes to the first account that logs in after the update."
    ],
    "2.55.0": [
      "Police odds is simpler: one row each for gang war, duels and missions. Gang war now counts only fights you won (it starts again from zero), the same police waiting for you is no longer counted twice, and the missions-ending-in-a-fight line is gone."
    ],
    "2.54.0": [
      "New on the Missions tab: Police odds. It counts how often the police and SWAT show up after your fights (per mission giver, duels and gang war), which missions end in a fight, and what the police fights gave you, including how often you get the mission XP boost. Only your own fights, from now on."
    ],
    "2.53.0": [
      "The fight rules follow the class balance patch of Dec 2: Bully dodge is 7% instead of 9.1%, and a bulletproof vest now multiplies with the class's own damage reduction (with a 10% vest: Bully 55%, Rogue 32.5%, Tactician 19%). Duel win chances, damage numbers and the gang war use the new rules. The check against real fights starts fresh and only counts fights from after the patch."
    ],
    "2.52.0": [
      "Fixes and additions from PeterPage: names with an apostrophe no longer break tooltips, the war tooltip shows clean family names, the Cash boost chip checks the right boost, and repeated pop-ups show again. The family panel now also checks real fights against the fight rules and shows the time to the next family level on the Today tab."
    ],
    "2.51.0": [
      "New members get a short welcome in the family chat from one of the characters, each in their own style. Members who come back get a welcome back."
    ],
    "2.50.0": [
      "New in the family chat: a new day post from the bar (Cookie or Carlos) right after the daily reset (1 AM German winter time, 2 AM in summer) saying fresh drinks are ready, with how many hit 100 yesterday; family anniversaries at 1, 3, 6 and 12 months; and a last push when the family is 95% of the way to its next level."
    ],
    "2.49.0": [
      "Every character now has their own personality: Sean is a fiery Irishman, Velvet Kiss calls everyone darling, Vincenzo talks food and family, Dwayne shouts in capitals, José keeps it tranquilo, Isabel is dry, Mihn speaks in proverbs, Amaya texts from her phone, Akuma reads it all as data, Cookie runs the bar, Carlos made some calls, Katara is always watching and Mr. Woo counts the money. They have their own lines for the main shout-outs and sign off in their own voice. War alerts and the leadership chat sometimes get a word from Agatha, Little Joe, Katara, Dwayne or the Old Man."
    ],
    "2.48.0": [
      "Discord posts now come from the game's own characters, with their picture: family chat shout-outs from Sean, Velvet Kiss, Vincenzo, José and the rest of the bar, donations from Vincenzo, Mr. Woo, Carlos or Cookie, war alerts from Agatha, Little Joe, Katara or Dwayne, and the leadership chat from the Old Man. The leaderboard stays as it is."
    ],
    "2.47.0": [
      "The family chat has about 90 new lines for level-ups, 500 and 1,000 activity, level rushes, streaks, records, donations, the evening reminder, boosts and war sign-ups, and a few new bot names. A line now waits longer before it can come back, so posts repeat less."
    ],
    "2.46.0": [
      "Members who leave and come back within 14 days keep everything: their history, trend, streaks, activity tags and war attendance carry on from their first join instead of starting over (the game gives them a new join date). The trend shows when they came back.",
      "Their activity points from before they left are added back to today and yesterday, since the game restarts those counters on rejoining.",
      "The leadership chat says \"came back to the family\" instead of \"joined\" for them. Gone longer than 14 days counts as a fresh start. Kane's earlier days are visible again."
    ],
    "2.45.2": [
      "Families tab: Activity no longer says we're #1 when we're simply the only family with numbers (the game shows activity points only for our own members). It now compares the family XP each family gains per day, which fills in when you load again 6 or more hours after the first load. Until then it shows – and says from when."
    ],
    "2.45.1": [
      "Families tab: click a family's name to open its page in the game."
    ],
    "2.45.0": [
      "New 🏆 Families tab: the game's top 10 or top 25 families side by side, with each family's level and XP, all their players' levels added up (and the average level), and their activity yesterday and today. The boxes at the top show where we stand on each. Our family is always included, also when we're further down.",
      "It only loads when you click Load ranking (about 10 to 25 seconds). Load it again 6 or more hours later and it also shows how much XP each family gained per day, the fairest way to compare activity."
    ],
    "2.44.1": [
      "War planner: while our own attack is being prepared, the other families are no longer hidden, so the next target can be planned before our battle. Only families we attacked in the last 24 hours, or that the game blocks for good, stay hidden."
    ],
    "2.44.0": [
      "War planner: families we can't attack right now are hidden, following the game's new rules of 1 Dec. A family we attacked in the last 24 hours comes back by itself once the 24 hours are up (a cancelled war doesn't count). A family where nobody can defend anymore is hidden too. A short note under the list says who is hidden and why, and the post to the leadership chat lists them apart."
    ],
    "2.43.5": [
      "Gang war: after the game's update of 30 Nov, the small map in the bottom right corner (to switch regions) was hidden under the panel. It sits at the visible edge of the game again."
    ],
    "2.43.4": [
      "Gang war map: back to full size beside the panel. Scrolled all the way left or right, it now slides on to its very edge, so every district can be reached. Dragging moves it a bit faster than before."
    ],
    "2.43.3": [
      "Gang war map: while the panel sits beside the game, the whole map now fits the game, so the districts at its far left and right edges can be reached again. It's a bit smaller, with empty strips above and below."
    ],
    "2.43.2": [
      "While the panel sits beside the game, the game's \"Play on\" and \"Join the Discord\" buttons are hidden: they covered the right edge of the game, like the gang war map's down arrow. The Discord button at the top of the game stays, and closing the panel brings both back."
    ],
    "2.43.1": [
      "After the game's wider 16:9 update, the right part of the game (like the up and down arrows of the member list) couldn't be clicked while the panel sat beside the game. It can again."
    ],
    "2.43.0": [
      "War alerts in Discord now carry the gear check. A new war: win chance with everyone's real gear if everyone who may fight registers on both sides. The reminder 15 minutes before: with the fighters actually registered on both sides, how many of ours we'd lose and their most dangerous fighter. The level estimate stays beside it.",
      "The new war alert goes out about a minute later than before, while the fighters load. If the check can't be done, the alert goes out without it."
    ],
    "2.42.1": [
      "War planner: the 🔍 Gear button on a family in the scan works now. It said \"expected number, received string\"."
    ],
    "2.42.0": [
      "War planner: 🔍 Check with gear. For a scheduled war it loads everyone registered on both sides with their real stats and gear, and plays the war out 300 times the way the game fights it: weakest fighters first, the winner keeps their health, both sides throw items, coaches add starting health. It shows the win %, how many of ours we'd lose and their most dangerous fighter. Checked against our first war: it predicted the win and our 8 lost fighters.",
      "The same 🔍 Gear button on each family in the scan, counting everyone in both families."
    ],
    "2.41.0": [
      "Members can now get their own Family panel: missions, gang war, timers, today's gains, their own activity points and their damage. It has none of the leader parts and posts nothing. Install link and steps: https://github.com/albidzn/syndicate-tools#the-family-panel-for-members",
      "Nothing changes in this panel."
    ],
    "2.40.6": [
      "War win chances now say they come from our old-server wars. Once we've fought 10 wars on the new server, those take over."
    ],
    "2.40.5": [
      "More clean-up after the reset gave every player new numbers. The victory and defeat screen shows again after new wars. Recruit scans no longer mistake new players for ones seen on the old server, so new players get their recruit alert, and players you messaged or invited on the old server can be messaged again. Discord links and away days of people no longer in the family are put aside (still in the backup)."
    ],
    "2.40.4": [
      "War alerts and donation thank-yous work again. The reset gave wars and treasury donations new numbers that the script mixed up with ones it had already handled on the old server, so it stayed quiet. A war still coming up gets announced now, and donations of 500+ gold from the last 24 hours get their thank-you."
    ],
    "2.40.3": [
      "The fight rules check no longer raises a false alarm after duels. Duel replays leave out who has gang members hired, and with 3 or more they add a little damage, so some hits looked too strong. Your own gang is now counted, and the check starts fresh."
    ],
    "2.40.2": [
      "Timers: the bonus opponent shows when it's free again instead of always saying ready. The game had moved that time after the reset."
    ],
    "2.40.1": [
      "With the panel at the side of the game, the game no longer scrolls a little with the mouse wheel, and no longer jumps when a dialog opens (like choosing how many TNT to equip)."
    ],
    "2.40.0": [
      "The leaderboard's records start over for the new server: best day, streaks, family best day, wars, last week's #1, best honor rank and most honor now only count from the reset on 27 Nov. The old server's numbers are kept in the backup but no longer shown.",
      "The same happens by itself if the family is ever founded again."
    ],
    "2.39.0": [
      "Works again after the game's reset update: family data, honor ranks, war alerts, donations, invites, recruit and duel scans, duel win chances, your damage, learning from mail and the gang war. The game had moved most of its code into one big file, and the tools now find what they need wherever it is.",
      "While you're in no family (after the reset, until someone reaches level 15), the family checks no longer report the game as broken."
    ],
    "2.38.0": [
      "Duel win chances, your damage, learning from mail, the gang war and the mission item ratings work again. The game now works fights out on its own server, so the tools use a copy of its fight rules. Every real fight you see is checked against that copy, and if the game changes its rules, leadership gets the usual alert.",
      "Gang war: the game now only sends the next opponent in each district, so only that one gets a win chance.",
      "Mission picker: gold missions can't be shown anymore. The game now makes the missions on its server and doesn't say which ones give gold (its own mission card doesn't either)."
    ],
    "2.37.1": [
      "Browser tab: only ✅ Done, the ⏱ mission timer and the war countdown now. 🎯 Start and the ⚡ energy wait are gone."
    ],
    "2.37.0": [
      "The browser tab now shows what's next, not only wars: ✅ Done when your mission is finished, 🎯 Start when no mission is running and you have the energy for the best one, ⏱ 4:32 for the time left on your mission, ⚡ 25m until you have the energy for the best mission. Otherwise, or when the war comes first, ⚔ / 🛡 with the time to the battle like before."
    ],
    "2.36.0": [
      "Personal panel: new 📈 Today tab with the XP, cash and gold you gained today, split by where it came from (missions, survival, wanted, police, duels, gang war and more), plus what you spent and yesterday's total. It counts while the game is open, and starts again at 00:00 UTC."
    ],
    "2.35.1": [
      "Recruits tab opens again (2.35.0 broke it)."
    ],
    "2.35.0": [
      "Safety first: the game has warned that any automation is banned. Everything that acted in the game by itself is gone: Auto-join wars, Auto-attack (Attack when free / Attack next), Auto-renew boosts and Invite all. If any of them was switched on, it's off now.",
      "Still there, one click each: Attack now in the war planner, Buy for an ended boost, and the Invite button next to each recruit. Sign up for wars with the game's own Register button."
    ],
    "2.34.2": [
      "Mission picker: gold missions show up now. The game doesn't send the gold with the missions, so the picker works it out the way the game does, and only shows it when that matches the game's missions."
    ],
    "2.34.1": [
      "Duel win chances, your damage, learning from mail and the gang war work again. A game update moved the game's fight code to another file, and the tools now find it wherever it is."
    ],
    "2.34.0": [
      "Mission picker: missions that also give gold (now and then one does, 5 to 75 gold) are highlighted in gold, with how much they give, and named above the list."
    ],
    "2.33.2": [
      "War attendance: in a defence, members who didn't register no longer count as having fought. The game still puts them in at half health, so the attendance message lists them under \"Didn't register\". Recent defences are recounted, so war counts in the member list, the advice and the rankings catch up."
    ],
    "2.33.1": [
      "War debrief: fighters' levels show correctly again (the average level for our side, and the level of their best fighter)."
    ],
    "2.33.0": [
      "Mission picker: when a mission gives an item, it's checked against your stats and says whether it's worth it (how much stronger it makes you, or that what you have is better), with the stats it adds or loses."
    ],
    "2.32.1": [
      "Leaderboard: honor moved out of the honor rank column into a new Most honor record (the most any member has reached, plus today's leader if that's someone else)."
    ],
    "2.32.0": [
      "Leaderboard: the honor rank column also shows each member's honor (like #37 · 334k), refreshed every 30 minutes."
    ],
    "2.31.0": [
      "Mission picker: new Stats mode, ranking missions by how much they add to your stats per energy (cash plus XP, weighted for your level)."
    ],
    "2.30.0": [
      "Activity tab → No Discord: an ✉ Ask button for each member who isn't linked, sending a message through the game's mail (once a week per member)."
    ],
    "2.29.1": [
      "Recruiting message: Send test, to try it on any player first."
    ],
    "2.29.0": [
      "Recruits tab: a Message button sends your recruiting message (Discord invite and the 100 activity rule) to a player through the game's mail. Edit the text with Edit message."
    ],
    "2.28.2": [
      "Voice reminders for gang war, survival, wanted and the shops now only speak for the city you're in."
    ],
    "2.28.1": [
      "The shops now use the game's names: Black market and Corner shop."
    ],
    "2.28.0": [
      "More voice reminders: new goods in the shops, and your food, mission vehicle, crew members or family boosts running out."
    ],
    "2.27.0": [
      "Voice reminders, with their own switch in Extras: gang war, survival, wanted and free duel ready, energy full, and auto-join failed."
    ],
    "2.26.0": [
      "ElevenLabs now speaks every announcement. It leaves out enemy names and exact times so each line is only paid for once, and the Windows voice stays silent while a key is saved."
    ],
    "2.25.1": [
      "ElevenLabs: the voice list now loads whenever it's missing, and Extras says why if the key can't list voices."
    ],
    "2.25.0": [
      "Extras: an optional ElevenLabs voice for the greeting, your mission and levels. Battle calls stay on the PC's voice, each line is paid for only once, and there's a monthly limit."
    ],
    "2.24.0": [
      "Ranks tab: Weakest members, for when the family needs a seat. Ranked by activity over 30 days, Discord link and missed wars, with the seat count. Recruits points to it too."
    ],
    "2.23.0": [
      "Extras: Auto-join wars signs you up for attacks and defences you may fight in, as soon as the panel sees them. Each player switches it on for themselves, and the game has to be open at some point in the 10 hours before the battle."
    ],
    "2.22.0": [
      "Extras: effect sounds have their own volume slider, the voice uses names it can say (and Call me sets your own), and Windows pop-ups for your mission and the gang war, each with its own switch."
    ],
    "2.21.0": [
      "New Extras menu beside Discord settings, with a switch and a test button for everything fun, per PC.",
      "JARVIS voice (off until you switch it on), startup and effect sounds, Red Alert before battles, victory and defeat screens, level-up fireworks, a news ticker and a threat radar in the War planner.",
      "Most Wanted: a poster of last week's most active member in the family chat every Monday. There's also a secret code."
    ],
    "2.20.0": [
      "New startup animation with the family logo and a personal welcome when the panel opens. Click to skip it; Discord settings can switch it off or play it again."
    ],
    "2.19.3": [
      "Honor rank posts are now only for big moments: a new family #1, someone passing 3 or more members at once, or a first time in the game's top 100, 50, 25, 10 or 3. Besides a new #1, at most 3 a day.",
      "Discord settings has a button to switch them off."
    ],
    "2.19.2": [
      "Wide game dialogs, like Travel, now fit beside the docked panel instead of sliding under it."
    ],
    "2.19.1": [
      "The game's hover boxes now show on top of the panel instead of being cut off by it."
    ],
    "2.19.0": [
      "Game update alarm: after a game update the tools are checked, and this chat hears about any that stopped working, and when they work again.",
      "Family chat: a post when a member passes another on the honor rank, with a bigger one for a new family #1."
    ],
    "2.18.0": [
      "Family chat posts: far more wording for level-ups, activity, streaks, donations and reminders, some of it silly. Recent lines don't repeat.",
      "Family chat posts now also change their bot name and sometimes show as a coloured card or with big text. Leadership and war room posts stay as they were.",
      "The family level post says when the next level is due."
    ],
    "2.17.1": [
      "Your damage: shows your weapon's bonus against each class, like a rifle's +15% against Rogues."
    ],
    "2.17.0": [
      "Duels: new Your damage table. Your normal and crit hits against each class with your current gear, plus your crit chance and average per attack."
    ],
    "2.16.6": [
      "Daily report: sending it again now repeats the same numbers, and no longer takes levels away from the next report."
    ],
    "2.16.5": [
      "Timers: the city you're in now stands out, with a coloured column."
    ],
    "2.16.4": [
      "Activity tab: new No Discord filter shows how many and which members aren't linked, sorted like the rest of the list."
    ],
    "2.16.3": [
      "Duels: counts your attacks per player and hides anyone you've attacked 3 times today (4 with a Spy). Counting starts with this version."
    ],
    "2.16.2": [
      "Timers: the bonus opponent no longer shows ready when there's none left to fight. It shows which district has one open, or a reward waiting."
    ],
    "2.16.1": [
      "The mission timer is now a draining strip under the Personal and Family buttons, so it shows on every tab. Click it to open the Godfather bar."
    ],
    "2.16.0": [
      "Missions: shows when your running mission is ready, your energy, and for the best mission of your filter how much is missing and when you'll have enough. Missions you can't afford yet show in yellow."
    ],
    "2.15.1": [
      "Duels: per-player honor. From 121 real fights: a win pays about 5.8% of their honor × (their honor ÷ yours), and the loser loses 80% of what the winner gets. The column shows win and loss, and Best honor weighs both by your win chance."
    ],
    "2.15.0": [
      "Activity tab and leaderboard: about how long until the next family level. It measures the family's real XP gain, and uses the average AP as a rough estimate until it has 6 hours of that."
    ],
    "2.14.2": [
      "Duels: the honor column now says plainly what it is: what a typical win pays (~). The honor gap didn't predict real wins. Press Learn from mail once more: it reads more fights and keeps more about each."
    ],
    "2.14.1": [
      "Duels: Learn from mail now finds your past fights. The honor column uses a curve fitted to real fights, so big gaps show big wins, and shows ? until it has enough fights instead of a guess."
    ],
    "2.14.0": [
      "War planner: queue the next attack while one is planned. Any family can be queued, also the one we're attacking now. It's declared as soon as our battle and theirs are both over, and if someone else attacks them meanwhile it waits for that battle too."
    ],
    "2.13.1": [
      "Duels: Learn from mail works now. It was looking in the wrong game file."
    ],
    "2.13.0": [
      "Duels: Where to put stat points. Tries each of your stats a bit higher in simulated fights against players of your class, and compares your base stats with theirs."
    ],
    "2.12.0": [
      "Duels: Learn from mail reads your past duels, so the honor column uses real numbers: what a win pays, what a lost attack costs, and how the attacks on you went."
    ],
    "2.11.0": [
      "Personal tab: new Timers section with your gang members, mission booster and food running out, and shop, wanted, gang war and survival timers per city.",
      "Personal tab: new Gang war section rates the next opponent in each unlocked district with simulated fights, best chance first.",
      "Duels: honor column and a Best honor sort. It starts as a rough guess and learns from your won duels.",
      "The game's class icons now show in front of member names, and in the duel and gang war lists."
    ],
    "2.10.0": [
      "Personal tab: new Duels section. Scan the players around your rank and see your win chance against each, from simulated fights with the game's own formula. It only reads; fights start only when you press the game's own button."
    ],
    "2.9.0": [
      "Panel: new Personal and Family tabs at the top. Personal has the mission picker, so it no longer floats over the game. It opens by itself on the Godfather bar, and Family opens on the Family tab.",
      "The Today / Yesterday / Levels buttons moved next to the member search. The Mission Reader bookmark's own panel stays hidden while this panel is open."
    ],
    "2.8.4": [
      "Docked panel: the Mission Reader keeps its normal size and sits next to the panel instead of stretching across the screen."
    ],
    "2.8.3": [
      "Boost box: shows the cost for both boosts next to the single price, and how long the treasury keeps both boosts running at today's price. Hover for the details."
    ],
    "2.8.2": [
      "The docked panel now stays visible on every game page. When the window is too small to dock, or you dragged the panel away, it floats on the Family tab only."
    ],
    "2.8.1": [
      "Panel docking: a click on the top bar no longer counts as a drag, so the panel stays docked. A panel left at the right edge by an older version docks by itself."
    ],
    "2.8.0": [
      "The panel docks beside the game: it fills the right edge at full height and the game moves over, so nothing is covered. If the window is too small for that, it floats on top. Drag to float, drop on the right edge or double-click to dock again.",
      "Activity tab: long names no longer push rows onto two lines; tags have their own column.",
      "Activity tab: quick filters (Under 100, Not registered, Online, Away) and a 14-day trend when you click a member's row.",
      "Activity tab: boost box with time left, treasury, renewal cost, auto-renew and a Buy button once a boost has ended.",
      "Minimized bar: at-100 count, next battle with sign-ups, time to reset, and a warning when a boost is ending."
    ],
    "2.7.0": [
      "Game sound is now a slider, and its low end is much quieter (it follows how loud things sound, so 10% is really quiet).",
      "Activity tab: \"📣 Remind unregistered\" button pings, in the family chat, the members who can fight in a planned war but haven't registered. By button only, nothing automatic.",
      "Activity tab: member search box, and 🏖️ away marking (hover a row, click 🏖️, enter days). Away members get no idle alerts, evening or sign-up pings until they're back.",
      "The browser tab shows the next battle's countdown (⚔ attack, 🛡 defence) on every game page.",
      "The Family tab always opens on Activity.",
      "Overnight safety: if the family numbers stop refreshing for 15 minutes while nobody is using the game, the tab reloads itself. After an hour or more offline, the leadership chat gets a note with what's being caught up."
    ],
    "2.6.0": [
      "Panel: new 🔊 button at the top to turn the game's sound down (Off, 10–100%). Saved per PC, works on every game page, and unlike volume extensions it doesn't keep the screens awake."
    ],
    "2.5.0": [
      "Leaderboard: new \"Honor rank\" column with every member's place in the game's player ranking, best first.",
      "Leaderboard records: best honor rank ever reached (top 3), counted from now on."
    ],
    "2.4.1": [
      "Hover tips in the panel work again (war sign-ups, activity tags, war icons and the rest). The panel now shows its own tips, because its frequent refresh kept cancelling the browser's."
    ],
    "2.4.0": [
      "Activity tab: crosshair and shield next to each name show who is registered for our planned attack and defence, in the member's class colour (grey = not registered).",
      "Activity tab: new \"war sign-ups\" box with how many members are registered for the attack and the defence. Hover it for details."
    ],
    "2.3.1": [
      "Activity tags also use the game's own today/yesterday numbers, so they work before a week of history is saved. \"new\" only shows for members who joined in the last 2 days, and days at 50–99 points count half."
    ],
    "2.3.0": [
      "Activity tab: tags next to each name. The Discord icon shows who is linked (faded = not linked). The activity tag shows the last 7 days: 🔥 streak, active, mixed, inactive, 💤 idle or new. Hover a tag for details."
    ],
    "2.2.1": [
      "War planner: no new attack can be armed while we already have one planned or armed. Cancel the armed one first to pick another family."
    ],
    "2.2.0": [
      "War planner: \"⏰ Attack when free\" on a family under attack declares war on them automatically the moment the game allows it (the game has to stay open on that PC). Armed attacks show on every tab and can be cancelled.",
      "War planner: \"⚔️ Attack now\" on families that are ready."
    ],
    "2.1.0": [
      "War attendance follows the game's 12-hour rule: a member only counts wars declared at least 12 hours after they joined. Past wars are recounted.",
      "Activity tab: click a member's name to open their profile, without a page reload.",
      "New versions are announced here, like this one."
    ]
  };
  // The member edition (syndicate-family-panel.user.js) is this same script with EDITION set to "member" by tools/build-member.js:
  // only the personal tabs (missions, gang war, timers, today) and a read-only Activity list, with nothing posted to Discord,
  // no scans of other players and nothing done in the game. It saves under its own key, so it never sees a leader's webhooks.
  var EDITION = "leader", MEMBER = EDITION === "member";
  var KEY = MEMBER ? "syn-member" : "syn-activity";
  var ID = "syn-activity-panel";
  var PAGE = "/game/family";
  var FULL = 100; // 100 activity points in a day earn the full family bonus (members can go past it)
  var GRACE = 5 * 60 * 1000; // numbers fetched in the first minutes after the reset may not have rolled over yet
  var RETRY = 5 * 60 * 1000;
  var WEBHOOK = /^https:\/\/(?:(?:ptb|canary)\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[\w-]+$/;

  // Settings and the last report live in this browser only:
  // { webhook, sentDay, sentAt, base: {id: {name, level, gold}}, prev, min, lock }
  // Several game accounts in one browser each keep their own data: the account logged in (getMe id) gets its own store,
  // KEY + "@" + id. In the member edition everything is per account except the panel's look (SHARED); in the leader edition
  // only your own fights and timers are (PERSONAL), the family, Discord and report data stay with the browser.
  // The first account seen after the update takes over what was saved before (s.acctSplit marks that done).
  // Until the game says who is logged in, per-account fields read as empty and aren't written.
  var ACCT = null, ACCT_NAME = "";
  var SHARED = { volume: 1, min: 1, pos: 1, fx: 1, fxVol: 1, acctSplit: 1, xmasSnow: 1, xmasCard: 1, policeOpen: 1, policeHide: 1 };
  var PERSONAL = { police: 1, cityTimers: 1, fightCheck: 1, duelScan: 1, gangScan: 1, duelLog: 1, duelKeys: 1, duelSeenIds: 1, duelDefended: 1, duelAttacks: 1, duelAdvice: 1, policeShare: 1 };
  function perAcct(k) { return MEMBER ? !SHARED[k] : !!PERSONAL[k]; }
  function readKey(k) { try { var v = JSON.parse(localStorage.getItem(k) || "{}"); return v && typeof v === "object" ? v : {}; } catch (e) { return {}; } }
  function writeKey(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  // Other stores that belong to one account: [old key, key for this account].
  function acctKeys(id) { return [["syn-today", "syn-today@" + id], ["syn-mission", "syn-mission@" + id]].concat(MEMBER ? [[KEY + "-old", KEY + "-old@" + id]] : []); }
  function acctCheck() {
    if (!client) { return; }
    var q = client.getQueryCache().find({ queryKey: ["getMe"] }), d = q && q.state.data, u = d && (d.id != null ? d : d.user);
    if (!u || u.id == null) { return; }
    var id = String(u.id);
    ACCT_NAME = u.name || u.login || ACCT_NAME;
    if (ACCT === id) { return; }
    // Another account logged in without a page load: start clean, so nothing from the last one stays in memory.
    if (ACCT) { ACCT = null; location.reload(); return; }
    ACCT = id;
    var base = readKey(KEY);
    if (base.acctSplit) { return; }
    var mine = {}, moved = false;
    Object.keys(base).forEach(function (k) { if (perAcct(k)) { mine[k] = base[k]; delete base[k]; moved = true; } });
    if (moved && !localStorage.getItem(KEY + "@" + id)) { writeKey(KEY + "@" + id, mine); }
    acctKeys(id).forEach(function (p) {
      try {
        var v = localStorage.getItem(p[0]);
        if (v == null) { return; }
        var o = null; try { o = JSON.parse(v); } catch (e) {}
        // Today knows whose it was: it goes to that account.
        var to = p[0] === "syn-today" && o && o.id != null ? "syn-today@" + o.id : p[1];
        if (localStorage.getItem(to) == null) { localStorage.setItem(to, v); }
        localStorage.removeItem(p[0]);
      } catch (e) {}
    });
    base.acctSplit = true;
    writeKey(KEY, base);
  }
  function acctKey(k) { acctCheck(); return ACCT ? k + "@" + ACCT : null; }
  function load() {
    acctCheck();
    var s = readKey(KEY);
    Object.keys(s).forEach(function (k) { if (perAcct(k)) { delete s[k]; } });
    if (ACCT) { var a = readKey(KEY + "@" + ACCT); Object.keys(a).forEach(function (k) { if (perAcct(k)) { s[k] = a[k]; } }); }
    return s;
  }
  function save(s) {
    acctCheck();
    var base = readKey(KEY), mine = {};
    Object.keys(base).forEach(function (k) { if (!perAcct(k) || ACCT) { delete base[k]; } }); // before the account is known, old per-account data stays
    Object.keys(s).forEach(function (k) { if (perAcct(k)) { mine[k] = s[k]; } else { base[k] = s[k]; } });
    if (ACCT) { base.acctSplit = true; }
    writeKey(KEY, base);
    if (ACCT) { writeKey(KEY + "@" + ACCT, mine); }
  }
  // 2.35.0: the game bans automation, so the features that acted in the game by themselves were removed, and their saved switches with them.
  if (!MEMBER) (function () {
    var s = load(), gone = false;
    ["autoBoost", "autoTry", "autoAttack", "joined", "joinTry"].forEach(function (k) { if (k in s) { delete s[k]; gone = true; } });
    if (s.fx && "autojoin" in s.fx) { delete s.fx.autojoin; gone = true; }
    if (gone) { save(s); }
  })();

  // Game volume, per PC (s.volume, 0–100). The game plays every sound through Web Audio and connects each one to the
  // context's speakers, so those connections are sent through one gain node per context instead. Works on every game page.
  // The slider is squared into the gain because hearing is logarithmic: 50% on the slider is a quarter of the sound, 10% is 1%.
  var volume = volumeOf(load()), volGains = [];
  function volumeOf(s) { return typeof s.volume === "number" && s.volume >= 0 && s.volume <= 100 ? s.volume : 100; }
  function volGain(v) { return (v / 100) * (v / 100); }
  function setVolume(v) {
    volume = v;
    volGains.forEach(function (g) { g.gain.value = volGain(v); });
  }
  (function () {
    if (!window.AudioNode || !window.AudioDestinationNode) { return; }
    var connect = AudioNode.prototype.connect;
    AudioNode.prototype.connect = function (dest) {
      if (dest instanceof AudioDestinationNode && !dest.context.__synOwn) { // the panel's own sounds have their own slider
        var ctx = dest.context, g = ctx.__synVolume;
        if (!g) {
          g = ctx.__synVolume = ctx.createGain();
          g.gain.value = volGain(volume);
          connect.call(g, dest);
          volGains.push(g);
        }
        if (this !== g) { arguments[0] = g; }
      }
      return connect.apply(this, arguments);
    };
    // Other game tabs pick up a change made in the panel.
    window.addEventListener("storage", function (e) { if (e.key === KEY) { setVolume(volumeOf(load())); } });
  })();

  // The game resets activity at 00:00 UTC, so "yesterday" is the UTC day before today.
  function dayStart(t) { var d = new Date(t); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); }
  function dayKey(t) { return new Date(t).toISOString().slice(0, 10); }
  function dayLabel(t) { return new Date(t).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" }); }
  function clock(t) { return new Date(t).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

  // Family data comes from the game's own data cache (queries ["family", id]), found through React's internals.
  var client = null, diag = "";
  function fiberOf(el) {
    var ks = Object.keys(el);
    for (var i = 0; i < ks.length; i++) { if (ks[i].indexOf("__reactFiber$") === 0) { return el[ks[i]]; } }
    return null;
  }
  function findClient() {
    var els = [document.body].concat(Array.prototype.slice.call(document.querySelectorAll("body *")));
    var start = null;
    for (var i = 0; i < els.length && !start; i++) { if (els[i].id !== ID) { start = fiberOf(els[i]); } }
    if (!start) { return; }
    while (start.return) { start = start.return; }
    var stack = [start], n = 0;
    while (stack.length && n < 300000) {
      var f = stack.pop(); n++;
      var p = f.memoizedProps;
      if (p && p.client && typeof p.client.getQueryCache === "function") { client = p.client; return; }
      if (f.sibling) { stack.push(f.sibling); }
      if (f.child) { stack.push(f.child); }
    }
  }
  // Links inside the panel open through the game's own router (it registers itself as __TSR_ROUTER__), like the game's
  // links do, so the page doesn't reload and bookmarklets such as the Mission Reader keep running. Plain navigation if it's missing.
  // A query string goes to the router as a search object, numbers as numbers (the game's family page wants familyId as one).
  function gameNavigate(href) {
    var r = window.__TSR_ROUTER__;
    if (r && typeof r.navigate === "function") {
      try {
        var q = href.indexOf("?"), opts = { to: q < 0 ? href : href.slice(0, q) };
        if (q >= 0) {
          opts.search = {};
          new URLSearchParams(href.slice(q + 1)).forEach(function (v, k) { opts.search[k] = /^\d+$/.test(v) ? +v : v; });
        }
        var p = r.navigate(opts); if (p && p.catch) { p.catch(function () { location.href = href; }); } return; } catch (e) {}
    }
    location.href = href;
  }
  function readFamily() {
    if (!client) { findClient(); }
    if (!client) { diag = "The game's data can't be reached."; return null; }
    var best = null, seen = [];
    client.getQueryCache().findAll({ queryKey: ["family"] }).forEach(function (q) {
      var d = q.state.data, fam = d && (Array.isArray(d.members) ? d : d.family);
      seen.push(JSON.stringify(q.queryKey) + " → " + (d && typeof d === "object" ? Object.keys(d).slice(0, 8).join(",") : String(d)));
      if (!fam || !Array.isArray(fam.members)) { return; }
      // Other families (loaded by the war planner or by browsing the ranking) aren't ours.
      var key = q.queryKey[1];
      if (key && typeof key === "object" && key.familyId != null && !fam.private) { return; }
      if (!fam.members.some(function (m) { return m && ("yesterday" in m || "today" in m); })) { return; }
      if (!best || q.state.dataUpdatedAt > best.at) { best = { fam: fam, at: q.state.dataUpdatedAt, query: q }; }
    });
    // Shown under "Waiting…" so a screenshot tells what the game's data looks like.
    diag = best ? "" : seen.length ? "No member activity in: " + seen.join(" | ") : "No family data in the game's cache yet.";
    return best;
  }
  function members(fam) {
    var st = staysNow(), td = dayKey(Date.now()), yd = dayKey(Date.now() - DAY);
    return fam.members.map(function (m) {
      var o = {
        id: String(m.userId != null ? m.userId : m.name), name: String(m.name || "?"), level: +m.level || 0,
        yesterday: +m.yesterday || 0, today: +m.today || 0, gold: +m.donatedGold || 0, online: !!m.online, rank: m.rank || "",
        joinedAt: m.joinedAt ? +new Date(m.joinedAt) || 0 : 0, spec: m.spec || "", pos: +m.position || 0 // pos = place in the game's player ranking (honor), 1 = best
      };
      // A member who left and came back within REJOIN_DAYS: the game restarts their join date and activity counters, so their
      // first join counts (their history stays visible) and the points from before they left are added back (see trackStays).
      o.gameJoinedAt = o.joinedAt; o.gameToday = o.today; o.gameYesterday = o.yesterday;
      var r = st[o.id];
      if (r && r.back && r.back === o.joinedAt) {
        o.backAt = r.back; o.goneAt = r.gone || r.back;
        if (r.first < o.joinedAt) { o.joinedAt = r.first; }
        var b = r.reset && r.before;
        if (b && b.day === td) { o.today += b.today; o.yesterday += b.yesterday; }
        else if (b && b.day === yd) { o.yesterday += b.today; }
      }
      return o;
    });
  }
  // Each member's stay in the family, kept for good (a few bytes each), also after they leave:
  // s.stays = {id: {first: first join, seen: last seen in the family, ap: {day, today, yesterday} as last seen,
  //   back: the game's join time when they came back, gone: when they were last seen before that, before: ap from before leaving,
  //   reset: true when the game had restarted their activity counters}}.
  var REJOIN_DAYS = 14, staysCache = null;
  function staysNow() { if (!staysCache) { staysCache = load().stays || {}; } return staysCache; }
  function trackStays(fam, at) {
    var s = load(), st = s.stays || {}, changed = !s.stays, td = dayKey(at);
    (fam.members || []).forEach(function (raw) {
      var id = String(raw.userId != null ? raw.userId : raw.name), j = raw.joinedAt ? +new Date(raw.joinedAt) || 0 : 0;
      var ap = { day: td, today: +raw.today || 0, yesterday: +raw.yesterday || 0 }, r = st[id];
      if (!r) { r = st[id] = firstStay(s, id, j, at); changed = true; }
      else if (j && j > r.first + 60000 && j !== r.back && j > r.seen - 60000) {
        // The game's join time moved past when we last saw them: they left and came back.
        if (j - r.seen <= REJOIN_DAYS * DAY) {
          var b = r.ap || null;
          r.back = j; r.gone = r.seen; r.before = b;
          r.reset = !!b && (b.day === td ? ap.today < b.today || ap.yesterday < b.yesterday : b.day === dayKey(at - DAY) ? ap.yesterday < b.today : false);
        } else { r = st[id] = { first: j, seen: at }; } // gone too long: a fresh start
        changed = true;
      }
      if (at - r.seen > 5 * 60000 || !r.ap || r.ap.day !== td || r.ap.today !== ap.today) { r.seen = Math.max(r.seen, at); r.ap = ap; changed = true; }
    });
    if (changed) { s.stays = st; save(s); staysCache = st; }
  }
  // A member seen for the first time by this tracking: when the saved history already has them on days shortly before the game's
  // join time, they came back after a short absence, and the stay counts from the first day of that earlier run.
  // Days without saved history are skipped; a saved day without them ends the run. The day right before the join day counts
  // only with points, since someone who joined just after the reset is saved under it too (with 0).
  function firstStay(s, id, j, at) {
    var r = { first: j || at, seen: at }, hist = s.hist || {}, found = 0;
    if (!j) { return r; }
    for (var day = dayStart(j) - DAY; j - day <= 70 * DAY; day -= DAY) {
      var h = hist[dayKey(day)], e = h && h[id];
      if (!h) { if (!found && j - day > REJOIN_DAYS * DAY) { break; } continue; }
      if (e && (+e.ap > 0 || day < dayStart(j) - DAY)) { found = day; continue; }
      if (found || j - day > REJOIN_DAYS * DAY) { break; }
    }
    if (found) { r.first = found; r.back = j; r.gone = j; }
    return r;
  }
  function snapshot(list) {
    var o = {};
    list.forEach(function (m) { o[m.id] = { name: m.name, level: m.level, gold: m.gold }; });
    return o;
  }

  // The Discord message: everyone sorted by yesterday's points, with levels and gold since the previous report.
  function md(s) { return String(s).replace(/([\\*_~`|>#])/g, "\\$1"); }
  function mark(ap) { return ap >= FULL ? "✅" : ap >= FULL / 2 ? "🟡" : ap > 0 ? "⚠️" : "💤"; }
  // streaks: {id: days in a row at 0 points, up to and including the reported day}
  function buildReport(famName, list, base, dayEnd, streaks) {
    var sorted = list.slice().sort(function (a, b) { return b.yesterday - a.yesterday || b.level - a.level; });
    var full = 0, total = 0, levels = 0;
    var lines = sorted.map(function (m, i) {
      var was = base && base[m.id], idle = streaks && streaks[m.id] || 0;
      var up = was ? m.level - was.level : 0, gold = was ? m.gold - was.gold : 0;
      if (m.yesterday >= FULL) { full++; }
      total += m.yesterday; levels += Math.max(0, up);
      return "`" + (i < 9 ? " " : "") + (i + 1) + ".` " + mark(m.yesterday) + " **" + md(m.name) + "** — " + m.yesterday + " AP · Lv " + m.level
        + (up > 0 ? " (+" + up + ")" : "") + (gold > 0 ? " · 🪙 +" + gold : "") + (idle >= 2 ? " · **" + idle + " days in a row**" : "");
    });
    if (base) {
      var joined = list.filter(function (m) { return !base[m.id]; }).map(function (m) { return md(m.name); });
      var left = Object.keys(base).filter(function (id) { return !list.some(function (m) { return m.id === id; }); }).map(function (id) { return md(base[id].name); });
      if (joined.length || left.length) { lines.push(""); }
      if (joined.length) { lines.push("➕ Joined: " + joined.join(", ")); }
      if (left.length) { lines.push("➖ Left: " + left.join(", ")); }
    }
    var avg = list.length ? Math.round(total / list.length) : 0;
    var foot = full + "/" + list.length + " reached 100 · total " + total.toLocaleString("en-US") + " AP · avg " + avg
      + (base ? " · +" + levels + " level" + (levels === 1 ? "" : "s") + " since last report" : " · level gains start with the next report");
    return {
      username: "Syndicate Activity",
      allowed_mentions: { parse: [] },
      embeds: [{
        title: "📊 " + (famName || "Family") + " · activity for " + dayLabel(dayEnd),
        description: lines.join("\n"),
        color: 0xee5d58,
        footer: { text: foot + "\n✅ 100+ (full bonus)  🟡 50–99  ⚠️ 1–49  💤 0" },
        timestamp: new Date().toISOString()
      }]
    };
  }
  // Every family chat post picks its wording from here, so no two look alike. {x} is filled in by the caller. A line starting with
  // "# ", "## ", "### ", "> " or "-# " shows big, as a quote or small in Discord. See say() for how they're picked.
  var LINES = {
    // Who posts: the game's own characters (FACES has their pictures). Family chat, donations, war alerts, leadership chat.
    asFamily: ["Sean", "Velvet Kiss", "Vincenzo", "Dwayne", "José", "Isabel", "Mihn", "Amaya", "Akuma", "Cookie", "Carlos", "Katara"],
    asMoney: ["Vincenzo", "Mr. Woo", "Carlos", "Cookie"],
    asWar: ["Agatha", "Little Joe", "Katara", "Dwayne"],
    asLead: ["Old Man"],
    asBar: ["Cookie", "Carlos"],

    resetDay: [
      "🍸 **New day, fresh drinks!** The reset just happened and the bar is restocked. Come get your free drinks before you start the grind.",
      "🌅 **The reset is done.** New day, new 100 to hit, and the drinks are cold again. 🥃",
      "🔔 Ding ding! **New day at the bar.** Your daily drinks are ready. Don't leave them sitting there.",
      "🥃 **Doors are open, shelves are full.** New day, new drinks. First round is waiting for you.",
      "## 🍸 New day\nThe bar's restocked and the counter's clean. Grab your drinks and let's get that 100.",
      "☀️ **Rise and grind.** The reset just hit, fresh drinks are behind the bar. 🍹"
    ],
    anniv: [
      "🎂 {who} has been with the family for **{time}** today! Thanks for sticking around. 🥂",
      "📅 **{time}** in the family for {who}! Loyalty like that doesn't go unnoticed. 🎩",
      "🍰 Happy family anniversary, {who}! **{time}** with us, and counting.",
      "🥂 Raise a glass: {who} joined **{time}** ago today. Here's to many more.",
      "### 🎂 {time} with the family\n{who}, you're part of the furniture now. The good furniture. 🛋️",
      "🤝 **{time}** together, {who}. The family remembers who stays. 🫡"
    ],
    welcome: [
      "👋 Welcome to the family, {who}! Glad to have you. Make yourself at home. 🎩",
      "🎉 Everybody say hi to {who}, our newest member! Welcome aboard. 🥂",
      "🚪 The door just opened and in walked {who}. Welcome to The Syndicate! 🎩",
      "🤝 {who}, welcome to the family. Play hard, have fun, and enjoy the ride. 🔥",
      "### 👋 New face in the family\nWelcome, {who}! Pull up a chair. We're happy you're here.",
      "🍝 There's always room at the table. Welcome to the family, {who}! 🥂"
    ],
    welcomeBack: [
      "↩️ Look who's back! Welcome home, {who}. 🎩",
      "🏠 {who} is back in the family. Missed you! 🥂",
      "↩️ Welcome back, {who}. Your seat was still warm. 😉"
    ],
    anniv12: [
      "# 🎂 ONE YEAR\n{who} has been in the family for **a whole year** today. That's loyalty. 👑",
      "## 🏛️ 1 year in the family\n{who} has been with us for **12 months**. Everyone, raise a glass! 🥂🥂",
      "🎆 **One year** of {who} in the family. Through every war, every reset, every grind. Thank you. 👑"
    ],
    famAlmost: [
      "🏁 **So close!** {fam} needs just **{left} XP** for **family level {lv}**. One more push, everyone! 💪",
      "📈 **95% there.** Family level {lv} is **{left} XP** away. Let's finish it! 🔥",
      "⏳ {fam} is knocking on the door of **family level {lv}**: only **{left} XP** to go. Who's grinding tonight?",
      "### 🏰 Almost level {lv}\nJust **{left} XP** left. Every 100 helps. Let's go, family! 💪",
      "🍾 Somebody put the champagne on ice: **family level {lv}** is only **{left} XP** away. 🥂"
    ],

    levelLow: [
      "🎉 {who} just reached **level {lv}**! The rookie has teeth! 🦷",
      "🐣 **Level {lv}** for {who}! Yesterday carrying bags, tomorrow carrying the family.",
      "🎈 {who} hit **level {lv}**. Someone give this rising star a tiny fedora! 🎩",
      "### 📈 {who} → level {lv}\nThe street is starting to learn the name.",
      "🍝 {who} is now **level {lv}**! That earns a seat at the kids' table. Progress!",
      "🧢 Level **{lv}**, {who}! Keep this up and they'll let you hold the good cannoli.",
      "> *\"Who's that?\"*\n> *\"{who}. Level {lv}. Remember the name.\"*",
      "🚲 {who} reached **level {lv}**. Next stop: a car that actually starts. 🚗",
      "📣 Ding! {who} is **level {lv}**. Only {next} is next, no pressure!",
      "🍕 **Level {lv}** unlocked by {who}! Pizza's on the new kid. That's how it works.",
      "🥖 {who} reached **level {lv}**. Fresh out of the oven.",
      "🔑 **Level {lv}**, {who}! The family just handed you a key. Don't lose it.",
      "🧥 {who} is **level {lv}** now. The coat's still a bit big. You'll grow into it.",
      "🛵 {who} hit **level {lv}**. Scooter unlocked. Level {next} gets you a helmet.",
      "📚 Lesson {lv} done for {who}. Class is going well. 🎓",
      "🌱 {who} → **level {lv}**. Small plant, strong roots."
    ],
    levelMid: [
      "🎉 {who} just reached **level {lv}**! Respect! 🎩",
      "🥂 **Level {lv}**! {who} is officially a problem for the other families.",
      "## 🔔 DING! Level {lv}\n{who} keeps climbing and the neighbors are getting nervous.",
      "🥃 Pour one for {who}: **level {lv}** and still hungry. Level {next}, you're next.",
      "💼 {who} hit **level {lv}**. The promotion comes with a nicer suit and worse enemies.",
      "🗞️ **THE DAILY RACKET:** Local legend {who} reaches level {lv}. Police baffled.",
      "🎯 {who} is **level {lv}**! Word is even the pigeons report to them now. 🐦",
      "🚬 *leans back in chair* … Level {lv}, {who}. Not bad. Not bad at all.",
      "📈 Stonks: {who} at **level {lv}**. Do not bet against this one.",
      "> Word on the street: {who} just hit **level {lv}**.\n> The street is impressed.",
      "🍾 {who} reached **level {lv}**! That's {next} on the horizon. Somebody hide the rivals.",
      "🔥 **Level {lv}**. {who} didn't ask for permission. Well done! 👏",
      "🎲 {who} rolled a **{lv}**. Not the dice, the level. Even better.",
      "🧳 {who} packed up and moved to **level {lv}**. Nicer neighborhood.",
      "🕶️ **Level {lv}**. {who} doesn't need an introduction anymore.",
      "📜 Paperwork's done: {who} is officially **level {lv}**.",
      "🚪 Doors are opening for {who}: **level {lv}**. Level {next} is just down the hall.",
      "🎻 {who} made **level {lv}**. The band plays their song tonight."
    ],
    levelHigh: [
      "🐐 {who} just reached **level {lv}**. At this point the game should be paying rent to them.",
      "## 👑 LEVEL {lv}\n{who} is playing a different game than the rest of us.",
      "🏔️ **Level {lv}**: {who} can see their house from up there. And yours. And who's in it.",
      "🕴️ {who} hit **level {lv}**. Other families now just send fruit baskets. 🧺",
      "🚨 Level {lv} confirmed for {who}. Please stop, the rest of us have jobs.",
      "🎩 **Level {lv}**, {who}. Nobody's asking anymore how. They're asking what it costs.",
      "🗿 {who}. Level {lv}. No further comment.",
      "> \"How's the grind?\"\n> \"Level {lv},\" said {who}, without looking up.",
      "⚰️ Rivals of {who} are advised to update their wills: **level {lv}** has been reached.",
      "🦾 {who} reached **level {lv}**! Touch grass? They don't even know what grass is. Respect.",
      "🏛️ **Level {lv}** for {who}. The whole city just got a little quieter.",
      "🦉 {who} is **level {lv}**. Wise, patient, and still terrifying.",
      "⛰️ {who} reached **level {lv}**. The air is thin up there. They don't seem to mind.",
      "🎖️ Another stripe on the sleeve: {who}, **level {lv}**.",
      "📞 The game called. It wants to know how {who} got to **level {lv}** this fast."
    ],
    levelBig: [
      "# 🏛️ LEVEL {lv} 🏛️\n{who} just walked into the history books and put their feet up. 👑",
      "# 💥 {lv} 💥\nThat's the level {who} just hit. Everybody take your hat off. 🎩",
      "## 🎆 BIG ONE ALERT: LEVEL {lv} 🎆\n{who} did it! Drinks are on the family tonight! 🥂🥂🥂",
      "🚨🎉🚨 **LEVEL {lv}** 🚨🎉🚨\n{who} just hit a number the rest of us tell our grandchildren about.",
      "# 👑 {who}\n### Level {lv}. Kiss the ring. 💍",
      "# 🎇 {lv}\n{who} just hit a round number, and the whole family heard it. 🔔",
      "## 🏆 Level {lv} for {who}\nStop what you're doing and say congrats. That's an order. 🎩",
      "🚨 **LEVEL {lv}** 🚨\n{who} made it. The fireworks go on Vinnie's tab. 🎆"
    ],

    ap500: [
      "🔥 {who} hit **500 activity** today! On fire! 🔥",
      "🔥 {who} just cracked **500 activity** today! Warming up nicely! 💪",
      "🔥 **500 activity** for {who} today! Keep that engine running! 🚂",
      "☕ {who} is at **500 activity** and the coffee hasn't even kicked in.",
      "🏃 **500 activity**, {who}! Does the family need to check on you? Blink twice.",
      "🧯 Somebody bring a fire extinguisher: {who} hit **500 activity** today.",
      "📊 Accounting flagged {who}: **500 activity** today. That's suspiciously productive.",
      "### 🔥 500 today\n{who} didn't come here to make friends. Well, a few. Mostly to grind.",
      "🍝 {who} has done **500 activity** today. Nonna says eat something.",
      "💪 500 down, {who}. Your keyboard would like a word with HR.",
      "🛞 **500 activity** from {who}! The wheels are officially off the wagon.",
      "🎯 {who} just ticked past **500 activity** today. Halfway to legend.",
      "🧾 Receipt for {who}: **500 activity**, paid in full. Keep the change.",
      "🌶️ Spicy day for {who}: **500 activity** and still going.",
      "🔧 {who} has put in **500 activity** today. The engine room salutes you.",
      "🐎 **500 activity**! {who} is galloping today. Somebody try to keep up.",
      "📦 Delivery for the family: **500 activity**, signed {who}.",
      "🎻 Cue the violins, {who} just hit **500 activity**.",
      "🧨 {who} lit the fuse: **500 activity** today. Stand back.",
      "> \"Busy day?\"\n> \"**500 activity** so far,\" said {who}.",
      "🏋️ {who} is carrying the family today: **500 activity** already.",
      "🚦 Green lights all the way for {who}: **500 activity** today.",
      "🍋 {who} squeezed **500 activity** out of today. Very fresh."
    ],
    ap1000: [
      "🚨💥 **ABSOLUTE MENACE ALERT** 💥🚨\n{who} just SMASHED **1,000 activity** today! 🔥🔥🔥 Somebody stop them! 🏆👑",
      "💥💥💥 **1,000 ACTIVITY** 💥💥💥\n{who} is UNSTOPPABLE today! 🚀🔥 The family bows down! 🙇",
      "⚡🔥 **ONE. THOUSAND. ACTIVITY.** 🔥⚡\n{who} is built different! 🦾🏆 Legend status unlocked! 👑",
      "# 🚨 1,000 ACTIVITY 🚨\n{who}, has anyone seen you eat today? Anyone? 🍽️",
      "## 🧠 Medical update\n{who} reached **1,000 activity** today. Doctors say go outside. {who} says no.",
      "🤖 **1,000 activity.** We've run the tests on {who}. Results: not human. 🛸",
      "🏆 Four digits. **1,000 activity**. {who} has left the group chat and entered the record books.",
      "🕯️ Light a candle for everyone trying to keep up with {who}: **1,000 activity** today.",
      "> They said it couldn't be done.\n> They said go to bed.\n> {who} did **1,000 activity** anyway. 🔥",
      "🛑 Stop. Everybody stop. {who} just did **1,000 activity**. Go home, it's over.",
      "# 🏆 1,000\n{who}, today. Four digits. The family is speechless. Mostly.",
      "🌋 {who} just erupted: **1,000 activity** today. Evacuate the leaderboard.",
      "🎰 Ding ding ding! {who} hit the **1,000 activity** jackpot today.",
      "🦁 **1,000 activity.** {who} woke up and chose violence. The productive kind.",
      "📸 Somebody take a picture: {who} at **1,000 activity** today. This one goes on the wall.",
      "🥵 {who} did **1,000 activity** today. The servers would like a short break.",
      "## 👑 The 1,000 club\nNew member tonight: {who}. Dress code: tired eyes.",
      "🗓️ {who} put in **1,000 activity** today. That's not a day's work, that's a week's."
    ],

    rush3: [
      "⚡ {who} gained **+{n} levels** today! Leveling machine! 🚀",
      "📈 **+{n} levels** in one day for {who}! Climbing fast! 🧗",
      "⚡ {who} is on a level rush: **+{n} today**! Who can keep up? 🏃💨",
      "🛗 {who} took the elevator today: **+{n} levels** and counting.",
      "🎰 Jackpot! {who} rolled **+{n} levels** today. The house is not happy.",
      "🍝 {who} has inhaled **+{n} levels** today like it's Sunday lunch.",
      "📉 Everyone else's rank: down. {who}: **+{n} levels** today. Coincidence?",
      "### 🚀 +{n} today\n{who} is in a hurry. We're not asking why.",
      "🏎️ **+{n} levels** today. {who} just passed you on the inside. Wave!",
      "🧗 {who} is taking the levels three at a time: **+{n}** today.",
      "🪜 {who} skipped a few steps today: **+{n} levels**.",
      "⏩ Fast-forward button found. {who}: **+{n} levels** today.",
      "🍀 Lucky day or pure grind? {who} is **+{n} levels** today. (It's the grind.)",
      "🎢 Up, up, up. {who} has **+{n} levels** today and the ride isn't over.",
      "> \"Didn't you just level up?\"\n> \"Again,\" said {who}. **+{n} today.**",
      "🧭 {who} found a shortcut: **+{n} levels** today. Not sharing it, apparently.",
      "🎒 Pack light, climb fast. {who}: **+{n} levels** today."
    ],
    rush5: [
      "🚨💥 **LEVEL EXPLOSION** 💥🚨\n{who} just blasted through **+{n} LEVELS** today! 🚀🚀🚀 Somebody call the fire department! 🔥🧯",
      "☄️🔥 **+{n} LEVELS IN ONE DAY!** 🔥☄️\n{who} is absolutely UNSTOPPABLE! 🦾⚡ The leaderboard is shaking! 📈💥",
      "💥⚡ **{n} LEVELS. ONE DAY.** ⚡💥\n{who} has gone full beast mode! 🐉🔥 Bow down to the grind boss! 🙇",
      "# 🧨 +{n} LEVELS TODAY\n{who} isn't leveling up. {who} is leaving orbit. 🛰️",
      "## 🕵️ Investigation opened\n{who} gained **+{n} levels** in one day. Nobody saw a thing. Nobody ever does.",
      "🌪️ A level tornado has been spotted over {who}: **+{n} today**. Secure your rankings.",
      "> \"How many levels did you get today?\"\n> \"Yes,\" said {who}. **(+{n})**",
      "🏁 Race's over, everyone. {who} did **+{n} levels** today and is already asking what's next.",
      "# 🚀 +{n}\nThat's {who}'s levels today. Houston, we have a grinder.",
      "🧯 Fire department's on the way: {who} burned through **+{n} levels** today.",
      "🎬 Montage music, please. {who} did **+{n} levels** in one day.",
      "🦅 {who} isn't climbing anymore, they're flying: **+{n} levels** today.",
      "📈 {who}'s chart today is a straight line up. **+{n} levels.**"
    ],

    streak7: [
      "🔥 {who} hit 100+ activity **7 days in a row**! Consistency boss! 👑",
      "📅 **One full week** at 100+ for {who}! That's a habit now. A beautiful one. 🔥",
      "🗓️ 7 days, 7 times 100+. {who} clocks in like the rent is due.",
      "🔥 {who} has a **7-day streak**. The couch is starting to file missing person reports. 🛋️",
      "### 🔥 Week one: done\n{who} has hit 100+ for **7 days straight**. Don't break the chain!",
      "🧱 Seven days, seven bricks. {who} hit 100+ **every day this week**. 🔥",
      "⏰ Like clockwork: {who} has done 100+ **7 days in a row**. 🔥",
      "🌅 Seven sunrises, seven 100s. Well done, {who}! 🔥"
    ],
    streak14: [
      "🔥🔥 {who} — **14 days in a row** at 100+! Two weeks of pure grind! 💪",
      "📆 **Two weeks straight** at 100+! {who} doesn't take days off, days take {who} off. 🔥",
      "🧱 14 days. Brick by brick, {who} is building something. Possibly an empire.",
      "🔥🔥 **14-day streak** for {who}! Family's starting to whisper about it. In a good way.",
      "## 🔥🔥 14 in a row\n{who} is making the rest of us look like we're on vacation. 🏖️",
      "🔥🔥 Fourteen days, not one miss. {who} is on a **14-day streak** at 100+.",
      "🗓️ Half a month of 100+ days from {who}. Keep the fire going. 🔥🔥"
    ],
    streak30: [
      "🔥🔥🔥 **30-DAY STREAK!** 🔥🔥🔥\n{who} hit 100+ every single day for a month! Absolute legend! 🏆👑",
      "# 🗓️ 30 DAYS\n{who} hit 100+ every day for **a whole month**. Not one excuse. 🏆",
      "🕰️ A month of 100+ days from {who}. You could set your watch by this. 🔥🔥🔥",
      "🎖️ For **30 straight days** of service, {who} receives the family's highest honor: a slightly better cannoli. 🏆"
    ],
    streak60: [
      "🌋🔥 **60 DAYS IN A ROW!** 🔥🌋\n{who} is a machine! Two months without missing a day! 🤖🏆",
      "# 🌋 60 DAYS\n{who}: two months of 100+ every day. Is this a person or a very dedicated cron job? 🤖",
      "🧬 **60-day streak.** Scientists want to study {who}. The family said no comment.",
      "🏔️ Two months. Every day. 100+. {who} isn't on a streak anymore, it's a lifestyle. 🔥"
    ],
    streak100: [
      "💯💯💯 **ONE HUNDRED DAYS IN A ROW** 💯💯💯\n{who} has entered the Hall of Fame! 🏛️👑🔥",
      "# 💯 100 DAYS 💯\n{who}. One hundred. In a row. They're putting up a statue. 🗿👑",
      "🏛️ **100 straight days** at 100+. {who} is no longer a member of the family. {who} *is* the family. 👑",
      "📜 Let it be written: on this day {who} completed **100 days in a row**. Tell your children. 🔥🔥🔥"
    ],

    famLevel: [
      "🏰🎉 **{fam}** just reached **family level {lv}**! 🎉🏰\nThanks to everyone grinding for it! 💪🔥",
      "# 🏰 FAMILY LEVEL {lv}\n**{fam}** just got bigger. Other families, please update your insurance. 🧾",
      "🍾 Pop the good stuff: **{fam}** is now **family level {lv}**! That's on every single one of you! 🥂",
      "📈 **Family level {lv}!** The empire grows. The rent stays the same. Well done, **{fam}**! 🏰",
      "## 🎆 Level {lv}\n**{fam}** levelled up. Nonna made a cake. It's a very threatening cake. 🎂",
      "🏗️ New floor just got added to the **{fam}** building: **family level {lv}**! 🏰💪",
      "🗞️ **THE DAILY RACKET:** **{fam}** reaches family level {lv}. Sources say \"it was the grinding\". 📰",
      "🍝 Sunday dinner is extra big this week. **{fam}** just hit **family level {lv}**! 🎉",
      "> A family is measured by its loyalty.\n> And by its level. Which is now **{lv}**. 🏰🔥",
      "👑 Everybody take a bow: **{fam}**, **family level {lv}**! Every 100 activity day got us here! 💯"
    ],

    record: [
      "👑 **NEW RECORD!** {who} just beat the best day ever with **{ap} AP** today! 🔥",
      "# 👑 NEW RECORD\n{who} has done **{ap} AP** today. Nobody in the family has ever done more. 🏆",
      "📜 The record books have been burned and rewritten: **{ap} AP** today by {who}! 🔥",
      "🚨 Best day ever, broken. {who}. **{ap} AP**. It's only a matter of time until they beat it again.",
      "🏆 Hold my cannoli: {who} just set a new all-time best with **{ap} AP**! 🍰",
      "## 🗿 All-time best: {ap} AP\nCongratulations to {who}, and our condolences to the old record.",
      "⚰️ Here lies the old record. Killed today by {who} with **{ap} AP**. It didn't see it coming.",
      "🥇 {who} just did what no one here has done: **{ap} AP** in one day! New family record! 🔥",
      "🏅 Old record: gone. New record: **{ap} AP** by {who}. Take a bow.",
      "📈 {who} just went higher than anyone in the family ever has: **{ap} AP** today!",
      "🧨 Record blown up by {who}: **{ap} AP** today. Somebody sweep up the pieces.",
      "> \"What's the family record?\"\n> \"**{ap} AP**. {who}. Today.\""
    ],

    overtake: [
      "📈 {who} just passed {them} on the honor rank! Now **#{rank}**.",
      "👋 {who} waved at {them} on the way past. Honor rank **#{rank}**.",
      "🏎️ Overtake! {who} just went around {them} on the outside. Honor rank **#{rank}**.",
      "🪞 {them}, check your mirrors. {who} just went past: honor rank **#{rank}**.",
      "📉 Bad news for {them}. Good news for {who}: honor rank **#{rank}**.",
      "🗞️ **THE DAILY RACKET:** {who} passes {them} in the honor ranks. Now **#{rank}**.",
      "👀 {them} blinked. {who} is ahead now: honor rank **#{rank}**.",
      "🎩 With respect, {them}: {who} is above you now. Honor rank **#{rank}**.",
      "🪜 {who} just climbed over {them} on the honor ladder: **#{rank}**.",
      "⚔️ Family rivalry update: {who} ahead of {them}, honor rank **#{rank}**. Your move.",
      "🥊 {who} just knocked {them} down a spot. Honor rank **#{rank}**.",
      "📞 Someone call {them}. {who} just went past: honor rank **#{rank}**.",
      "🧾 The books have changed: {who} now outranks {them} at **#{rank}**.",
      "> \"Wasn't {them} ahead of you?\"\n> \"Was,\" said {who}. **#{rank}** in honor.",
      "🏃💨 {who} passed {them} like they were standing still. Honor rank **#{rank}**.",
      "🍿 This is getting good: {who} passed {them}. Honor rank **#{rank}**. Revenge when?"
    ],
    honorTier: [
      "🏅 {who} just broke into the **top {tier}** of the whole game: honor rank **#{rank}**!",
      "📈 **Top {tier} in the whole game.** {who} just got there: honor rank **#{rank}**. 🔥",
      "## 🏅 Top {tier}\n{who} is now **#{rank}** in the whole game. The other families have noticed.",
      "🗞️ **THE DAILY RACKET:** {who} enters the game's top {tier}, now **#{rank}**. The family denies everything.",
      "🎩 Make room at the top {tier}: {who} has arrived at **#{rank}**.",
      "🍾 {who} reached the **top {tier}** of the whole game (**#{rank}**). Drinks on the family!"
    ],
    overtakeTop: [
      "# 👑 NEW FAMILY #1\n{who} just passed {them} and now has the family's best honor rank: **#{rank}**.",
      "👑 The throne has a new owner. {who} passed {them} for **#1 in the family** (honor rank **#{rank}**).",
      "🏆 {who} has the family's best honor rank now, past {them}: **#{rank}**. Kiss the ring. 💍",
      "🪑 {them}, please leave the big chair. {who} is top of the family now: honor rank **#{rank}**.",
      "## 👑 Regime change\n{who} passed {them} for the top spot in the family. Honor rank **#{rank}**.",
      "🚨 Coup alert! {who} has taken the family's best honor rank from {them}: **#{rank}**."
    ],

    vGreet: [
      "Good {part}, {name}. All systems are online.",
      "Welcome back, {name}. All systems are online.",
      "{name}. Good to see you again. All systems online.",
      "Systems online. The family is waiting, {name}.",
      "Good {part}, {name}. The family is in good hands."
    ],
    vGreetWar: ["Battle against {foe} in {left}.", "We fight {foe} in {left}.", "Your next battle, against {foe}, is in {left}."],
    vMission: ["Your mission is ready.", "Mission complete, boss.", "Your mission has finished. The next job is waiting.", "That job is done, boss. What's next?"],
    vWarAttack: ["War declared on {foe}. Battle in {left}.", "We are going after {foe}. Battle in {left}.", "New target, {foe}. Battle in {left}."],
    vWarDefend: ["Alert. {foe} has declared war on us. Battle in {left}.", "Warning. {foe} is coming for us. Battle in {left}.", "We are under attack by {foe}. Battle in {left}."],
    vWarSoon: ["Battle against {foe} in {left}.", "{left} until the battle against {foe}.", "Heads up, boss. {foe} in {left}."],
    vWin: ["Victory against {foe}.", "We beat {foe}. Well done, boss.", "{foe} has been dealt with. Victory."],
    vLoss: ["We lost against {foe}. We will remember this.", "Defeat against {foe}. We go again.", "{foe} got this one, boss. It won't happen twice."],
    vMvp: ["The MVP is {name}.", "{name} was the best of us tonight.", "Most valuable fighter: {name}."],
    vLevel: ["Congratulations. You have reached level {lv}.", "Level {lv}, boss. Very impressive.", "You are now level {lv}. The others should be worried."],
    vFamLevel: ["The family has reached level {lv}.", "Family level {lv}. The empire grows, boss."],
    vReset: ["One hour until the daily reset. You are at {ap} activity.", "Boss, one hour left today, and you are only at {ap} activity."],
    eWarAttack: ["War declared, boss.", "We are going to war."],
    eWarDefend: ["Alert. We are under attack.", "Warning. Another family has declared war on us."],
    eWin: ["Victory. Well done, boss.", "We won the war."],
    eLoss: ["We lost the war. We go again.", "Defeat. It won't happen twice."],
    eLevel: ["Congratulations. You have gone up a level.", "Another level, boss. Very impressive."],
    eFamLevel: ["The family has gone up a level.", "The family is a level stronger, boss."],
    eReset: ["One hour until the daily reset. You are under 100 activity.", "Boss, one hour left today, and you are still under 100 activity."],
    fxWin: ["Clean work, everyone. Nobody saw anything.", "Drinks at the bakery. Don't bring the receipts.", "Another one for the wall.", "Well done. Nonna made extra.", "That's how it's done. Take notes, other families.", "Tell your friends. Actually, don't."],
    fxLoss: ["Heads up. We'll remember this one.", "Tough one. Regroup, gear up, go again.", "Not our night. There's always another night.", "Eat something. Then we plan.", "Nobody's mad. Well. Somebody's mad.", "Write the name in the little black book."],
    tickJoke: ["Police baffled.", "Sources say it was the grinding.", "Nobody saw a thing.", "The family denies everything.", "Nonna is proud.", "More at eleven.", "The mayor declined to comment.", "Vinnie says the numbers check out.", "Witnesses have stopped talking.", "Stay tuned."],

    don1: [
      "💰 {who} donated **{gold} gold** to the family treasury. Thank you! 🙏",
      "🪙 **{gold} gold** from {who}! The family remembers. 🙏",
      "📒 Noted in the book: {who}, **{gold} gold**, no questions asked. Grazie! 🤌",
      "🧾 {who} put **{gold} gold** in the envelope. Clean, on time, respectful. 💰",
      "🍝 {who} donated **{gold} gold**. That buys a lot of meatballs. Thank you! 🙏",
      "💼 A small briefcase from {who} arrived: **{gold} gold**. Much appreciated!",
      "🤝 **{gold} gold** from {who}. That's what family is for.",
      "🐷 The piggy bank says thank you to {who} for **{gold} gold**! 🪙",
      "🙏 {who} sent **{gold} gold** to the treasury. Every coin counts. Thank you!",
      "🍷 A toast to {who} for **{gold} gold** in the treasury. Salute! 🥂",
      "🧺 {who} filled the basket: **{gold} gold**. Thank you!",
      "📥 Received: **{gold} gold** from {who}. The family says grazie. 🤌"
    ],
    don2: [
      "💎 {who} donated **{gold} gold** to the family treasury! That's huge, thank you! 🙌🔥",
      "💼💼 Two briefcases, one legend: {who} dropped **{gold} gold** in the treasury! 🙌",
      "### 💎 {gold} gold\nFrom {who}. The accountant had to sit down for a second. 🙏",
      "🤌 **{gold} gold** from {who}. Very generous. Very legal. Thank you! 💰",
      "🎩 Hats off to {who}! **{gold} gold** just went into the family treasury! 🔥",
      "📈 The treasury went up, Vinnie's blood pressure went down. Thanks {who}, **{gold} gold**! 💎",
      "🚚 An armored truck pulled up. It's from {who}. **{gold} gold**! 🙌"
    ],
    don3: [
      "👑💰 **{gold} GOLD** 💰👑\n{who} just made a LEGENDARY donation to the family treasury! The whole family salutes you! 🙇🏆",
      "# 💰 {gold} GOLD\n{who} just made the treasury cry tears of joy. We owe you one. A big one. 👑",
      "🚨 Vault door won't close! {who} just donated **{gold} gold**! The family salutes you! 🙇💰",
      "🤯 **{gold} gold**. From {who}. In one go. Somebody check on the accountant, Vinnie has fainted. 💰👑",
      "## 👑 Patron of the family\n{who} donated **{gold} gold**. You'll never pay for a drink in this town again. 🥃",
      "🏦 The bank called. They'd like to know who {who} is and why **{gold} gold** just moved. We said nothing. 🤐👑"
    ],

    eveHead: [
      "⏰ **{time} left** to reach 100 activity today! (reset {reset})",
      "⏳ Tick tock. **{time} left** until the reset ({reset}) and these names are still under 100:",
      "📋 The boss is checking the list. **{time} left** (reset {reset}). Still under 100:",
      "🍝 Nonna's asking about these ones. **{time} left** to hit 100 (reset {reset}):",
      "### ⏰ {time} to go\nReset at {reset}. Roll call of the people who still owe the family a 100:",
      "🕵️ We know where you live. And what your activity is. **{time} left** (reset {reset}):",
      "🔔 Last orders in **{time}**! Reset at {reset}. Still thirsty for activity:",
      "📞 This is your friendly reminder. Friendly, for now. **{time} left** until {reset}:",
      "🚧 The door closes in **{time}** (reset {reset}). Get those 100 in:",
      "> \"It's nothing personal, it's activity.\"\n**{time} left**, reset {reset}. Still under 100:",
      "🫖 Gentle nudge from the family: **{time} left** (reset {reset}). Still under 100:",
      "🎬 Final act in **{time}** (reset {reset}). Still waiting for their entrance:",
      "🧮 Vinnie's counting. **{time} left** until {reset}. Not at 100 yet:",
      "🚂 The last train leaves at {reset}, that's **{time}** from now. Still on the platform:",
      "🔔 The bell rings in **{time}** ({reset}). Still under 100:",
      "📝 Homework check. Due at {reset}, **{time}** to go. Still missing their 100:"
    ],
    eveFew: [
      "🎯 So close! Nearly everyone made it. **{time} left** (reset {reset}) and just these still need 100:",
      "👀 The whole family is looking at you. **{time} left** (reset {reset}):",
      "🏁 One last push and the whole family's at 100. **{time} left** (reset {reset}):",
      "🕯️ It all comes down to this. **{time} left** (reset {reset}). No pressure. Lots of pressure:",
      "🔦 The spotlight is on these last few. **{time} left** until {reset}:",
      "🥇 Almost a perfect day. **{time} left** (reset {reset}), and only these are missing:",
      "🧩 Just a few pieces left. **{time}** until {reset}:",
      "🏃 The finish line is right there. **{time} left** (reset {reset}):",
      "🔍 We checked the whole family. Only these are under 100. **{time} left** (reset {reset}):"
    ],
    eveTail: [
      "Today's activity decides tomorrow's family bonus. Let's go! 💪",
      "100 activity, or you explain it to Nonna. 🍝",
      "Tomorrow's family bonus is on the line. Don't be that person. 😉",
      "It's not much. It's just everything. Tomorrow's bonus depends on it. 💪",
      "Do it for the family. Do it for the bonus. Do it so this bot stops naming you. 🤖",
      "A little activity now, a bigger family bonus tomorrow. That's the deal. 🤝",
      "Nobody's getting whacked over this. Probably. Just get the 100. 😇",
      "Go on. It'll take less time than reading all of these reminders. ⏰",
      "A few minutes of play is all it takes. Go on. 💪",
      "Every 100 counts toward tomorrow's family bonus. 🤝",
      "The family carries each other. Today it's your turn. 🫡",
      "Get it done and the bot leaves you alone. Promise. 🤖",
      "Nonna has a wooden spoon and isn't afraid to use it. 🥄"
    ],
    eveAll: [
      "🎉 **Everyone has reached 100 activity today!** What a family! 💯",
      "# 💯 EVERYONE\nThe whole family hit 100 today. No names to name. Nonna is crying. 🥹",
      "🥂 Not one name on the list tonight. **Everyone made 100!** Drinks on the house. 🍾",
      "🤖 I had a whole speech ready and nobody needs it. **Everyone's at 100!** I'm so proud. 💯",
      "📋 The list is empty. The boss is smiling. That's scarier, but still: **everyone hit 100!** 🎩",
      "🏆 **100/100 from the whole family today!** Other families are taking notes. 🗒️",
      "🎯 Full house! **Everyone made 100 today.** Tomorrow's bonus is in the bag. 💼",
      "🫡 Roll call complete: **everyone hit 100**. Proud of this family.",
      "## 💯 Clean sheet\nEvery single member hit 100 today. That's how it's done."
    ],

    boostOn: [
      "🚀 **+{pct}% {name} boost** is active for the whole family until {until}! Time to grind! 💪",
      "🍾 Fresh **+{pct}% {name} boost**, running until {until}. No excuses now! 🚀",
      "### 🚀 +{pct}% {name}\nActive for everyone until {until}. The family paid for it, so go use it!",
      "⛽ The tank is full: **+{pct}% {name} boost** until {until}. Floor it! 🏎️",
      "🤌 Courtesy of the treasury: **+{pct}% {name}** for all of us until {until}. Don't waste it!",
      "📣 Attention family! **+{pct}% {name} boost** is on until {until}. If you're reading this, you're late. 🏃",
      "🍝 Double helpings! **+{pct}% {name} boost** until {until}. Grind now, sleep later. 😴",
      "🧪 Fresh from the lab: **+{pct}% {name}** for everyone until {until}. 🚀",
      "💸 The treasury paid, you profit: **+{pct}% {name}** until {until}. Go!",
      "🔋 Fully charged: **+{pct}% {name} boost** for the whole family until {until}. ⚡"
    ],

    signHead: [
      "📣 **War sign-up reminder**", "📣 **Who's in?** War sign-ups are open", "📋 **The list is looking short**", "🔔 **Roll call for the next war**",
      "🚗 **There's still room in the car**", "🫵 **The family wants you**", "### 📣 War sign-ups: you know who you are",
      "🎟️ **There are still tickets for the next war**", "🪖 **Suit up: war sign-ups are open**", "📝 **Names on the list, please**"
    ],
    signTail: [
      "Register on the Family tab in the game. Every fighter counts! 💪",
      "Register on the Family tab. Takes one click, and you get to tell everyone you were there. 🎖️",
      "Family tab, one button. We'll wait. Not for long. ⏰",
      "Register on the Family tab. Nonna is watching. 👵",
      "Family tab → Register. Empty seats don't win wars. 💺",
      "Register on the Family tab before the bot starts using your full name. 😇",
      "Family tab → Register. See you on the battlefield. ⚔️",
      "One click on the Family tab and you're in. Bring friends. 🫡"
    ],

    awardsHead: [
      "🏅 **Monthly awards · {month}** 🏅", "# 🏅 Monthly awards · {month}", "🎭 **The Syndicate Oscars · {month}** 🏆", "🥇 **{month}: the family gives out the medals** 🥇",
      "🍾 **{month} is done. Time to hand out the trophies.**", "📜 **The honors list · {month}** 🏅"
    ],
    awardsEnd: [
      "Congrats everyone! 🥂", "Winners eat first. 🍝", "Next month, it could be you. Or it could be them again. 🥂", "No recounts. Vinnie has spoken. 🧾", "Speeches are limited to 10 seconds. 🎤", "Everyone else: there's always next month. 💪"
    ]
  };
  var CARD_CHANCE = 0.3, CARD_COLORS = [0xee5d58, 0xffbf30, 0x4db2ff, 0x93d36d, 0xb06cff, 0xff7ac6, 0x2fd6c3];
  // Each character who posts has their own voice. A post picks its character first (speaker), then its lines: from that character's
  // own lines when they have some for it (OWN_CHANCE of the time), else from the shared LINES, and a sign-off in their voice is
  // added under it now and then. PERSONA_KEY says which LINES keys a character's own lines stand in for; the {x} are the same.
  //   Sean: Irish, fiery, "fair play" · Velvet Kiss: sultry, "darling" · Vincenzo: Italian don, food, "capisce?"
  //   Dwayne: Miami hype, all caps · José: laid back, Spanish · Isabel: dry, sarcastic · Mihn: old proverbs
  //   Amaya: always on the phone, texting style · Akuma: numbers and data · Cookie: the bartender · Carlos: the fixer, "made some calls"
  //   Katara: quiet, watching · Mr. Woo: the money man · Agatha: hard, protective · Little Joe: big, few words · Old Man: the godfather
  var OWN_CHANCE = 0.6;
  var PERSONA_KEY = { levelLow: "level", levelMid: "level", levelHigh: "level", ap500: "ap500", ap1000: "ap1000", rush3: "rush", rush5: "rush",
    streak7: "streak", streak14: "streak", streak30: "streak", streak60: "streak", streak100: "streak", record: "record", famLevel: "famLevel",
    don1: "don", don2: "don", don3: "don", eveHead: "eve", eveFew: "eve", eveAll: "eveAll", boostOn: "boost", overtake: "overtake",
    resetDay: "reset", anniv: "anniv", anniv12: "anniv", famAlmost: "almost", welcome: "welcome" };
  var PERSONA_KIND = { don1: "Money", don2: "Money", don3: "Money", resetDay: "Bar" }; // which kind of post a line is for (else "Family")
  var PERSONA = {
    "Sean": {
      sign: ["Fair play. Now back to work. 🍀", "Go on, so! 🍀", "Sláinte! 🍺", "Deadly stuff, that. 🍀", "That's grand, that is. 🍀"],
      welcome: ["🍀 Ah, {who}, welcome to the family! Grand to have ya. Now get stuck in! 🍺"],
      anniv: ["🍀 **{time}** in the family, {who}! Fair play. Pints are on me. Well, on the family. 🍺"],
      ap500: ["🍀 Fair play to {who}, **500 activity** already! Grand stuff, so it is.", "🍺 {who} is at **500 activity**. I'd buy you a pint, but I'm busy grinding meself."],
      ap1000: ["🍀 **1,000 activity**?! {who}, you're an absolute weapon. Deadly. DEADLY.", "🍺 Sláinte to {who}! **1,000 activity** today. Somebody pour this legend a pint."],
      level: ["🍀 **Level {lv}** for {who}! Ah, go on! Fair play to ya.", "🍺 {who} hit **level {lv}**. Grand job. Level {next} next, no slacking now."],
      rush: ["🍀 {who} is flying today: **+{n} levels**! Mad stuff altogether.", "🏃 **+{n} levels** for {who}. Would ya slow down, you're making the rest of us look bad."],
      streak: ["🍀 {who}: **{k} days in a row** at 100+. Fair play, that's commitment.", "🍺 A {k}-day streak for {who}. I can't even keep a plant alive that long."],
      record: ["🍀 NEW RECORD! {who} did **{ap} AP** today. Never seen the like, and I've seen things."],
      eve: ["🍀 Right, listen up. **{time}** left before the reset ({reset}). These ones still need their 100:"],
      overtake: ["🍀 Ah, {them}, ya got passed! {who} is **#{rank}** in honor now. Fair play."],
      famLevel: ["🍀 **{fam}** is **family level {lv}**! Sláinte, everyone, pints all round! 🍺"]
    },
    "Velvet Kiss": {
      sign: ["Kisses, darlings. 💋", "Don't keep me waiting. 💋", "Mmm. I do love a hard worker. 💋", "Stay gorgeous. 💋"],
      welcome: ["💋 Well, hello there, {who}. Welcome to the family, darling. Don't be a stranger."],
      anniv: ["💋 **{time}** together, {who}. I don't usually stay this long with anyone, darling."],
      ap500: ["💋 **500 activity**, {who}? Darling, you're spoiling us.", "🌹 {who} is at **500 activity** already. I do love someone who doesn't stop."],
      ap1000: ["💋 Oh my. **1,000 activity**, {who}. I need to sit down. Someone fan me.", "🌹 **1,000 activity**. {who}, darling, you've made my whole night."],
      level: ["💋 **Level {lv}**, {who}. It suits you, darling.", "🌹 {who} just reached **level {lv}**. Very attractive. The level, I mean. 💋"],
      rush: ["💋 **+{n} levels** today, {who}? Slow down, darling. Or don't."],
      streak: ["🌹 **{k} days in a row** at 100+, {who}. Loyal. I like loyal. 💋"],
      record: ["💋 A new record, darling: **{ap} AP** from {who}. I'm *very* impressed."],
      eve: ["💋 Darlings, **{time}** until the reset ({reset}). Don't make me come and find you:"],
      eveAll: ["💋 Everyone hit 100 today. I'm so proud I could kiss every one of you."],
      overtake: ["💋 Sorry, {them}. {who} is ahead now, honor rank **#{rank}**. Don't cry, darling."],
      boost: ["💋 A little gift, darlings: **+{pct}% {name}** until {until}. Use it well."]
    },
    "Vincenzo": {
      sign: ["Capisce? 🤌", "Mangia, mangia! 🍝", "Ahh, bellissimo. 🤌", "Now somebody get me a cannoli. 🍰", "Mamma mia, what a family. 🤌"],
      welcome: ["🤌 {who}! Welcome, welcome to the family! Come in, sit, eat something! 🍝"],
      anniv: ["🤌 **{time}** with the family, {who}! You're one of us now. Forever, capisce? 🍝"],
      almost: ["🤌 Mamma mia, **family level {lv}** is only **{left} XP** away! Everybody, back to work! Then we eat! 🍝"],
      ap500: ["🤌 Mamma mia! {who} is at **500 activity** already! Somebody make this one a plate of pasta! 🍝", "🍝 **500 activity**, {who}! You work like my nonna makes meatballs. Nonstop!"],
      ap1000: ["🤌 MAMMA MIA! **1,000 ACTIVITY**! {who}, come here, let me kiss you on both cheeks! 😘😘", "🍝 **1,000 activity**, {who}! Bellissimo! I'm naming a pasta after you!"],
      level: ["🤌 **Level {lv}**, {who}! Ahh, they grow up so fast. Bellissimo!", "🍝 {who} reached **level {lv}**! Tonight we eat like kings, capisce?"],
      rush: ["🤌 **+{n} levels** today, {who}?! Slow down, you'll give me a heart attack! 🍝"],
      streak: ["🤌 **{k} days in a row** at 100+, {who}! That's loyalty. The family never forgets."],
      record: ["🤌 MAMMA MIA, A NEW RECORD! **{ap} AP** from {who}! Somebody call my mother!"],
      don: ["🤌 {who} brings **{gold} gold** to the family! A true friend. Grazie, grazie! 🍝", "💰 **{gold} gold** from {who}. Ahh, generosity. This is what family is, capisce?"],
      famLevel: ["🤌 **{fam}** is **family level {lv}**! Tonight the whole family eats at my table! 🍝🍷"],
      boost: ["🤌 **+{pct}% {name}** for everybody until {until}! Don't waste it, or you answer to me. 🍝"]
    },
    "Dwayne": {
      sign: ["BIG MOVES ONLY. 😎", "LET'S GOOOO! 🔥", "STAY HUNGRY. 😎", "MIAMI APPROVED. 🌴😎"],
      welcome: ["😎 YO, WELCOME TO THE FAMILY, {who}!! BIG MOVES START TODAY!! 🔥"],
      almost: ["😎 YO FAMILY!! **LEVEL {lv}** IS **{left} XP** AWAY!! FINISH IT!! LET'S GOOOO!! 🔥"],
      ap500: ["😎 YO, {who} JUST HIT **500 ACTIVITY**!! BIG MOVES!!", "🌴 **500 ACTIVITY** FOR {who}!! I SEE YOU!! 😎🔥"],
      ap1000: ["😎🔥 ONE. THOUSAND. **1,000 ACTIVITY**. {who} IS DIFFERENT. LET'S GOOOOO!!", "🌴 {who} JUST DID **1,000 ACTIVITY** AND I'M SCREAMING!! 🔥🔥🔥"],
      level: ["😎 **LEVEL {lv}** FOR {who}!! BIG MOVES!! LEVEL {next} NEXT!!", "🌴 {who} HIT **LEVEL {lv}**. THE GLOW UP IS REAL. 😎"],
      rush: ["😎 **+{n} LEVELS** IN ONE DAY?! {who} IS ON A MISSION!! 🔥"],
      streak: ["😎 **{k} DAYS IN A ROW** AT 100+!! {who} DOESN'T TAKE DAYS OFF!! 🔥"],
      record: ["😎 NEW RECORD!! **{ap} AP**!! {who} JUST BROKE THE GAME!! 🔥🔥"],
      eve: ["😎 YO! **{time}** TILL THE RESET ({reset})!! THESE PEOPLE STILL NEED THEIR 100:"],
      overtake: ["😎 OHHH, {who} JUST PASSED {them}!! HONOR RANK **#{rank}**!! SHEEEESH!!"]
    },
    "José": {
      sign: ["¡Vamos, familia! 🌴", "Tranquilo, amigos. 🌴", "Qué bueno, qué bueno. 😌", "Con calma, but every day. 🌴"],
      welcome: ["🌴 ¡Bienvenido, {who}! Welcome to the family, amigo. Here we grind, but tranquilo. 😌"],
      ap500: ["🌴 ¡Qué bueno! {who} has **500 activity** already today, amigo.", "😌 **500 activity**, {who}. Tranquilo, but working. I like it."],
      ap1000: ["🌴 ¡¿**1,000 activity**?! {who}, amigo, take a break, drink something! ¡Increíble!", "🔥 ¡Vamos! **1,000 activity** from {who}. All of Miami is talking."],
      level: ["🌴 ¡Felicidades, {who}! **Level {lv}**. ¡Vamos!", "😌 {who} is **level {lv}** now. Step by step, amigo."],
      rush: ["🌴 ¡Ay! **+{n} levels** today, {who}. Not so tranquilo today, eh? 😄"],
      streak: ["🌴 **{k} days in a row** at 100+, {who}. ¡Eso es! That's how it's done."],
      record: ["🌴 ¡Récord nuevo! **{ap} AP** from {who}. ¡Increíble, amigo!"],
      eve: ["😌 Amigos, no stress, but **{time}** until the reset ({reset}). Still missing their 100:"],
      eveAll: ["🌴 ¡Todos! Everyone made 100 today. ¡Qué familia! 🎉"]
    },
    "Isabel": {
      sign: ["Don't let it go to your head. 🚬", "Hm. Not bad. 🚬", "I've seen worse. 🚬", "Back to work. 🚬"],
      welcome: ["🚬 New one, huh? Welcome, {who}. Show us what you've got."],
      ap500: ["🚬 **500 activity**, {who}. Not bad. Don't get comfortable.", "🚬 {who} is at **500 activity**. Fine. I'm mildly impressed."],
      ap1000: ["🚬 **1,000 activity**. {who}. ...Okay. That one's actually impressive.", "🚬 {who} did **1,000 activity** today. I'm not saying I'm proud. I'm not *not* saying it."],
      level: ["🚬 **Level {lv}**, {who}. Took you long enough. Congrats, I guess.", "🚬 {who} is **level {lv}**. Good. Now do {next}."],
      rush: ["🚬 **+{n} levels** today, {who}. Show-off. I respect it."],
      streak: ["🚬 **{k} days in a row** at 100+. {who} is more reliable than most people I've dated."],
      record: ["🚬 New record. **{ap} AP**, {who}. Fine. That's actually good."],
      eve: ["🚬 **{time}** left (reset {reset}). You know who you are. So do I:"],
      overtake: ["🚬 {who} passed {them}. Honor rank **#{rank}**. Keep up, {them}."]
    },
    "Mihn": {
      sign: ["The patient tiger eats well. 🍵", "Slow water carves the stone. 🍵", "The tea is ready. Rest, then continue. 🍵", "A family is a tree. Water it daily. 🌳"],
      welcome: ["🍵 Welcome, {who}. A new leaf on the family tree. Grow strong with us."],
      anniv: ["🍵 **{time}** ago, {who} planted a seed in this family. Look how the tree has grown."],
      almost: ["🍵 The summit of **family level {lv}** is near: **{left} XP**. The last steps are the hardest. Take them."],
      ap500: ["🍵 **500 activity**, {who}. A mountain is climbed one step at a time. You took many steps.", "🍵 {who} reached **500 activity** today. The ancestors nod quietly."],
      ap1000: ["🍵 **1,000 activity**. {who}, even the dragon must sleep. But not today, it seems.", "🐉 **1,000 activity** from {who}. I have lived long and seen this rarely."],
      level: ["🍵 **Level {lv}**, {who}. The bamboo grows slowly, then all at once.", "🌳 {who} has reached **level {lv}**. A strong branch on the family tree."],
      rush: ["🍵 **+{n} levels** in one day, {who}. The river runs fast today."],
      streak: ["🍵 **{k} days in a row** at 100+. {who} understands: discipline is the root of strength."],
      record: ["🐉 A new record: **{ap} AP**, by {who}. Write it on the wall. Then forget it, and beat it again."],
      eve: ["🍵 **{time}** remain before the reset ({reset}). Those who still owe the family their 100:"],
      famLevel: ["🌳 **{fam}** has grown to **family level {lv}**. A tree is strong because of every leaf. 🍵"]
    },
    "Amaya": {
      sign: ["brb, telling everyone 📱", "ok byeee 📱💕", "screenshotting this 📸", "omg ok back to my call 📱"],
      welcome: ["📱 omg new member!! hiii {who} welcome to the fam 💕 telling everyone rn"],
      anniv: ["📱 omg it's {who}'s **{time}** family anniversary today!! 🎂 posting this everywhere"],
      almost: ["📱 guys guys GUYS. **family level {lv}** is only **{left} XP** away 😭 everyone grind rn pls"],
      ap500: ["📱 omg {who} is at **500 activity** already?? texting everyone rn", "📱 wait wait wait. {who}. **500 activity**. today?? iconic"],
      ap1000: ["📱 OMG. **1,000 ACTIVITY**. {who}??? i literally dropped my phone", "📱 ok so {who} just did **1,000 activity** and the group chat is LOSING it 😭"],
      level: ["📱 {who} hit **level {lv}**!! posting this everywhere brb 💕", "📱 omg congrats {who}, **level {lv}**!! level {next} next, no pressure lol"],
      rush: ["📱 {who} did **+{n} levels** today?? who's the plug, i need the plug"],
      streak: ["📱 {who} is on a **{k}-day streak** at 100+?? the dedication 😭💕"],
      record: ["📱 NEW RECORD ALERT 🚨 {who} did **{ap} AP** today. screenshotting for the archives 📸"],
      eve: ["📱 hiii just a reminder, **{time}** till reset ({reset}) and these ppl are still under 100 👀:"],
      eveAll: ["📱 EVERYONE hit 100 today?? best family ever, i'm crying 😭💕"],
      overtake: ["📱 the drama!! {who} just passed {them}, honor rank **#{rank}** 👀🍿"]
    },
    "Akuma": {
      sign: ["Calculated. 🤓", "Data doesn't lie. 📊", "Efficiency confirmed. 💻", "Logged and archived. 💾"],
      welcome: ["💻 New member detected: {who}. Family strength +1. Welcome. 🤓"],
      almost: ["💻 Progress to **family level {lv}**: 95%+. Remaining: **{left} XP**. Estimated: soon, if you play. 📊"],
      ap500: ["💻 Data update: {who} has reached **500 activity**. Output: above family average. 📊", "🤓 {who}: **500 activity**. Projected end of day: impressive."],
      ap1000: ["💻 **1,000 activity** recorded for {who}. I ran the numbers twice. It's real. 📊", "🤓 Anomaly detected: {who} at **1,000 activity**. Not a bug. A feature."],
      level: ["💻 {who} → **level {lv}**. Progress to {next}: 0%. Starting now. 🤓", "📊 Level-up logged: {who}, **level {lv}**. Trend: upward."],
      rush: ["💻 {who}: **+{n} levels** in one day. Statistically unusual. Personally: respect. 🤓"],
      streak: ["📊 {who}: **{k} days in a row** at 100+. Variance: zero. Beautiful. 🤓"],
      record: ["💻 Family record overwritten: **{ap} AP** by {who}. Previous value archived. 💾"],
      eve: ["💻 Reset in **{time}** ({reset}). Members below the 100 threshold:"],
      overtake: ["📊 Ranking update: {who} > {them}. Honor rank **#{rank}**. 🤓"],
      boost: ["💻 Buff active: **+{pct}% {name}** until {until}. Expected gains: significant. 📊"]
    },
    "Cookie": {
      sign: ["This one's on the house. 🍸", "The bar's open, as always. 🥃", "I'll keep your glass cold. 🍸", "Last call's a long way off. 🥃"],
      welcome: ["🍸 Welcome to the bar, {who}. First drink's on the house. Make yourself comfortable."],
      reset: ["🍸 Bar's open, folks! New day, fresh drinks, ice is cold. First one's waiting for you.", "🥃 Wiped the counter, restocked the shelves. **New day.** Come get your drinks.", "🍸 *polishes a glass* ... New day. Your usual's ready. Don't make me drink it myself."],
      anniv: ["🥃 {who}, **{time}** at this bar. That makes you a regular. Your stool has your name on it now."],
      ap500: ["🍸 {who} hit **500 activity**. Pour that one a drink, it's on me.", "🥃 **500 activity**, {who}. You're working harder than my ice machine."],
      ap1000: ["🍸 **1,000 activity**, {who}?! That's a top-shelf day. The bottle's on the house.", "🥃 {who} did **1,000 activity**. Thirty years behind this bar, never seen that."],
      level: ["🍸 **Level {lv}** for {who}! Grab a stool, the usual's coming.", "🥃 Cheers to {who}, **level {lv}**! I'll put it on the family tab."],
      rush: ["🍸 **+{n} levels** today, {who}. Slow down, you'll spill your drink."],
      streak: ["🥃 **{k} days in a row** at 100+, {who}. My most regular regular."],
      record: ["🍸 New record at the bar: **{ap} AP** by {who}. Ring the bell! 🔔"],
      don: ["🍸 {who} dropped **{gold} gold** in the family tip jar. Much obliged.", "🥃 **{gold} gold** from {who}. That's a lot of rounds. Thank you!"],
      eve: ["🍸 Last call in **{time}** (reset {reset}). Still haven't ordered their 100:"],
      eveAll: ["🍸 Everyone's had their 100 today. Drinks on the house! 🥃"]
    },
    "Carlos": {
      sign: ["I made some calls. 📞", "I got a guy for everything. 📞", "Don't call me, I'll call you. 📞", "Business is good. 💼"],
      welcome: ["📞 Yeah, the new one's here. Welcome to the family, {who}. You need anything, I got a guy."],
      reset: ["📞 Just got the call: **new day**. Drinks are fresh, I made sure of it. Go grab them.", "💼 New day, new business. The drinks are restocked, I got a guy. Go.", "📞 Reset's done. Fresh drinks at the bar. Don't ask how I got them."],
      ap500: ["📞 Just got off the phone. Word is {who} has **500 activity** already. Good.", "💼 **500 activity** from {who}. That's the kind of work I like to hear about."],
      ap1000: ["📞 My phone hasn't stopped ringing. Everyone's asking about {who} and that **1,000 activity**.", "💼 {who}: **1,000 activity**. I got a guy who'd pay to know how."],
      level: ["📞 Yeah, yeah, hold on. {who} just hit **level {lv}**. I'll call you back.", "💼 {who} is **level {lv}**. I'll let the right people know."],
      rush: ["📞 **+{n} levels** today for {who}. I made a few calls. Nobody believes me."],
      streak: ["💼 **{k} days in a row** at 100+, {who}. Reliable. In my business that's worth gold."],
      record: ["📞 Stop the presses. **{ap} AP** from {who}. New family record. Already made some calls."],
      don: ["📞 {who} sent **{gold} gold** for the family. I'll make sure it gets where it needs to go.", "💼 **{gold} gold** from {who}. Clean, quick, no questions. Grazie."]
    },
    "Katara": {
      sign: ["...I was watching. 🥷", "Nobody saw me. 🥷", "Stay sharp. 🗡️", "... 🥷"],
      welcome: ["🥷 ... {who}. Welcome. I'll be watching. In a friendly way."],
      ap500: ["🥷 ... **500 activity**. {who}. Noted.", "🗡️ {who}. **500 activity**. Quietly impressive."],
      ap1000: ["🥷 ... {who}. **1,000 activity**. I don't say this often. Well done.", "🗡️ **1,000**. {who}. I was in the shadows the whole time. I saw everything."],
      level: ["🥷 {who}. **Level {lv}**. Good.", "🗡️ ... **level {lv}**, {who}. Stronger now. Keep going."],
      rush: ["🥷 **+{n} levels**. {who} moved fast today. Faster than me. Almost."],
      streak: ["🥷 **{k} days**. No misses. {who} has discipline."],
      record: ["🗡️ ... **{ap} AP**. {who}. New record. I'll be watching the next one too."],
      eve: ["🥷 ... **{time}** until the reset ({reset}). I know who's still under 100:"],
      overtake: ["🥷 {who} passed {them} in silence. Honor rank **#{rank}**."]
    },
    "Mr. Woo": {
      sign: ["Very good business. 💰", "Mr. Woo is pleased. 🍵", "The books are balanced. 🧮"],
      don: ["🧮 Mr. Woo counted it twice: **{gold} gold** from {who}. Very good business.", "💰 {who}, **{gold} gold**. Very generous. Mr. Woo bows deeply. 🙇", "🍵 **{gold} gold** received from {who}. The family's ledger smiles today."]
    },
    "Agatha": { sign: ["Nobody touches the family. 🛡️", "Gear up. No excuses. 🛡️", "I don't lose. Neither do you. 🗡️", "Be ready, or be useless. 🛡️"] },
    "Little Joe": { sign: ["Heh. 💪", "Little Joe is ready. 💪", "They're gonna regret this. 👊", "Somebody hold my coat. 👊"] },
    "Old Man": { sign: ["The family comes first. Always.", "Remember who you are.", "Keep your friends close.", "Handle it quietly."] }
  };
  // The character the next post of a kind ("Family" or "Money") comes from, picked when its first line is written and
  // handed to dress() with the text. own: one of their own lines was used, so the sign-off is less needed.
  var speakers = {};
  function speaker(kind) { return speakers[kind] || (speakers[kind] = { name: say("as" + kind), own: false }); }
  // A line from LINES[key], or from the coming post's character's own lines for it (see PERSONA).
  function say(key, vars) {
    var pk = PERSONA_KEY[key];
    if (pk) {
      var sp = speaker(PERSONA_KIND[key] || "Family"), own = PERSONA[sp.name] && PERSONA[sp.name][pk];
      if (own && Math.random() < OWN_CHANCE) { sp.own = true; return pickLine("p:" + sp.name + ":" + pk, own, vars); }
    }
    return pickLine(key, LINES[key], vars);
  }
  // A line from a pool, with no recent repeats: about two thirds of the pool has to go by before a line can come back.
  function pickLine(key, pool, vars) {
    var seen = {}, text;
    try { seen = JSON.parse(localStorage.getItem("syn-lines")) || {}; } catch (e) {}
    var recent = (seen[key] || []).filter(function (i) { return i < pool.length; }), open = pool.map(function (x, i) { return i; }).filter(function (i) { return recent.indexOf(i) < 0; });
    if (!open.length) { open = pool.map(function (x, i) { return i; }); }
    var pick = open[Math.floor(Math.random() * open.length)], keep = Math.floor(pool.length * 2 / 3);
    seen[key] = keep ? recent.concat([pick]).slice(-keep) : [];
    try { localStorage.setItem("syn-lines", JSON.stringify(seen)); } catch (e) {}
    text = pool[pick];
    Object.keys(vars || {}).forEach(function (k) { text = text.split("{" + k + "}").join(vars[k]); });
    return text;
  }
  // A family chat post with a changing bot name and, some of the time, as a coloured card instead of plain text.
  // Pings don't work inside a card, so the linked people are mentioned above it.
  function dress(who, text, users) {
    var sp = speaker(who), sign = PERSONA[sp.name] && PERSONA[sp.name].sign;
    delete speakers[who];
    if (sign && Math.random() < (sp.own ? 0.25 : 0.65)) { text += "\n-# " + pickLine("sign:" + sp.name, sign); }
    var msg = shout(text, users);
    msg.as = sp.name;
    if (Math.random() < CARD_CHANCE) {
      msg.content = (users || []).map(function (u) { return "<@" + u + ">"; }).join(" ");
      msg.embeds = [{ description: text.slice(0, 4000), color: CARD_COLORS[Math.floor(Math.random() * CARD_COLORS.length)] }];
    }
    return msg;
  }
  // Posts are bundled per channel (webhook + bot name): everything that comes up while the channel is busy goes out as one
  // message once nothing new has arrived for a while, so opening the game in the morning doesn't flood Discord.
  // Catch-up posts (from the first 10 minutes after the game was opened) don't ping people by name; role pings
  // (@family for upcoming wars) stay. Edits (msgId) and test buttons (now) go out at once.
  var STARTED = Date.now(), CATCHUP = 10 * 60 * 1000, QUIET_START = 60 * 1000, QUIET = 15 * 1000, MAX_HOLD = 5 * 60 * 1000;
  var queues = {};
  function post(url, payload, msgId, now) {
    if (msgId || now) { return sendNow(url, msgId ? payload : bundle([payload], false)[0], msgId); }
    var key = url + "|" + (payload.username || ""), q = queues[key] = queues[key] || { url: url, items: [], first: Date.now(), timer: null };
    return new Promise(function (resolve, reject) {
      q.items.push({ payload: payload, resolve: resolve, reject: reject });
      clearTimeout(q.timer);
      var quiet = Date.now() - STARTED < CATCHUP ? QUIET_START : QUIET;
      q.timer = setTimeout(function () { flush(key); }, Math.max(0, Math.min(quiet, q.first + MAX_HOLD - Date.now())));
    });
  }
  function flush(key) {
    var q = queues[key];
    delete queues[key];
    var msgs = bundle(q.items.map(function (i) { return i.payload; }), q.first - STARTED < CATCHUP), result = null;
    msgs.reduce(function (p, m) { return p.then(function () { return sendNow(q.url, m).then(function (r) { result = r; }); }); }, Promise.resolve())
      .then(function () { q.items.forEach(function (i) { i.resolve(result); }); }, function (e) { q.items.forEach(function (i) { i.reject(e); }); });
  }
  // Joins payloads into as few Discord messages as fit: 2,000 characters of text, 10 embeds and ~6,000 characters of embeds each.
  function bundle(list, catchUp) {
    var out = [], cur = null;
    list.forEach(function (p) {
      var c = catchUp && p.pingsOnly && !p.keepPings ? "" : p.content || "", e = p.embeds || [], am = p.allowed_mentions || {}, size = JSON.stringify(e).length; // no pings then, so no bare mentions
      if (!cur || cur.content.length + c.length + 2 > 2000 || cur.embeds.length + e.length > 10 || cur.size + size > 5500) {
        cur = { username: p.username, as: p.as, posts: 0, content: "", embeds: [], size: 0, parse: [], roles: [], users: [] };
        out.push(cur);
      }
      cur.posts++;
      // A post from another character than the message's own says who's talking.
      if (p.as && p.as !== cur.as) {
        if (e.length) { e = e.map(function (x) { return Object.assign({ author: { name: p.as, icon_url: FACES[p.as] ? FACE_URL + FACES[p.as] + ".png" : undefined } }, x); }); }
        else if (c) { c = "**" + p.as + ":** " + c; }
      }
      if (p.pingsOnly) { c = c.split(" ").filter(function (x) { return cur.content.indexOf(x) < 0; }).join(" "); } // already mentioned in this message
      if (c) { cur.content += (cur.content ? "\n\n" : "") + c; }
      cur.embeds = cur.embeds.concat(e); cur.size += size;
      ["parse", "roles", "users"].forEach(function (k) {
        if (k === "users" && catchUp && !p.keepPings) { return; } // names still show, they just don't ping
        (am[k] || []).forEach(function (v) { if (cur[k].indexOf(v) < 0) { cur[k].push(v); } });
      });
    });
    return out.map(function (m) {
      var msg = { username: m.as || m.username, allowed_mentions: { parse: m.parse, roles: m.roles, users: m.users.slice(0, 100) } };
      if (m.content) { msg.content = m.content.slice(0, 2000); }
      if (m.embeds.length) { msg.embeds = m.embeds; }
      return msg;
    });
  }
  // Posts come from the game's characters, with their picture (avatars/ on the repo's GitHub Pages). A post under one of the
  // plain bot names gets a character for its channel: family chat (and the Family Panel channel), war alerts or leadership chat. The leaderboard keeps its own name.
  var FACES = { "Old Man": "old_man", "Cookie": "cookie", "Agatha": "agatha", "Sean": "sean", "Vincenzo": "vincenzo", "Velvet Kiss": "velvet_kiss",
    "Dwayne": "dwayne", "José": "jose", "Isabel": "isabel", "Carlos": "carlos", "Little Joe": "little_joe", "Mihn": "mihn", "Amaya": "amaya",
    "Akuma": "akuma", "Mr. Woo": "mr_woo", "Katara": "katara" };
  var FACE_URL = "https://albidzn.github.io/syndicate-tools/avatars/";
  function face(payload, url) {
    var name = payload.username, s = load();
    var pool = FACES[name] ? "" : name === "Syndicate Wars" ? "asWar" : url === s.lvHook || url === s.panelHook || name === "Syndicate Family Panel" ? "asFamily" : name === "Syndicate Activity" ? "asLead" : "";
    if (pool) { name = say(pool); }
    if (!FACES[name]) { return payload; }
    var out = Object.assign({}, payload, { username: name, avatar_url: FACE_URL + FACES[name] + ".png" }), sign = PERSONA[name] && PERSONA[name].sign;
    // War room and leadership posts in plain text get their character's sign-off now and then (cards and the daily report don't).
    if ((pool === "asWar" || pool === "asLead") && sign && typeof out.content === "string" && out.content && !(out.embeds && out.embeds.length) && Math.random() < 0.5) {
      out.content = (out.content + "\n-# " + pickLine("sign:" + name, sign)).slice(0, 2000);
    }
    return out;
  }
  // Sends one message (or, with msgId, edits one this webhook posted earlier) and resolves with Discord's copy of it.
  function sendNow(url, payload, msgId) {
    if (!msgId) { payload = face(payload, url); }
    return fetch(msgId ? url + "/messages/" + msgId : url + "?wait=true", { method: msgId ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) })
      .then(function (r) {
        if (!r.ok) {
          return r.text().then(function (t) {
            var e = new Error(r.status === 404 ? (msgId ? "the message is gone" : "Discord doesn't know this webhook (deleted?)") : "Discord said " + r.status + " " + t.slice(0, 80));
            e.status = r.status; throw e;
          });
        }
        return r.json().catch(function () { return null; });
      });
  }

  // Levels gained today: compared with the levels last seen before the reset (or, failing that, the first ones seen after it).
  // Stored as { day: {key, levels: {id: level}, from}, seen: {at, levels} }.
  function trackDay(list, at) {
    var mid = dayStart(Date.now()), today = dayKey(mid), s = load(), cur = {}, changed = false;
    if (at < mid) { return; } // still yesterday's numbers in the cache
    list.forEach(function (m) { cur[m.id] = m.level; });
    if (!s.day || s.day.key !== today) {
      var prev = s.seen && s.seen.at < mid && s.seen.at >= mid - 864e5 ? s.seen : null;
      s.day = { key: today, levels: prev ? prev.levels : cur, from: prev ? prev.at : at };
      changed = true;
    }
    list.forEach(function (m) { if (!(m.id in s.day.levels)) { s.day.levels[m.id] = m.level; changed = true; } });
    if (!s.seen || s.seen.at !== at) { s.seen = { at: at, levels: cur }; changed = true; }
    if (changed) { save(s); }
  }
  function gainsToday(s) {
    return s.day && s.day.key === dayKey(dayStart(Date.now())) ? s.day.levels : null;
  }

  // Daily history for streaks, the weekly summary and the leaderboard: s.hist = {"YYYY-MM-DD": {id: {n: name, ap, lv, g}}}.
  // A day is written once its points are final (the morning after); level and gold are the first ones seen after it ended.
  var DAY = 864e5, HOUR = 3600000, HIST_DAYS = 70;
  function recordHistory() {
    var mid = dayStart(Date.now());
    if (!last || last.at < mid + GRACE) { return; }
    var s = load(), day = dayKey(mid - 1), had = s.hist && s.hist[day], rec = {};
    members(last.fam).forEach(function (m) {
      var was = had && had[m.id];
      // Someone who came back since that day started: the game restarted their counter, so the points saved before stay if higher.
      var ap = m.backAt && m.backAt >= mid - DAY && was ? Math.max(+was.ap || 0, m.yesterday) : m.yesterday;
      rec[m.id] = { n: m.name, ap: ap, lv: was ? was.lv : m.level, g: was ? was.g : m.gold };
    });
    if (had && JSON.stringify(had) === JSON.stringify(rec)) { return; }
    s.hist = s.hist || {};
    s.hist[day] = rec;
    var oldest = dayKey(mid - HIST_DAYS * DAY);
    Object.keys(s.hist).forEach(function (k) { if (k < oldest) { delete s.hist[k]; } });
    ensureRecords(s);
    addRecordDay(s, day, rec, mid);
    save(s);
  }

  // Records for the leaderboard, kept apart from the 70-day history so they never expire:
  // s.records = {best: {id: {name, ap, day}} each member's best single day, fam: {ap, day} best family total,
  // streak: {id, name, n} longest run at 100+, wars: {won, lost}, mvps: {id: {name, n}}}. Counted since the script was installed.
  function ensureRecords(s) {
    if (s.records) { return s.records; }
    s.records = { best: {}, fam: null, streak: null, wars: { won: 0, lost: 0 }, mvps: {} };
    var h = s.hist || {};
    Object.keys(h).sort().forEach(function (k) { addRecordDay(s, k, h[k], null); }); // backfill from the history saved so far
    return s.records;
  }
  function addRecordDay(s, day, rec, upTo) {
    var r = s.records, total = 0;
    r.best = r.best || {};
    Object.keys(rec).forEach(function (id) {
      total += rec[id].ap;
      var b = r.best[id];
      if (rec[id].ap > 0 && (!b || rec[id].ap > b.ap || b.day === day)) { r.best[id] = { name: rec[id].n, ap: rec[id].ap, day: day }; }
    });
    if (!r.fam || total > r.fam.ap) { r.fam = { ap: total, day: day }; }
    if (upTo) {
      Object.keys(rec).forEach(function (id) {
        var n = fullStreak(s, id, upTo);
        if (n && (!r.streak || n > r.streak.n)) { r.streak = { id: id, name: rec[id].n, n: n }; }
      });
    }
  }
  // A new family starts the history and the records over. The game reset everyone on 27 Nov 2026 (new characters with new
  // ids, a new family), so the first time a version with this runs, days before then move out too. s.famId = the family
  // they count for. The old days and records go to their own storage key (OLD_KEY), so they don't slow down every load(),
  // and into the backup file.
  var GAME_RESET = "2026-11-27", OLD_BASE = KEY + "-old";
  function oldKey() { return MEMBER ? acctKey(OLD_BASE) : OLD_BASE; }
  function newSeason() {
    if (!last || !last.fam || last.fam.id == null) { return; }
    var s = load(), id = String(last.fam.id), h = s.hist || {};
    if (s.famId === id) { return; }
    var gone = Object.keys(h).filter(function (k) { return s.famId || k < GAME_RESET; });
    if (gone.length || s.famId) {
      var old = { until: dayKey(Date.now()), famId: s.famId || null, hist: {}, records: s.records || null };
      gone.forEach(function (k) { old.hist[k] = h[k]; delete h[k]; });
      try { if (oldKey()) localStorage.setItem(oldKey(), JSON.stringify(old)); } catch (e) {}
      s.hist = h;
      ["records", "recordSaid", "rankSeen", "overTier", "overSaid", "memHonor", "memHonorAt"].forEach(function (k) { delete s[k]; });
      ensureRecords(s);
      boardNext = 0;
    }
    s.famId = id;
    save(s);
  }
  // The reset also started the game's war and treasury ids over, so new wars and donations got ids the script had already
  // handled on the old server, and it stayed quiet about them. Once (s.idsFrom = GAME_RESET): the war notes start over from
  // the family's current war list (wars already over count as done, a war still ahead gets announced), old attendance and
  // war notes move to OLD_KEY, the war log keeps what it learned under "old-" ids, and donations of the last day get thanked.
  // Then once more (s.idsMore = GAME_RESET), for the player ids: the victory/defeat screen's war notes start over the same way;
  // recruit history, invites, recruit and Discord messages and join times from before the reset are dropped (an old player's
  // note could hide a new player with the same id); Discord links and away days of ids no longer in the family move to OLD_KEY.
  function newIds() {
    if (!last || !last.fam || !last.fam.private) { return; }
    var s = load();
    if (s.idsFrom === GAME_RESET && s.idsMore === GAME_RESET) { return; }
    var now = Date.now(), wars = {}, old = null, done = {};
    try { old = JSON.parse(localStorage.getItem(oldKey() || "") || "null"); } catch (e) {}
    old = old || { until: dayKey(now) };
    var stash = function (k, v) { if (v && old[k] === undefined) { old[k] = v; } };
    warsOf(last.fam).forEach(function (w) {
      wars[w.id] = w.status !== "preparing" ? { announced: true, result: true, debrief: true } : startOf(w) > now ? {} : { announced: true };
      if (w.status === "finished") { done[w.id] = 1; }
    });
    if (s.idsFrom !== GAME_RESET) {
      ["wars", "warFought", "attend", "voiceSaid"].forEach(function (k) { stash(k, s[k]); });
      s.wars = wars; s.warsInit = true;
      (s.warLog || []).forEach(function (e) { if (String(e.id).indexOf("old-") !== 0) { e.id = "old-" + e.id; } });
      ["warFought", "attend", "attendFilled", "attendHp", "voiceSaid"].forEach(function (k) { delete s[k]; });
      if (s.donSeen != null) { s.donSeen = 0; } // a first install keeps its quiet first look
      s.idsFrom = GAME_RESET;
    }
    if (s.idsMore !== GAME_RESET) {
      var since = Date.parse(GAME_RESET), here = {}, gone = { links: {}, away: {} };
      members(last.fam).forEach(function (m) { here[m.id] = true; });
      if (s.fxWars) { stash("fxWars", s.fxWars); s.fxWars = done; }
      if (s.recruitHist) { Object.keys(s.recruitHist).forEach(function (id) { var h = s.recruitHist[id]; if (!h || !h.first || !(h.first.at >= since)) { delete s.recruitHist[id]; } }); }
      ["invited", "messaged", "dcAsked"].forEach(function (k) {
        var o = s[k]; if (!o) { return; }
        Object.keys(o).forEach(function (id) { if (!o[id] || !(o[id].at >= since)) { delete o[id]; } });
      });
      if (s.joinSeen) { Object.keys(s.joinSeen).forEach(function (id) { if (!(s.joinSeen[id] >= since)) { delete s.joinSeen[id]; } }); }
      ["links", "away"].forEach(function (k) {
        var o = s[k]; if (!o) { return; }
        Object.keys(o).forEach(function (id) { if (!here[id]) { gone[k][id] = o[id]; delete o[id]; } });
        if (Object.keys(gone[k]).length) { stash(k, gone[k]); }
      });
      s.idsMore = GAME_RESET;
    }
    try { if (oldKey()) localStorage.setItem(oldKey(), JSON.stringify(old)); } catch (e) {}
    save(s);
  }
  // Days in a row at 0 points, counting back from the day before `upTo` (a day start). A day without data ends the run.
  function idleDays(s, id, upTo) {
    var n = 0;
    for (var t = upTo - DAY; ; t -= DAY) {
      var r = s.hist && s.hist[dayKey(t)];
      if (!r || !r[id] || r[id].ap > 0) { return n; }
      n++;
    }
  }
  function idleAll(s, list, upTo) {
    var o = {};
    list.forEach(function (m) { o[m.id] = idleDays(s, m.id, upTo); });
    return o;
  }
  // Game weeks run Monday to Sunday in game days (00:00 UTC).
  function weekStart(t) { var d = dayStart(t); return d - ((new Date(d).getUTCDay() + 6) % 7) * DAY; }
  function shortDay(t) { return new Date(t).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }); }
  function medal(i) { return ["🥇", "🥈", "🥉"][i] || "`" + (i < 9 ? " " : "") + (i + 1) + ".`"; }

  // Weekly summary for `days` game days starting at `from`: totals, days at 100, levels and gold over the week.
  function buildWeekly(s, from, days, famName) {
    var keys = [], h = s.hist || {};
    for (var i = 0; i < days; i++) { keys.push(dayKey(from + i * DAY)); }
    var recorded = keys.filter(function (k) { return h[k]; });
    if (!recorded.length) { return null; }
    var before = h[dayKey(from - DAY)], ids = {};
    if (last) { members(last.fam).forEach(function (m) { ids[m.id] = m.name; }); }
    else { recorded.forEach(function (k) { Object.keys(h[k]).forEach(function (id) { ids[id] = h[k][id].n; }); }); }
    var rows = Object.keys(ids).map(function (id) {
      var r = { id: id, name: ids[id], total: 0, seen: 0, full: 0, first: before && before[id], lastRec: null };
      recorded.forEach(function (k) {
        var d = h[k][id];
        if (!d) { return; }
        r.total += d.ap; r.seen++; if (d.ap >= FULL) { r.full++; }
        if (!r.first) { r.first = d; }
        r.lastRec = d;
      });
      r.levels = r.first && r.lastRec ? r.lastRec.lv - r.first.lv : 0;
      r.gold = r.first && r.lastRec ? r.lastRec.g - r.first.g : 0;
      return r;
    }).filter(function (r) { return r.seen; });
    rows.sort(function (a, b) { return b.total - a.total || b.full - a.full; });
    var total = 0, levels = 0, gold = 0;
    var lines = rows.map(function (r, i) {
      total += r.total; levels += Math.max(0, r.levels); gold += Math.max(0, r.gold);
      return medal(i) + " **" + md(r.name) + "** — " + r.total.toLocaleString("en-US") + " AP · " + r.full + "/" + r.seen + " days at 100"
        + (r.levels > 0 ? " · +" + r.levels + " Lv" : "") + (r.gold > 0 ? " · 🪙 +" + r.gold : "");
    });
    var weak = rows.filter(function (r) { return r.full * 2 < r.seen; }).map(function (r) { return md(r.name) + " (" + r.full + "/" + r.seen + ")"; });
    var idle = rows.map(function (r) { return { r: r, n: idleDays(s, r.id, from + days * DAY) }; }).filter(function (x) { return x.n >= 3; })
      .map(function (x) { return md(x.r.name) + " (" + x.n + " days)"; });
    if (weak.length || idle.length) { lines.push(""); }
    if (weak.length) { lines.push("⚠️ **Under 100 on most days:** " + weak.join(", ")); }
    if (idle.length) { lines.push("💤 **No activity lately:** " + idle.join(", ")); }
    var partial = days < 7;
    return {
      username: "Syndicate Activity",
      allowed_mentions: { parse: [] },
      embeds: [{
        title: "📅 " + (famName || "Family") + " · " + (partial ? "this week so far" : "weekly summary"),
        description: lines.join("\n"),
        color: 0xffbf30,
        footer: { text: shortDay(from) + " – " + shortDay(from + (days - 1) * DAY) + " · data for " + recorded.length + " of " + days + " days"
          + " · total " + total.toLocaleString("en-US") + " AP · +" + levels + " levels · 🪙 +" + gold },
        timestamp: new Date().toISOString()
      }]
    };
  }
  function sendWeekly(manual) {
    var s = load(), mid = dayStart(Date.now()), ws = weekStart(mid), from = ws - 7 * DAY, days = 7;
    if (!s.webhook || sending) { return; }
    // By hand during the week: the week so far. Otherwise (and on Mondays): the week that just ended.
    if (manual && mid > ws) { from = ws; days = (mid - ws) / DAY; }
    var payload = buildWeekly(s, from, days, last && last.fam.name);
    if (!payload) { if (manual) { alert("There's no saved activity for that week yet. The history starts with the first day after installing."); } return; }
    sending = true; error = ""; note = ""; redraw();
    post(s.webhook, payload).then(function () {
      var now = load(); if (days === 7) { now.weekSent = dayKey(from); } delete now.weekLock; save(now);
      note = manual ? "Weekly summary sent." : "";
    }, function (e) {
      var now = load(); delete now.weekLock; save(now);
      error = String(e && e.message || e); retryAt = Date.now() + RETRY;
    }).then(function () { sending = false; redraw(); });
  }
  // The weekly summary goes out right after the first daily report of a new week (normally Monday morning).
  function autoWeekly() {
    var s = load(), mid = dayStart(Date.now()), prev = weekStart(mid) - 7 * DAY;
    if (!s.webhook || sending || !last || Date.now() < retryAt || s.weekSent === dayKey(prev)) { return; }
    if (s.sentDay !== dayKey(mid - 1)) { return; }
    var any = false;
    for (var i = 0; i < 7; i++) { if (s.hist && s.hist[dayKey(prev + i * DAY)]) { any = true; } }
    if (!any) { return; }
    if (s.weekLock && Date.now() - s.weekLock < 60000) { return; }
    s.weekLock = Date.now(); save(s);
    sendWeekly(false);
  }

  // Level milestones: a congratulation in the family chat (its own webhook) when someone reaches level 10, 20, 30, …
  // s.lvSeen = {id: last level seen}. Starts quietly: levels reached before it was switched on aren't announced.
  var STEP = 10;
  var lvBusy = false, lvError = "", lvRetryAt = 0;
  // Members linked to their Discord account (s.links = {member id: Discord user id}) get pinged by name;
  // their user id is added to `users`, the only accounts the message may ping.
  function who(s, m, users) {
    var uid = s.links && s.links[m.id];
    if (uid && users.indexOf(uid) < 0) { users.push(uid); }
    return uid ? "<@" + uid + "> (**" + md(m.name) + "**)" : "**" + md(m.name) + "**";
  }
  function milestoneLine(s, m, lv, users) {
    return say(lv % 50 === 0 ? "levelBig" : lv <= 30 ? "levelLow" : lv <= 70 ? "levelMid" : "levelHigh", { who: who(s, m, users), lv: lv, next: lv + STEP });
  }
  function checkMilestones() {
    var s = load();
    if (!s.lvHook || !last || lvBusy || Date.now() < lvRetryAt) { return; }
    var list = members(last.fam), seen = s.lvSeen, before = {}, ups = [], changed = false;
    if (!seen) { s.lvSeen = {}; list.forEach(function (m) { s.lvSeen[m.id] = m.level; }); save(s); return; }
    list.forEach(function (m) {
      var was = seen[m.id];
      if (was === m.level) { return; }
      changed = true; before[m.id] = was; seen[m.id] = m.level;
      var top = Math.floor(m.level / STEP) * STEP;
      if (was != null && m.level > was && top > was && top >= STEP) { ups.push({ m: m, lv: top }); } // new members start quietly
    });
    if (!changed) { return; }
    save(s); // saved before posting so a second game tab doesn't post it too
    if (!ups.length) { return; }
    lvBusy = true;
    var users = [];
    var lines = ups.map(function (u) { return milestoneLine(s, u.m, u.lv, users); });
    post(s.lvHook, dress("Family", lines.join("\n\n"), users)).then(function () { lvError = ""; }, function (e) {
      // Put the old levels back so the same milestone is tried again later.
      var now = load(); ups.forEach(function (u) { if (now.lvSeen) { now.lvSeen[u.m.id] = before[u.m.id]; } }); save(now);
      lvError = String(e && e.message || e); lvRetryAt = Date.now() + RETRY;
    }).then(function () { lvBusy = false; redraw(); });
  }

  // Activity milestones: a shout-out in the family chat (same webhook and links as the level-ups) when someone
  // reaches 500 or 1,000 points in one game day, louder the higher it goes.
  // s.apHit = {day, ids: {id: highest mark announced that day}}. The very first run stays quiet about marks already reached.
  var AP_MARKS = [500, 1000];
  var apBusy = false, apError = "", apRetryAt = 0;
  function activityLine(s, m, mark, users) {
    return say("ap" + mark, { who: who(s, m, users) });
  }
  function checkActivity() {
    var s = load(), mid = dayStart(Date.now()), day = dayKey(mid);
    if (!s.lvHook || !last || apBusy || Date.now() < apRetryAt || last.at < mid) { return; } // no stale numbers from before the reset
    var quiet = !s.apHit, hits = [], before = {}, changed = false;
    if (!s.apHit || s.apHit.day !== day) { s.apHit = { day: day, ids: {} }; changed = true; }
    members(last.fam).forEach(function (m) {
      var top = 0, had = s.apHit.ids[m.id] || 0;
      AP_MARKS.forEach(function (k) { if (m.today >= k) { top = k; } });
      if (top <= had) { return; }
      before[m.id] = had; s.apHit.ids[m.id] = top; changed = true;
      if (!quiet) { hits.push({ m: m, mark: top }); } // only the highest new mark, if several were passed since the last look
    });
    if (changed) { save(s); } // saved before posting so a second game tab doesn't post it too
    if (!hits.length) { return; }
    apBusy = true;
    var users = [];
    hits.sort(function (a, b) { return a.mark - b.mark; });
    var text = hits.map(function (h) { return activityLine(s, h.m, h.mark, users); }).join("\n\n");
    post(s.lvHook, dress("Family", text, users)).then(function () { apError = ""; }, function (e) {
      var now = load();
      if (now.apHit && now.apHit.day === day) { hits.forEach(function (h) { now.apHit.ids[h.m.id] = before[h.m.id]; }); save(now); }
      apError = String(e && e.message || e); apRetryAt = Date.now() + RETRY;
    }).then(function () { apBusy = false; redraw(); });
  }

  // Posts for the features below go through here: one at a time per feature, a retry pause after a failure,
  // and `undo` to put the "already posted" marks back when Discord refuses.
  var busy = {}, fails = {}, retryOf = {};
  function canPost(name) { return !busy[name] && Date.now() >= (retryOf[name] || 0); }
  function postFor(name, url, payload, undo) {
    busy[name] = true;
    return post(url, payload).then(function () { delete fails[name]; }, function (e) {
      if (undo) { undo(); }
      fails[name] = String(e && e.message || e); retryOf[name] = Date.now() + RETRY;
    }).then(function () { busy[name] = false; redraw(); });
  }
  function shout(text, users) { return { username: "Syndicate Activity", allowed_mentions: { parse: [], users: users || [] }, content: text.slice(0, 2000) }; }

  // Level rush: a shout-out in the family chat when someone gains 3 levels in one game day, and a louder one at 5
  // (counted like "levels today" in the panel). Only the highest new mark is posted if both were passed since the last look.
  // s.lvRush = {day, ids: {id: highest mark announced that day}}. The very first run stays quiet about gains already made.
  var RUSH_MARKS = [3, 5];
  function checkLevelRush() {
    var s = load(), mid = dayStart(Date.now()), day = dayKey(mid), base = gainsToday(s);
    if (!s.lvHook || !last || !canPost("rush") || last.at < mid || !base) { return; }
    var quiet = !s.lvRush, hits = [], before = {}, changed = false;
    if (!s.lvRush || s.lvRush.day !== day) { s.lvRush = { day: day, ids: {} }; changed = true; }
    members(last.fam).forEach(function (m) {
      var n = base[m.id] == null ? 0 : m.level - base[m.id], top = 0, had = s.lvRush.ids[m.id] || 0;
      RUSH_MARKS.forEach(function (k) { if (n >= k) { top = k; } });
      if (top <= had) { return; }
      before[m.id] = had; s.lvRush.ids[m.id] = top; changed = true;
      if (!quiet) { hits.push({ m: m, n: n, mark: top }); }
    });
    if (changed) { save(s); } // saved before posting so a second game tab doesn't post it too
    if (!hits.length) { return; }
    var users = [];
    var text = hits.map(function (h) { return say("rush" + h.mark, { who: who(s, h.m, users), n: h.n }); }).join("\n\n");
    postFor("rush", s.lvHook, dress("Family", text, users), function () {
      var now = load();
      if (now.lvRush && now.lvRush.day === day) { hits.forEach(function (h) { now.lvRush.ids[h.m.id] = before[h.m.id]; }); save(now); }
    });
  }

  // 100+ streaks: a shout-out in the family chat at 7, 14, 30, 60 and 100 days in a row at 100 points or more.
  // Checked once the finished day is in the history. s.streakSaid = {id: {start, k}}: the run (by its first day) and the highest mark posted.
  var STREAK_MARKS = [7, 14, 30, 60, 100];
  function fullStreak(s, id, upTo) {
    var n = 0;
    for (var t = upTo - DAY; ; t -= DAY) {
      var r = s.hist && s.hist[dayKey(t)];
      if (!r || !r[id] || r[id].ap < FULL) { return n; }
      n++;
    }
  }
  function checkStreaks() {
    var s = load(), mid = dayStart(Date.now());
    if (!s.lvHook || !last || !canPost("streak") || !(s.hist && s.hist[dayKey(mid - DAY)])) { return; }
    var said = s.streakSaid = s.streakSaid || {}, before = {}, hits = [];
    members(last.fam).forEach(function (m) {
      var n = fullStreak(s, m.id, mid), k = 0, start = dayKey(mid - n * DAY), was = said[m.id];
      STREAK_MARKS.forEach(function (x) { if (n >= x) { k = x; } });
      if (!k || was && was.start === start && was.k >= k) { return; }
      before[m.id] = was; said[m.id] = { start: start, k: k }; hits.push({ m: m, k: k });
    });
    if (!hits.length) { return; }
    save(s);
    var users = [];
    var text = hits.map(function (h) { return say("streak" + h.k, { who: who(s, h.m, users), k: h.k }); }).join("\n\n");
    postFor("streak", s.lvHook, dress("Family", text, users), function () {
      var now = load(); hits.forEach(function (h) { if (before[h.m.id]) { now.streakSaid[h.m.id] = before[h.m.id]; } else { delete now.streakSaid[h.m.id]; } }); save(now);
    });
  }

  // Family level: progress for the leaderboard, and a celebration in the family chat when it goes up. s.famLv = last level seen.
  function famProgress(fam) {
    if (typeof fam.level !== "number") { return null; }
    var max = fam.nextLevelXp == null, span = (fam.nextLevelXp || 0) - (fam.levelXp || 0);
    var pct = max ? 100 : span > 0 ? Math.max(0, Math.min(99, Math.floor(100 * (fam.xp - fam.levelXp) / span))) : 0;
    return { level: fam.level, pct: pct, max: max };
  }
  function progressLine(fam) {
    var p = famProgress(fam);
    if (!p) { return ""; }
    var n = Math.round(p.pct / 10), eta = famEta(load(), fam);
    return "🏰 **Family level " + p.level + "**" + (p.max ? " · max level" : " · " + new Array(n + 1).join("▰") + new Array(11 - n).join("▱") + " " + p.pct + "% to level " + (p.level + 1) + (eta ? " · about " + etaWords(eta.ms) : ""));
  }
  // Time to the next family level. The game doesn't say what family XP comes from, so it's measured: s.famXp keeps the family's XP
  // every half hour for a week, and the pace is the change since the oldest of those. Until there are 6 hours of that, the average
  // AP per day from the history stands in, assuming 1 AP is 1 XP, and is marked as a rough estimate.
  var FAM_XP_EVERY = 30 * 60000, FAM_XP_KEEP = 7 * 864e5, FAM_XP_MIN = 6 * 36e5;
  function trackFamXp() {
    var fam = last && last.fam;
    if (!fam || typeof fam.xp !== "number") { return; }
    var s = load(), log = s.famXp || [], now = Date.now(), end = log[log.length - 1];
    if (end && now - end.t < FAM_XP_EVERY) { return; }
    s.famXp = log.filter(function (x) { return now - x.t <= FAM_XP_KEEP; }).concat([{ t: now, xp: fam.xp }]);
    save(s);
  }
  function famEta(s, fam) {
    if (typeof fam.xp !== "number" || fam.nextLevelXp == null) { return null; }
    var left = fam.nextLevelXp - fam.xp, now = Date.now(), first = (s.famXp || []).filter(function (x) { return now - x.t <= FAM_XP_KEEP; })[0];
    if (left <= 0) { return null; }
    if (first && now - first.t >= FAM_XP_MIN && fam.xp > first.xp) {
      var rate = (fam.xp - first.xp) / (now - first.t);
      return { left: left, ms: left / rate, perDay: rate * 864e5, how: now - first.t >= 864e5 ? "measured" : "early", since: first.t };
    }
    // Finished days only: today isn't over.
    var h = s.hist || {}, mid = Math.floor(now / 864e5) * 864e5, totals = [];
    for (var i = 1; i <= 7; i++) {
      var r = h[new Date(mid - i * 864e5).toISOString().slice(0, 10)];
      if (r) { totals.push(Object.keys(r).reduce(function (a, id) { return a + (r[id].ap || 0); }, 0)); }
    }
    if (!totals.length) { return null; }
    var avg = totals.reduce(function (a, v) { return a + v; }, 0) / totals.length;
    return avg > 0 ? { left: left, ms: left / avg * 864e5, perDay: avg, how: "rough", days: totals.length } : null;
  }
  function etaWords(ms) {
    var h = ms / 36e5;
    return h >= 48 ? Math.round(h / 24) + " days" : h >= 2 ? Math.round(h) + " hours" : "1 hour";
  }
  function famEtaHtml(s, fam) {
    if (typeof fam.level !== "number") { return ""; }
    if (fam.nextLevelXp == null) { return "<div class='lvline'>🏰 Family level <b>" + fam.level + "</b> · max level</div>"; }
    var eta = famEta(s, fam), to = fam.level + 1;
    if (!eta) { return "<div class='lvline' title='Starts showing a time after a day of history, or 6 hours of watching the family XP.'>🏰 Level <b>" + fam.level + "</b> → " + to + (typeof fam.xp === "number" ? " · <b>" + Math.max(0, fam.nextLevelXp - fam.xp).toLocaleString("en-US") + "</b> XP to go" : "") + "</div>"; }
    var tip = eta.how === "rough" ? "Rough: assumes 1 AP is 1 XP, from an average of " + Math.round(eta.perDay).toLocaleString("en-US") + " AP a day over the last " + eta.days + " day" + (eta.days === 1 ? "" : "s") + ". It switches to the real XP gain after 6 hours of watching it."
      : "The family gained about " + Math.round(eta.perDay).toLocaleString("en-US") + " XP a day since " + new Date(eta.since).toLocaleString([], { weekday: "short", hour: "2-digit", minute: "2-digit" }) + (eta.how === "early" ? ". Under a day of data so far, so this still swings with the time of day." : ".");
    return "<div class='lvline' title='" + esc(tip) + "'>🏰 Level <b>" + fam.level + "</b> → " + to + " · <b>" + eta.left.toLocaleString("en-US") + "</b> XP to go · about <b>" + leftText(eta.ms) + "</b>" + (eta.how === "measured" ? "" : " <span class='idle'>(rough)</span>") + "</div>";
  }
  function checkFamilyLevel() {
    var s = load(), lv = last && last.fam.level;
    if (!s.lvHook || typeof lv !== "number" || !canPost("famlv")) { return; }
    if (s.famLv == null || lv < s.famLv) { s.famLv = lv; save(s); return; } // first look stays quiet
    if (lv === s.famLv) { return; }
    var was = s.famLv; s.famLv = lv; save(s);
    var eta = famEta(s, last.fam);
    postFor("famlv", s.lvHook, dress("Family", say("famLevel", { fam: md(last.fam.name || "The family"), lv: lv }) + (eta ? "\n-# Next up: level " + (lv + 1) + " in about " + etaWords(eta.ms) : "")),
      function () { var now = load(); now.famLv = was; save(now); });
  }

  // Monthly awards in the family chat, the first time the game is open in a new month (game days, 00:00 UTC).
  // Needs at least a week of history for that month, otherwise the month is skipped. s.monthSent = "YYYY-MM".
  var AWARD_MIN_DAYS = 7;
  function monthStart(t) { var d = new Date(dayStart(t)); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1); }
  function monthLabel(t) { return new Date(t).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }); }
  function buildAwards(s, from, to, partial) {
    var h = s.hist || {}, keys = [], ids = {}, users = [];
    for (var t = from; t < to; t += DAY) { keys.push(dayKey(t)); }
    var recorded = keys.filter(function (k) { return h[k]; });
    if (!recorded.length) { return null; }
    var before = h[dayKey(from - DAY)];
    (last ? members(last.fam) : []).forEach(function (m) { ids[m.id] = m; });
    var rows = Object.keys(ids).map(function (id) {
      var r = { m: ids[id], total: 0, full: 0, best: 0, run: 0, first: before && before[id], lastRec: null };
      keys.forEach(function (k) {
        var d = h[k] && h[k][id];
        if (!d) { r.run = 0; return; }
        r.total += d.ap;
        if (d.ap >= FULL) { r.full++; r.run++; r.best = Math.max(r.best, r.run); } else { r.run = 0; }
        if (!r.first) { r.first = d; }
        r.lastRec = d;
      });
      r.levels = r.first && r.lastRec ? r.lastRec.lv - r.first.lv : 0;
      r.gold = r.first && r.lastRec ? r.lastRec.g - r.first.g : 0;
      return r;
    }).filter(function (r) { return r.lastRec; });
    function top(key, min, unit, count) {
      var list = rows.filter(function (r) { return r[key] >= min; }).sort(function (a, b) { return b[key] - a[key]; }).slice(0, count);
      return list.length ? list.map(function (r, i) { return (count > 1 ? medal(i) + " " : "") + who(s, r.m, users) + " — " + r[key].toLocaleString("en-US") + unit; }).join("\n") : "Nobody yet.";
    }
    var text = (partial ? "🏅 **Monthly awards so far · " + monthLabel(from) + "** 🏅" : say("awardsHead", { month: monthLabel(from) })) + "\n\n"
      + "🏆 **Most active**\n" + top("total", 1, " AP", 3) + "\n\n"
      + "✅ **Most days at 100+**\n" + top("full", 1, " days", 1) + "\n\n"
      + "🔥 **Longest 100+ streak**\n" + top("best", 2, " days in a row", 1) + "\n\n"
      + "📈 **Most levels gained**\n" + top("levels", 1, " levels", 1) + "\n\n"
      + "🪙 **Top donor**\n" + top("gold", 1, " gold", 1) + "\n\n"
      + "-# Based on " + recorded.length + " of " + keys.length + " days. " + say("awardsEnd");
    return { text: text, users: users, days: recorded.length };
  }
  function sendAwards(manual) {
    var s = load(), mid = dayStart(Date.now()), ms = monthStart(mid), from = monthStart(ms - DAY), to = ms;
    if (!s.lvHook || !last || !canPost("month")) { return; }
    if (manual) { from = ms; to = mid; if (to <= from) { alert("The month just started. There's nothing to show yet."); return; } }
    var a = buildAwards(s, from, to, manual);
    if (!a) { if (manual) { alert("There's no saved activity for this month yet."); } return; }
    if (!manual) { s.monthSent = monthKey(from); save(s); if (a.days < AWARD_MIN_DAYS) { return; } }
    postFor("month", s.lvHook, dress("Family", a.text, a.users), manual ? null : function () { var now = load(); delete now.monthSent; save(now); });
  }
  function monthKey(t) { return new Date(t).toISOString().slice(0, 7); }
  function autoMonthly() {
    var s = load(), mid = dayStart(Date.now()), prev = monthKey(monthStart(mid) - DAY);
    if (!s.lvHook || !last || last.at < mid + GRACE || s.monthSent === prev || !canPost("month")) { return; } // fresh numbers: last month's final day is saved
    sendAwards(false);
  }

  // Instant alerts in the leadership chat (the daily report's webhook): who joined, who left, and who just reached
  // 3 days in a row at 0 points (once per idle run). s.roster = {id: name}; s.idleSaid = {id: first idle day}.
  var IDLE_ALERT = 3;
  function checkRoster() {
    var s = load(), mid = dayStart(Date.now());
    if (!s.webhook || !last || !canPost("alerts")) { return; }
    var list = members(last.fam), now = {}, lines = [], changed = false;
    list.forEach(function (m) { now[m.id] = m.name; });
    if (!s.roster) { s.roster = now; save(s); return; } // first look stays quiet
    var oldRoster = s.roster, oldIdle = JSON.parse(JSON.stringify(s.idleSaid || {}));
    list.forEach(function (m) {
      if (oldRoster[m.id]) { return; }
      lines.push(m.backAt ? "↩️ **" + md(m.name) + "** came back to the family (level " + m.level + (m.backAt - m.goneAt > 60000 ? ", gone " + span(m.backAt - m.goneAt) : "") + "). Their history and stats carry on."
        : "➕ **" + md(m.name) + "** joined the family (level " + m.level + ").");
      s.joinSeen = s.joinSeen || {}; s.joinSeen[m.id] = Date.now(); changed = true; // for the war attendance, if the game doesn't say
    });
    Object.keys(oldRoster).forEach(function (id) { if (!(id in now)) { lines.push("➖ **" + md(oldRoster[id]) + "** left the family."); } });
    if (JSON.stringify(oldRoster) !== JSON.stringify(now)) { s.roster = now; changed = true; }
    s.idleSaid = s.idleSaid || {};
    list.forEach(function (m) {
      var n = idleDays(s, m.id, mid), start = dayKey(mid - n * DAY);
      if (n < IDLE_ALERT || s.idleSaid[m.id] === start || awayUntil(s, m.id)) { return; }
      s.idleSaid[m.id] = start; changed = true;
      // Linked members show as their Discord name, without a ping.
      lines.push("💤 " + who(s, m, []) + " has had **0 activity for " + n + " days in a row** (since " + shortDay(mid - n * DAY) + ").");
    });
    if (changed) { save(s); }
    if (!lines.length) { return; }
    postFor("alerts", s.webhook, shout("🔔 **Family update**\n" + lines.join("\n")), function () {
      var back = load(); back.roster = oldRoster; back.idleSaid = oldIdle; save(back);
    });
  }

  // Welcome in the family chat for every new member, from a random character (and a short welcome back for a rejoin).
  // Keeps its own list of members seen (s.welcomed = {id: 1}), so it works without the leadership chat. The first look stays quiet.
  function checkWelcome() {
    var s = load();
    if (!s.lvHook || !last || !canPost("welcome")) { return; }
    var list = members(last.fam), seen = s.welcomed, fresh = [];
    if (!seen) { s.welcomed = {}; list.forEach(function (m) { s.welcomed[m.id] = 1; }); save(s); return; }
    list.forEach(function (m) { if (!seen[m.id]) { seen[m.id] = 1; fresh.push(m); } });
    if (!fresh.length) { return; }
    save(s);
    var users = [];
    var text = fresh.map(function (m) { return say(m.backAt ? "welcomeBack" : "welcome", { who: who(s, m, users) }); }).join("\n\n");
    postFor("welcome", s.lvHook, dress("Family", text, users), function () { var n = load(); fresh.forEach(function (m) { delete n.welcomed[m.id]; }); save(n); });
  }

  // Backup: everything this script (and the Mission Reader) keeps in this browser, as one file to download and load back.
  function backupData() {
    var data = { app: "syndicate-tools", version: VERSION, savedAt: new Date().toISOString(), activity: load() };
    try { data.missionReader = JSON.parse(localStorage.getItem("mr-reader") || "null"); } catch (e) {}
    try { var old = JSON.parse(localStorage.getItem(oldKey() || "") || "null"); if (old) { data.oldServer = old; } } catch (e) {}
    return data;
  }
  function downloadBackup() {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(backupData())], { type: "application/json" }));
    a.download = "syndicate-tools-backup-" + dayKey(Date.now()) + ".json";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function restoreBackup() {
    var inp = document.createElement("input");
    inp.type = "file"; inp.accept = ".json,application/json";
    inp.onchange = function () {
      var f = inp.files && inp.files[0];
      if (!f) { return; }
      var rd = new FileReader();
      rd.onload = function () {
        var b;
        try { b = JSON.parse(rd.result); } catch (e) { b = null; }
        if (!b || b.app !== "syndicate-tools" || !b.activity) { alert("That file isn't a Syndicate tools backup."); return; }
        if (!confirm("Replace the settings and history on this PC with the backup from " + new Date(b.savedAt).toLocaleString() + "?")) { return; }
        save(b.activity);
        if (b.missionReader) { try { localStorage.setItem("mr-reader", JSON.stringify(b.missionReader)); } catch (e) {} }
        pos = load().pos || null; showSetup = false; redraw();
        alert("Backup restored.");
      };
      rd.readAsText(f);
    };
    inp.click();
  }

  // Daily backup into a folder the leader picks once ("Choose backup folder" in Discord settings; the browser's folder access).
  // Once a game day, after yesterday's history is written, it saves syndicate-tools-backup-YYYY-MM-DD.json there and keeps
  // the newest 30. The folder's handle lives in IndexedDB, since localStorage can't hold it. When the browser wants the
  // permission confirmed again (after a restart, unless "Allow on every visit" was chosen), the panel shows a button for it:
  // the browser only asks after a click. backupState: "" (no folder) · "granted" · "prompt" (waiting for that click) · "error".
  var BACKUP_KEEP = 30, BACKUP_NAME = /^syndicate-tools-backup-\d{4}-\d{2}-\d{2}\.json$/;
  var folder = null, folderLoaded = false, backupState = "", backupError = "", backupBusy = false, backupCheckAt = 0;
  function idb(mode, fn) {
    return new Promise(function (res, rej) {
      var open = indexedDB.open("syn-activity", 1);
      open.onupgradeneeded = function () { open.result.createObjectStore("kv"); };
      open.onerror = function () { rej(open.error); };
      open.onsuccess = function () {
        try {
          var tx = open.result.transaction("kv", mode), req = fn(tx.objectStore("kv"));
          tx.oncomplete = function () { open.result.close(); res(req.result); };
          tx.onerror = function () { open.result.close(); rej(tx.error); };
        } catch (e) { open.result.close(); rej(e); }
      };
    });
  }
  function loadFolder() {
    if (folderLoaded || !window.indexedDB) { return Promise.resolve(folder); }
    return idb("readonly", function (st) { return st.get("backupDir"); }).then(function (h) { folder = h || null; folderLoaded = true; return folder; });
  }
  function chooseFolder() {
    if (!window.showDirectoryPicker) { alert("This browser can't save into a folder. Use \"Download backup\" instead."); return; }
    window.showDirectoryPicker({ id: "syn-backup", mode: "readwrite" }).then(function (h) {
      folder = h; folderLoaded = true;
      return idb("readwrite", function (st) { return st.put(h, "backupDir"); }).then(writeBackup);
    }).catch(function (e) { if (e && e.name !== "AbortError") { alert("Couldn't use that folder: " + (e.message || e)); } }).then(redraw);
  }
  function allowFolder() {
    if (!folder) { return; }
    folder.requestPermission({ mode: "readwrite" }).then(function (p) { backupState = p; return p === "granted" ? writeBackup() : null; })
      .catch(function (e) { backupState = "error"; backupError = String(e && e.message || e); }).then(redraw);
  }
  function writeBackup() {
    var name = "syndicate-tools-backup-" + dayKey(Date.now()) + ".json";
    return folder.getFileHandle(name, { create: true }).then(function (f) { return f.createWritable(); }).then(function (w) {
      return w.write(JSON.stringify(backupData())).then(function () { return w.close(); });
    }).then(function () {
      var s = load(); s.backupDay = dayKey(dayStart(Date.now())); s.backupAt = Date.now(); s.backupFolder = folder.name; save(s);
      backupState = "granted"; backupError = "";
      return pruneBackups();
    }, function (e) { backupState = "error"; backupError = String(e && e.message || e); });
  }
  function pruneBackups() {
    var names = [], it = folder.keys();
    function next() { return it.next().then(function (r) { if (r.done) { return; } if (BACKUP_NAME.test(r.value)) { names.push(r.value); } return next(); }); }
    return next().then(function () {
      names.sort();
      return Promise.all(names.slice(0, Math.max(0, names.length - BACKUP_KEEP)).map(function (n) { return folder.removeEntry(n); }));
    }).catch(function () {});
  }
  function autoBackup() {
    var s = load(), mid = dayStart(Date.now());
    if (!folderLoaded && !backupBusy && window.indexedDB) { // so the settings can show the folder before the day's backup is due
      backupBusy = true;
      loadFolder().catch(function () { folderLoaded = true; }).then(function () { backupBusy = false; redraw(); });
      return;
    }
    if (backupBusy || s.backupDay === dayKey(mid) || !last || last.at < mid + GRACE || Date.now() < backupCheckAt) { return; }
    backupBusy = true; backupCheckAt = Date.now() + 60000;
    loadFolder().then(function (h) {
      if (!h) { backupState = ""; return; }
      return h.queryPermission({ mode: "readwrite" }).then(function (p) {
        var was = backupState; backupState = p;
        if (p === "granted") { return writeBackup(); }
        if (was !== p) { redraw(); }
      });
    }).catch(function (e) { backupState = "error"; backupError = String(e && e.message || e); })
      .then(function () { backupBusy = false; });
  }
  function backupHtml(s) {
    var at = s.backupAt ? new Date(s.backupAt).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "";
    return "<div style='margin-top:10px'><b>Daily backup to a folder</b>"
      + "<div style='font-size:11.5px;color:var(--muted)'>" + (s.backupFolder && folder
        ? "Saving to the folder <b>" + esc(s.backupFolder) + "</b> once a day" + (at ? ", last on " + esc(at) : "") + ". The newest " + BACKUP_KEEP + " are kept."
        : "Once a day, a backup file is saved into a folder you pick on this PC (the newest " + BACKUP_KEEP + " are kept).")
      + (backupState === "error" ? " <span style='color:#ff8a8a'>Last try failed: " + esc(backupError) + "</span>" : "") + "</div>"
      + "<div class='row' style='margin-top:4px'><button type='button' data-pickfolder>" + (folder ? "Change folder" : "Choose backup folder") + "</button>"
      + (folder ? "<button type='button' data-backupnow>Save a backup now</button>" : "") + "</div></div>";
  }

  // Leaderboard: one Discord message on its own webhook, edited in place every few minutes while the game is open.
  // Activity this week (finished days from the history plus today so far), today, and all-time gold donated.
  var BOARD_EVERY = 5 * 60 * 1000;
  var boardBusy = false, boardError = "", boardNext = 0;
  // The "Records" block: best single days (today's live numbers count too), streaks at 100+, the family's best day,
  // wars won/lost with the most MVPs, and last week's #1. list = members with .today.
  function recordsField(s, list) {
    var r = s.records || { best: {}, fam: null, streak: null, wars: { won: 0, lost: 0 }, mvps: {} }, mid = dayStart(Date.now()), today = dayKey(mid), lines = [];
    var dayOf = function (d) { return d.live ? "today" : shortDay(Date.parse(d.day)); };
    // Each member's personal best, with today's live points if they're higher.
    var bestOf = {};
    Object.keys(r.best || {}).forEach(function (id) { bestOf[id] = r.best[id]; });
    list.forEach(function (m) { if (m.today > 0 && (!bestOf[m.id] || m.today > bestOf[m.id].ap)) { bestOf[m.id] = { name: m.name, ap: m.today, day: today, live: true }; } });
    var days = Object.keys(bestOf).map(function (id) { return bestOf[id]; }).sort(function (a, b) { return b.ap - a.ap; }).slice(0, 3);
    if (days.length) {
      lines.push("👑 **Best day:** **" + md(days[0].name) + "** — " + days[0].ap.toLocaleString("en-US") + " AP (" + dayOf(days[0]) + ")"
        + days.slice(1).map(function (d, i) { return " · " + ["🥈", "🥉"][i] + " " + md(d.name) + " " + d.ap.toLocaleString("en-US"); }).join(""));
    }
    var now = list.map(function (m) { return { m: m, n: fullStreak(s, m.id, mid) + (m.today >= FULL ? 1 : 0) }; }).sort(function (a, b) { return b.n - a.n; })[0];
    var ever = r.streak && (!now || r.streak.n > now.n) ? r.streak : null;
    if (now && now.n >= 2 || ever) {
      lines.push("🔥 **Streaks at 100+:** " + (now && now.n >= 2 ? md(now.m.name) + " " + now.n + " days (now)" : "nobody on a run right now")
        + (ever ? " · best ever: " + md(ever.name) + " " + ever.n + " days" : now && now.n >= 2 ? " · the record!" : ""));
    }
    var todayTotal = list.reduce(function (a, m) { return a + m.today; }, 0);
    if (r.fam || todayTotal) {
      var famBest = r.fam && r.fam.ap >= todayTotal ? r.fam : { ap: todayTotal, live: true };
      lines.push("🏰 **Family best day:** " + famBest.ap.toLocaleString("en-US") + " AP (" + dayOf(famBest) + ")" + (famBest.live ? "" : " · today so far: " + todayTotal.toLocaleString("en-US")));
    }
    var top = Object.keys(r.mvps).map(function (k) { return r.mvps[k]; }).sort(function (a, b) { return b.n - a.n; })[0];
    if (r.wars.won || r.wars.lost || top) {
      lines.push("⚔️ **Wars:** " + r.wars.won + " won · " + r.wars.lost + " lost" + (top ? " · most MVPs: " + md(top.name) + " ×" + top.n : ""));
    }
    var ws = weekStart(mid), sums = {}, names = {};
    for (var t = ws - 7 * DAY; t < ws; t += DAY) {
      var rec = s.hist && s.hist[dayKey(t)];
      if (rec) { Object.keys(rec).forEach(function (id) { sums[id] = (sums[id] || 0) + rec[id].ap; names[id] = rec[id].n; }); }
    }
    var wk = Object.keys(sums).sort(function (a, b) { return sums[b] - sums[a]; })[0];
    if (wk && sums[wk] > 0) { lines.push("📅 **Last week's #1:** " + md(names[wk]) + " — " + sums[wk].toLocaleString("en-US") + " AP"); }
    var ranks = Object.keys(r.rank || {}).map(function (id) { return r.rank[id]; }).sort(function (a, b) { return a.pos - b.pos; }).slice(0, 3);
    if (ranks.length) {
      lines.push("🎖️ **Best honor rank:** **" + md(ranks[0].name) + "** #" + ranks[0].pos.toLocaleString("en-US") + " (" + (ranks[0].day === today ? "today" : shortDay(Date.parse(ranks[0].day))) + ")"
        + ranks.slice(1).map(function (b, i) { return " · " + ["🥈", "🥉"][i] + " " + md(b.name) + " #" + b.pos.toLocaleString("en-US"); }).join(""));
    }
    var hons = Object.keys(r.honor || {}).map(function (id) { return r.honor[id]; }).sort(function (a, b) { return b.h - a.h; });
    if (hons.length) {
      var hb = hons[0], now = s.memHonor || {}, inFam = {}, lead = null;
      list.forEach(function (m) { inFam[m.id] = m; if (now[m.id] > 0 && (!lead || now[m.id] > now[lead.id])) { lead = m; } });
      var recId = Object.keys(r.honor).filter(function (id) { return r.honor[id] === hb; })[0];
      lines.push("💎 **Most honor:** **" + md(hb.name) + "** " + hb.h.toLocaleString("en-US") + " (" + (hb.day === today ? "today" : shortDay(Date.parse(hb.day))) + ")"
        + (lead && lead.id !== recId ? " · now: " + md(lead.name) + " " + now[lead.id].toLocaleString("en-US") : ""));
    }
    var first = Object.keys(s.hist || {}).sort()[0];
    if (!lines.length) { return null; }
    return { name: "🏆 Records", value: (lines.join("\n") + (first ? "\n-# Counted since " + shortDay(Date.parse(first)) : "")).slice(0, 1024), inline: false };
  }
  // A shout-out in the family chat the first time each day someone beats the best single day ever.
  // Waits for a week of history, so the first few days don't set a "record" every morning. s.recordSaid = {day, id, ap}.
  var RECORD_MIN_DAYS = 7;
  function checkRecord() {
    var s = load(), mid = dayStart(Date.now()), day = dayKey(mid);
    if (!s.lvHook || !last || last.at < mid || !canPost("record")) { return; }
    if (!s.records) { ensureRecords(s); save(s); }
    var r = s.records;
    var holder = Object.keys(r.best || {}).map(function (id) { return r.best[id]; }).sort(function (a, b) { return b.ap - a.ap; })[0];
    if (Object.keys(s.hist || {}).length < RECORD_MIN_DAYS || !holder || s.recordSaid && s.recordSaid.day === day) { return; }
    var lead = members(last.fam).sort(function (a, b) { return b.today - a.today; })[0];
    if (!lead || lead.today <= holder.ap) { return; }
    s.recordSaid = { day: day, id: lead.id, ap: lead.today }; save(s);
    var users = [];
    postFor("record", s.lvHook, dress("Family", say("record", { who: who(s, lead, users), ap: lead.today.toLocaleString("en-US") }) + "\n"
      + "-# Old record: " + md(holder.name) + " with " + holder.ap.toLocaleString("en-US") + " AP on " + shortDay(Date.parse(holder.day)), users),
      function () { var n = load(); delete n.recordSaid; save(n); });
  }
  // Honor rank news in the family chat, only for the big moments: a new family #1, someone passing 3 or more members at once, and a
  // member's first time in the game's top 100, 50, 25, 10 or 3. Names show without a ping. Each pair counts once per direction per
  // day, and besides a new #1 there are at most 2 at a time and 3 a day. s.overtakes === false switches it off (Discord settings); the ranks are still
  // followed then, so switching it on doesn't post old news. s.rankSeen = {id: place}; s.overTier = {id: best tier}; s.overSaid = {day, n, pairs}.
  var OVER_POSTS = 2, OVER_DAY = 3, OVER_JUMP = 3, OVER_TIERS = [100, 50, 25, 10, 3];
  function checkOvertakes() {
    var s = load(), day = dayKey(Date.now());
    if (!s.lvHook || !last || !canPost("overtake")) { return; }
    var list = members(last.fam).filter(function (m) { return m.pos > 0; }), now = {}, seen = s.rankSeen, changed = !seen;
    list.forEach(function (m) { now[m.id] = m.pos; if (!seen || seen[m.id] !== m.pos) { changed = true; } });
    if (!changed) { return; }
    s.rankSeen = now;
    var tierWas = s.overTier, tiers = s.overTier = Object.assign({}, tierWas), newTier = {};
    list.forEach(function (m) {
      var t = OVER_TIERS.filter(function (x) { return m.pos <= x; }).pop();
      if (!t || tiers[m.id] && tiers[m.id] <= t) { return; }
      if (tierWas && seen && seen[m.id]) { newTier[m.id] = t; } // the first look, and new members, start quietly
      tiers[m.id] = t;
    });
    if (!seen || s.overtakes === false) { save(s); return; }
    var was = s.overSaid, said = was && was.day === day ? was : { day: day, n: 0, pairs: {} }, best = Math.min.apply(null, list.map(function (m) { return seen[m.id] || Infinity; }));
    var bestNow = Math.min.apply(null, list.map(function (m) { return m.pos; })), hits = [];
    list.forEach(function (a) {
      var passed = !seen[a.id] ? [] : list.filter(function (b) { return b.id !== a.id && seen[b.id] && seen[a.id] > seen[b.id] && a.pos < b.pos && !said.pairs[a.id + "|" + b.id]; });
      var top = a.pos === bestNow && passed.some(function (b) { return seen[b.id] === best; }), tier = newTier[a.id];
      if (!top && !tier && passed.length < OVER_JUMP) { return; }
      passed.forEach(function (b) { said.pairs[a.id + "|" + b.id] = 1; });
      passed.sort(function (x, y) { return x.pos - y.pos; });
      hits.push({ m: a, passed: passed, top: top, tier: tier, jump: passed.length >= OVER_JUMP });
    });
    hits.sort(function (x, y) { return y.top - x.top || (x.tier || 1e9) - (y.tier || 1e9) || y.passed.length - x.passed.length; });
    var others = hits.filter(function (h) { return !h.top; }).slice(0, Math.max(0, Math.min(OVER_POSTS, OVER_DAY - said.n)));
    hits = hits.filter(function (h) { return h.top; }).concat(others);
    said.n += others.length; s.overSaid = said;
    save(s); // saved before posting so a second game tab doesn't post it too
    if (!hits.length) { return; }
    var text = hits.map(function (h) {
      if (!h.top && !h.jump) { return say("honorTier", { who: who(s, h.m, []), tier: h.tier, rank: h.m.pos }); }
      var first = h.top ? h.passed.filter(function (b) { return seen[b.id] === best; })[0] : h.passed[0], rest = h.passed.filter(function (b) { return b !== first; });
      return say(h.top ? "overtakeTop" : "overtake", { who: who(s, h.m, []), them: who(s, first, []), rank: h.m.pos })
        + (rest.length ? "\n-# Also passed: " + rest.map(function (b) { return md(b.name); }).join(", ") : "");
    }).join("\n\n");
    postFor("overtake", s.lvHook, dress("Family", text), function () {
      var n = load(); n.rankSeen = seen; if (tierWas) { n.overTier = tierWas; } else { delete n.overTier; } if (was) { n.overSaid = was; } else { delete n.overSaid; } save(n);
    });
  }
  function buildBoard(s, fam) {
    var list = members(fam), mid = dayStart(Date.now()), ws = weekStart(mid);
    list.forEach(function (m) {
      m.week = m.today;
      for (var t = ws; t < mid; t += DAY) { var r = s.hist && s.hist[dayKey(t)]; if (r && r[m.id]) { m.week += r[m.id].ap; } }
    });
    function column(key, skipZero) {
      var rows = list.filter(function (m) { return !skipZero || m[key] > 0; }).sort(function (a, b) { return b[key] - a[key]; });
      return rows.length ? rows.map(function (m, i) { return medal(i) + " **" + md(m.name) + "** " + m[key].toLocaleString("en-US"); }).join("\n").slice(0, 1024) : "Nothing yet.";
    }
    function rankColumn() { // best (lowest) place in the game's ranking first
      var rows = list.filter(function (m) { return m.pos > 0; }).sort(function (a, b) { return a.pos - b.pos; });
      var out = ""; // whole lines only, within Discord's 1,024 characters a field
      rows.forEach(function (m, i) {
        var line = medal(i) + " **" + md(m.name) + "** #" + m.pos.toLocaleString("en-US");
        if (out.length + line.length + 1 <= 1024) { out += (out ? "\n" : "") + line; }
      });
      return out || "Nothing yet.";
    }
    return {
      username: "Syndicate Leaderboard",
      allowed_mentions: { parse: [] },
      embeds: [{
        title: "🏆 " + (fam.name || "Family") + " · leaderboard",
        description: progressLine(fam) || undefined,
        color: 0xffbf30,
        fields: [
          { name: "🔥 This week", value: column("week"), inline: true },
          { name: "⚡ Today", value: column("today"), inline: true },
          { name: "🎖️ Honor rank", value: rankColumn(), inline: true },
          { name: "🪙 Gold donated", value: column("gold", true), inline: true }
        ].concat(recordsField(s, list) || []),
        footer: { text: "Week = " + shortDay(ws) + " to Sunday · game days start 00:00 UTC (1 AM German time) · honor rank = place in the game's player ranking · gold = all time\nUpdates by itself while a leader has the game open." },
        timestamp: new Date().toISOString()
      }]
    };
  }
  // Each member's best place in the game's ranking ever seen: s.records.rank = {id: {name, pos, day}}.
  function trackRanks() {
    if (!last) { return; }
    var s = load(), r = ensureRecords(s), day = dayKey(Date.now()), changed = false;
    r.rank = r.rank || {};
    members(last.fam).forEach(function (m) {
      var b = r.rank[m.id];
      if (m.pos > 0 && (!b || m.pos < b.pos)) { r.rank[m.id] = { name: m.name, pos: m.pos, day: day }; changed = true; }
    });
    if (changed) { save(s); }
  }
  // Members' honor for the leaderboard. The family list only has each member's place in the ranking, so their honor comes
  // from the game's player search, one member at a time. Only on the PC posting the leaderboard, every 30 minutes.
  // s.memHonor = {member id: honor now}, s.memHonorAt = when the last round finished; the record is in s.records.honor.
  var HONOR_EVERY = 30 * 60 * 1000, honorRun = false;
  function refreshMemberHonor(s) {
    if (!s.boardHook || !last || honorRun || Date.now() - (s.memHonorAt || 0) < HONOR_EVERY) { return; }
    var list = members(last.fam).filter(function (m) { return m.pos > 0; }), got = {};
    if (!list.length) { return; }
    honorRun = true;
    playerRanking().then(function (fn) {
      return list.reduce(function (chain, m, i) {
        return chain.then(function () { return i ? wait(SCAN_GAP) : null; }).then(function () { return fn({ data: { search: m.name } }); }).then(function (d) {
          var hit = (d && d.players || []).filter(function (x) { return x.name === m.name; })[0];
          if (hit && +hit.honor >= 0) { got[m.id] = +hit.honor; }
        }, function () {});
      }, Promise.resolve());
    }).then(function () {
      var n = load();
      if (Object.keys(got).length) {
        n.memHonor = got; boardNext = 0;
        var rec = ensureRecords(n), day = dayKey(Date.now());
        rec.honor = rec.honor || {};
        list.forEach(function (m) { var h = got[m.id], b = rec.honor[m.id]; if (h > 0 && (!b || h > b.h)) { rec.honor[m.id] = { name: m.name, h: h, day: day }; } });
      }
      n.memHonorAt = Date.now(); save(n);
    }, function () { var n = load(); n.memHonorAt = Date.now(); save(n); }).then(function () { honorRun = false; });
  }
  function updateBoard() {
    trackRanks();
    var s = load();
    refreshMemberHonor(s);
    if (!s.boardHook || !last || boardBusy || Date.now() < boardNext) { return; }
    if (last.at < dayStart(Date.now())) { return; } // yesterday's numbers would show as today's
    var payload = buildBoard(s, last.fam), sig = JSON.stringify(payload.embeds[0].fields) + payload.embeds[0].description;
    boardNext = Date.now() + BOARD_EVERY;
    if (s.boardMsg && sig === s.boardSig) { return; }
    if (!s.boardMsg && s.boardLock && Date.now() - s.boardLock < 60000) { return; } // another tab is posting it
    if (!s.boardMsg) { s.boardLock = Date.now(); save(s); }
    boardBusy = true;
    post(s.boardHook, payload, s.boardMsg).then(function (msg) {
      var now = load();
      if (msg && msg.id) { now.boardMsg = msg.id; }
      now.boardSig = sig; now.boardAt = Date.now(); delete now.boardLock; save(now);
      boardError = "";
    }, function (e) {
      var now = load(); delete now.boardLock;
      // Someone deleted the leaderboard message: post a fresh one next round.
      if (e && e.status === 404 && now.boardMsg) { delete now.boardMsg; delete now.boardSig; boardNext = 0; }
      else { boardError = String(e && e.message || e); boardNext = Date.now() + RETRY; }
      save(now);
    }).then(function () { boardBusy = false; redraw(); });
  }

  var last = null, sending = false, retryAt = 0, error = "", note = "", closed = false, showSetup = false, showLinks = false, showPlanner = false, showRecruits = false, showRanks = false, showFams = false, showVol = false;
  var box = null, lastKey = "", lastPath = location.pathname;
  // Personal (missions) or Family. Arriving on the Godfather bar opens Personal, arriving on the Family tab opens Family.
  var BAR = "/game/godfather", DUELS = "/game/duel", GANGWAR = "/game/gangwar", startPath = location.pathname.replace(/\/+$/, "");
  var area = startPath === BAR || startPath === DUELS ? "personal" : "family", personalTab = startPath === DUELS ? "duels" : "missions";
  if (startPath === GANGWAR) { area = "personal"; personalTab = "gang"; }
  if (MEMBER) { area = "personal"; if (personalTab === "damage") { personalTab = "duels"; } }

  // Level and gold when a day ended, from its history: the first ones seen after it, not changed later. was = what to use otherwise.
  function atDayEnd(s, day, id, was) {
    var r = s.hist && s.hist[day] && s.hist[day][id];
    return r ? Object.assign({}, was, { level: r.lv, gold: r.g }) : was;
  }
  function send(manual) {
    var mid = dayStart(Date.now()), day = dayKey(mid - 1), s = load();
    if (!s.webhook || !last || sending) { return; }
    // Sending the same day again (by hand) repeats the first send: same earlier report, same levels, and the next report still starts where this one ended.
    var again = s.sentDay === day, base = again ? s.prev : s.base, list = members(last.fam);
    if (again) { list = list.map(function (m) { return atDayEnd(s, day, m.id, m); }); }
    else if (base) {
      var from = {}; // who was there comes from the last report, levels and gold from when its day ended
      Object.keys(base).forEach(function (id) { from[id] = atDayEnd(s, s.sentDay, id, base[id]); });
      base = from;
    }
    var payload = buildReport(last.fam.name, list, base || null, mid - 1, idleAll(s, list, mid));
    sending = true; error = ""; note = ""; redraw();
    post(s.webhook, payload).then(function () {
      var now = load();
      if (!again) { now.prev = base || null; now.base = snapshot(list); now.sentDay = day; }
      now.sentAt = Date.now(); delete now.lock;
      save(now);
      note = manual ? "Sent again." : "";
    }, function (e) {
      var now = load(); delete now.lock; save(now);
      error = String(e && e.message || e); retryAt = Date.now() + RETRY;
    }).then(function () { sending = false; redraw(); });
  }
  function autoSend() {
    var s = load(), mid = dayStart(Date.now()), day = dayKey(mid - 1);
    if (!s.webhook || sending || !last || s.sentDay === day || Date.now() < retryAt) { return; }
    if (last.at < mid + GRACE) { return; }
    if (s.lock && s.lock.day === day && Date.now() - s.lock.at < 60000) { return; } // another game tab is sending it
    s.lock = { day: day, at: Date.now() }; save(s);
    send(false);
  }

  // War alerts, posted to their own webhook: a new war (with a countdown Discord keeps up to date),
  // a reminder shortly before the battle while a game tab is open, and the result.
  // Wars come from family.private.wars: {id, status: preparing|finished|cancelled, attacker(Id), defender(Id), startsAt, winnerId}.
  // Stored as s.wars = {id: {announced, reminded, result}}.
  var REMIND = 15 * 60 * 1000;
  var warBusy = false, warError = "", warRetryAt = 0;
  function nameOf(x) { return typeof x === "string" ? x : x && x.name || "?"; }
  function startOf(w) { return new Date(w.startsAt).getTime(); }
  function warsOf(fam) { return fam.private && Array.isArray(fam.private.wars) ? fam.private.wars : []; }
  function warSide(fam, w) {
    var attack = w.attackerId === fam.id;
    return { attack: attack, foe: md(nameOf(attack ? w.defender : w.attacker)), t: Math.round(startOf(w) / 1000) };
  }
  // role: the Discord role ID to ping (e.g. @family) on new wars and reminders; results don't ping.
  // est: the strength estimate line for this war, if one could be made.
  // gear: the gear check for this alert, {g: record} or {why: reason} (see gearForAlert), or nothing.
  function warPost(fam, w, kind, role, est, gear) {
    var x = warSide(fam, w), side = x.attack ? "attack" : "defense", at = "<t:" + x.t + ":R>", g = gear && gear.g;
    var mention = role && kind !== "result" ? "<@&" + role + "> " : "";
    var msg = { username: "Syndicate Wars", allowed_mentions: { parse: [], roles: mention ? [role] : [] } };
    if (kind === "new") {
      msg.content = mention + (x.attack ? "⚔️ **War declared!** We attack **" + x.foe + "**. Battle " + at + "."
        : "🛡️ **We're under attack!** **" + x.foe + "** declared war on us. Battle " + at + ".");
      msg.embeds = [{
        title: x.attack ? "⚔️ Attack on " + x.foe : "🛡️ Defense against " + x.foe,
        description: "**Battle:** <t:" + x.t + ":F> (" + at + ")\nOpen the **Family** tab in the game and press **Register for " + side + "** before the battle starts."
          + (g ? "\n\n⚔️ " + gearWords(g) : "") + (est ? (g ? "\n" : "\n\n") + "📊 Levels only: " + est : "")
          + (g ? "\n-# The gear check plays the war out " + GEAR_SIMS + " times with everyone's real stats and gear, weakest fighters first like the game. Who registers decides the real fight, so every fighter counts!"
            : est ? "\n-# Estimate from member levels. Who registers decides the real fight, so every fighter counts!" : ""),
        color: x.attack ? 0xffbf30 : 0x4db2ff
      }];
    } else if (kind === "remind") {
      msg.content = mention + "⏰ Battle " + (x.attack ? "against **" + x.foe + "**" : "with **" + x.foe + "** (they attack us)") + " starts " + at
        + "! Last chance to **Register for " + side + "** on the Family tab."
        + (g ? "\n⚔️ " + gearWords(g) : gear && /^nobody/.test(gear.why || "") ? "\n📊 " + gear.why.charAt(0).toUpperCase() + gear.why.slice(1) + "." : "")
        + (est && !g ? "\n📊 " + est : "");
    } else {
      var won = w.winnerId === fam.id, cancelled = w.status === "cancelled";
      msg.content = cancelled ? "✖️ The war with **" + x.foe + "** was cancelled."
        : won ? "🏆 **Victory!** We beat **" + x.foe + "**" + (x.attack ? " in our attack." : " and held our ground.")
        : "💀 **Defeat.** **" + x.foe + "** beat us" + (x.attack ? " when we attacked." : " in their attack.");
      // The family news line about this war carries the rewards ("… one free drink for each eligible fighter …").
      var foe = nameOf(x.attack ? w.defender : w.attacker), news = (fam.private.events || []).filter(function (e) {
        return e && e.text && new Date(e.createdAt).getTime() >= startOf(w) && (cancelled ? /^The war was cancelled/.test(e.text) : e.text.indexOf(foe) >= 0 && / defeated /.test(e.text));
      }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); })[0];
      if (news) { msg.embeds = [{ description: md(news.text), color: cancelled ? 0x888888 : won ? 0x00cc00 : 0xcc0000 }]; }
    }
    return msg;
  }
  function checkWars() {
    var s = load();
    if (!s.warHook || !last || warBusy || Date.now() < warRetryAt) { return; }
    var fam = last.fam, wars = warsOf(fam), now = Date.now();
    if (!fam.private) { return; }
    s.wars = s.wars || {};
    // First run: wars that are already over are history, not news.
    if (!s.warsInit) {
      wars.forEach(function (w) { if (w.status !== "preparing") { s.wars[w.id] = { result: true }; } });
      s.warsInit = true; save(s);
    }
    for (var i = 0; i < wars.length; i++) {
      var w = wars[i], d = s.wars[w.id] || {}, start = startOf(w), kind = null;
      // Announced before strength was saved for wars (or the first try failed): load it now, at most every 30 minutes.
      if (w.status === "preparing" && d.announced && !d.est && !(now - (d.estTry || 0) < 30 * 60 * 1000)) {
        d.estTry = now; s.wars[w.id] = d; save(s); learnWar(w);
      }
      if (w.status === "preparing") {
        if (!d.announced) {
          if (start > now) { kind = "new"; } else { d.announced = true; s.wars[w.id] = d; save(s); learnWar(w); } // found too late to announce; still report the result
        } else if (!d.reminded && start > now && start - now <= REMIND) { kind = "remind"; }
      } else if ((w.status === "finished" || w.status === "cancelled") && d.announced && !d.result) { kind = "result"; }
      if (!kind) { continue; }
      // Mark it first so a second game tab doesn't post it too; undo if Discord refuses.
      var flag = kind === "new" ? "announced" : kind === "remind" ? "reminded" : "result";
      d[flag] = true; s.wars[w.id] = d; save(s);
      if (kind === "result" && w.status === "finished" && d.est) { logWar(d.est, w.winnerId === fam.id, w.attackerId === fam.id, w.id); }
      if (kind === "result" && w.status === "finished") { var rs = load(); countWar(rs, fam, w); save(rs); s = load(); d = s.wars[w.id]; }
      warBusy = true;
      // New wars first get a strength estimate against the other family (and keep it for learning from the result). New wars and
      // reminders also get the gear check: everyone who may fight for a new war, the registered fighters for the reminder.
      (kind === "new" ? learnWar(w) : Promise.resolve(d.est || null)).then((function (w, kind) {
        return function (est) {
          return kind === "result" ? { est: est } : gearForAlert(w, kind === "new").then(function (gear) { return { est: est, gear: gear }; });
        };
      })(w, kind)).then((function (w, kind, id, f) {
        return function (x) {
          var s2 = load(), est = x.est;
          return post(s2.warHook, warPost(fam, w, kind, s2.warRole, est && estimateText(s2, est.us, est.them), x.gear)).then(function () { warError = ""; }, function (e) {
            var now2 = load(); if (now2.wars && now2.wars[id]) { delete now2.wars[id][f]; save(now2); }
            warError = String(e && e.message || e); warRetryAt = Date.now() + RETRY;
          });
        };
      })(w, kind, w.id, flag)).then(function () { warBusy = false; redraw(); });
      return; // one post per round
    }
  }
  // Strength of both sides for a war, saved on the war (s.wars[id].est) so its result can teach the win estimate.
  function learnWar(w) {
    var fam = last.fam, foeId = w.attackerId === fam.id ? w.defenderId : w.attackerId;
    return familyById(foeId).then(function (foe) {
      if (!foe) { return null; }
      var est = { us: summary(fam).strength, them: summary(foe).strength }, s = load();
      if (s.wars && s.wars[w.id]) { s.wars[w.id].est = est; save(s); }
      return est;
    }).catch(function () { return null; });
  }
  // Adds a finished war to the planner's log (once per war id) and marks it on the war (s.wars[id].logged).
  function logWar(est, won, attack, id) {
    if (!est.us || !est.them) { return; }
    var s = load();
    s.warLog = s.warLog || [];
    if (s.wars && s.wars[id] && s.wars[id].logged || s.warLog.some(function (e) { return e.id === id; })) { return; }
    s.warLog = s.warLog.concat([{ id: id, r: est.us / est.them, won: won, attack: attack, at: Date.now() }]).slice(-100);
    if (s.wars && s.wars[id]) { s.wars[id].logged = true; }
    save(s);
  }
  // Catch-up for wars that finished without a saved strength (e.g. declared before v1.12): within 3 days of the end,
  // the other family's current levels are close enough, so the war is logged with those. One war per round,
  // a retry at most every 30 minutes if the other family couldn't be loaded.
  var LATE_LOG = 3 * DAY, lateBusy = false;
  function catchUpLog() {
    var s = load(), now = Date.now();
    if (lateBusy || !last || !last.fam.private || !s.wars) { return; }
    var fam = last.fam, w = warsOf(fam).filter(function (x) {
      var d = s.wars[x.id];
      return x.status === "finished" && d && d.result && !d.est && !d.logged && now - (d.lateTry || 0) > 30 * 60 * 1000
        && now - new Date(x.settledAt || x.startsAt).getTime() < LATE_LOG;
    })[0];
    if (!w) { return; }
    s.wars[w.id].lateTry = now; save(s);
    lateBusy = true;
    learnWar(w).then(function (est) {
      if (est) { logWar(est, w.winnerId === fam.id, w.attackerId === fam.id, w.id); }
    }).then(function () { lateBusy = false; redraw(); });
  }

  // ===== War planner =====
  // A war is a team fight between the fighters each side registers. Who registers isn't visible beforehand,
  // so every member counts. Health and damage both grow with level, so a member weighs level² (÷100 to keep numbers small).
  var WINDOW = 10, PAGE_SIZE = 8, SCAN_GAP = 700, LEARN_MIN = 10;
  function summary(fam) {
    var lv = (fam.members || []).map(function (m) { return +m.level || 0; }).sort(function (a, b) { return b - a; });
    var sum = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
    return {
      members: lv.length, avg: lv.length ? Math.round(sum(lv) / lv.length) : 0, top5: lv.length ? Math.round(sum(lv.slice(0, 5)) / Math.min(5, lv.length)) : 0,
      strength: Math.round(sum(lv.map(function (l) { return l * l; })) / 100)
    };
  }
  // Colour and word for a strength ratio, or for the learned win chance once there is one (c = percent or null).
  function rating(ratio, c) {
    if (c != null) { return c >= 65 ? ["🟢", "favorable"] : c >= 40 ? ["🟡", "close"] : ["🔴", "risky"]; }
    return ratio >= 1.3 ? ["🟢", "favorable"] : ratio >= 0.8 ? ["🟡", "close"] : ["🔴", "risky"];
  }
  // Once LEARN_MIN of our wars are logged (strength ratio + result), fit a logistic curve to them and give a percentage.
  function fitChance(log) {
    var best = null;
    for (var k = 0.5; k <= 4; k += 0.25) { // a gentle curve: a dozen wars can't prove certainty
      for (var b = -1.5; b <= 1.5; b += 0.25) {
        var ll = 0;
        log.forEach(function (e) { var p = 1 / (1 + Math.exp(-(k * Math.log(e.r) + b))); p = Math.min(0.99, Math.max(0.01, p)); ll += Math.log(e.won ? p : 1 - p); });
        if (!best || ll > best.ll) { best = { k: k, b: b, ll: ll }; }
      }
    }
    return best;
  }
  // Until LEARN_MIN wars are logged, a rough guess from a standard curve (1.3× ≈ 63%, 2× ≈ 80%); after that, learned from our wars.
  var GUESS_K = 2;
  // The wars it learns from: ours on this server once LEARN_MIN are logged, until then the old server's too ("old-" ids, see newIds).
  function warLessons(s) {
    var log = s.warLog || [], fresh = log.filter(function (e) { return String(e.id).indexOf("old-") !== 0; });
    return fresh.length >= LEARN_MIN ? fresh : log;
  }
  function learned(s) { return warLessons(s).length >= LEARN_MIN; }
  function lessonsNote(s) {
    var l = warLessons(s), old = l.filter(function (e) { return String(e.id).indexOf("old-") === 0; }).length;
    return l.length + " of our wars" + (old ? " (" + (old === l.length ? "all" : old) + " on the old server; this server's own wars take over once " + LEARN_MIN + " are fought here, " + (l.length - old) + " so far)" : "");
  }
  function chance(s, ratio) {
    var f = learned(s) ? fitChance(warLessons(s)) : { k: GUESS_K, b: 0 };
    return Math.min(95, Math.max(5, Math.round(100 / (1 + Math.exp(-(f.k * Math.log(ratio) + f.b)))))); // never claim a sure thing
  }
  function estimateText(s, us, them) {
    var ratio = them ? us / them : 9, c = chance(s, ratio), r = rating(ratio, c);
    return r[0] + " **~" + c + "% win chance**" + (learned(s) ? "" : " (rough guess)") + " · strength us " + us.toLocaleString("en-US") + " vs them " + them.toLocaleString("en-US") + " (" + ratio.toFixed(2) + "×)";
  }

  // Loading other families and war replays goes through the game's own queries (the options factories exported by its
  // family-*.js module, found by their source), so the requests are exactly what the game sends when you click around.
  // famQueries = {family: (params) => options, war: (warId) => options, account: (familyId) => options (treasury ledger)}
  var famQueries = null, famQueriesLoading = null, famUrls = [];
  function familyQueries() {
    if (famQueries && famQueries.family && famQueries.war && famQueries.account) { return Promise.resolve(famQueries); }
    if (famQueriesLoading) { return famQueriesLoading; }
    var urls = famUrls.slice(), found = { family: null, war: null, account: null }, idx = gameIndex();
    if (idx) { urls.unshift(idx); }
    performance.getEntriesByType("resource").forEach(function (e) { if (/\/assets\/family-[\w-]+\.js(\?|$)/.test(e.name) && urls.indexOf(e.name) < 0) { urls.push(e.name); } });
    famQueriesLoading = urls.reduce(function (p, u) {
      return p.then(function () {
        return gameModule(u).then(function (mod) {
          Object.keys(mod).forEach(function (k) {
            var f = mod[k], src = typeof f === "function" ? String(f) : "";
            if (src.length > 600) { return; } // a whole page, not a query builder
            if (!found.family && /view:`home`/.test(src) && /queryKey/.test(src) && /queryFn/.test(src)) { found.family = f; }
            if (!found.war && /familyWar\(/.test(src) && /warId/.test(src)) { found.war = f; }
            if (!found.account && /familyAccount\(/.test(src) && /familyId/.test(src)) { found.account = f; }
          });
        }, function () {});
      });
    }, Promise.resolve()).then(function () { famQueries = found; famQueriesLoading = null; return found; });
    return famQueriesLoading;
  }
  function familyOptions() { return familyQueries().then(function (q) { return q.family; }); }
  // A finished war's replay: {replay: {attackers, defenders, events, initialHealth, foughtAt}, winnerId, familyId, reward}.
  function warDetail(id) {
    return familyQueries().then(function (q) {
      if (!q.war || !client) { throw new Error("open the Family tab once, then try again"); }
      return client.fetchQuery(Object.assign({}, q.war(id), { staleTime: 0 }));
    });
  }
  function gameFetch(params) {
    return familyOptions().then(function (fo) {
      if (!fo || !client) { throw new Error("open the Family tab once, then try again"); }
      return client.fetchQuery(Object.assign({}, fo(params), { staleTime: 10 * 60 * 1000 }));
    });
  }
  function familyById(id) { return gameFetch({ view: "home", familyId: id, search: "", page: 0 }).then(function (d) { return d && (d.family || d); }); }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  // Scan: the ranking pages around our rank (±10), then each family in that window, one request at a time.
  // Saved as s.scan = {at, own, us, list: [{id, name, rank, level, honor, members, attacked, attacking, sum}]}.
  var scanning = null;
  function runScan() {
    if (scanning && scanning.running || !last) { return; }
    scanning = { running: true, step: "Loading the ranking…" }; redraw();
    var ownId = last.fam.id, rows = [], own;
    gameFetch({ view: "ranking", search: "", page: 0 }).then(function (first) {
      own = first && first.ownFamilyRank;
      if (!own) { throw new Error("the ranking didn't say where our family is"); }
      var lo = Math.max(1, own - WINDOW), hi = own + WINDOW, pages = [];
      for (var p = Math.floor((lo - 1) / PAGE_SIZE); p <= Math.floor((hi - 1) / PAGE_SIZE); p++) { pages.push(p); }
      return pages.reduce(function (chain, p) {
        return chain.then(function () { return p === 0 ? first : wait(SCAN_GAP).then(function () { return gameFetch({ view: "ranking", search: "", page: p }); }); })
          .then(function (d) {
            (d && d.families || []).forEach(function (f, j) {
              var rank = f.rank || p * PAGE_SIZE + j + 1;
              if (rank >= lo && rank <= hi && f.id !== ownId) { rows.push({ f: f, rank: rank }); }
            });
          });
      }, Promise.resolve());
    }).then(function () {
      rows.sort(function (a, b) { return a.rank - b.rank; });
      return rows.reduce(function (chain, r, i) {
        return chain.then(function () {
          scanning.step = "Checking " + (i + 1) + " of " + rows.length + ": " + r.f.name + "…"; redraw();
          return wait(SCAN_GAP).then(function () { return familyById(r.f.id); }).then(function (fam) { r.page = fam || null; r.sum = fam ? summary(fam) : null; }, function () { r.sum = null; });
        });
      }, Promise.resolve());
    }).then(function () {
      // Current wars, best source first: the family page's scheduled wars, then the ranking's attack/defense lists.
      // (The ranking's _count also counts past wars, so it's only a last resort.) Returns the other side's names.
      var wars = function (r, side) {
        var mine = side === "defenses" ? "defenderId" : "attackerId", other = side === "defenses" ? "attacker" : "defender";
        if (r.page && Array.isArray(r.page.scheduledWars)) {
          return r.page.scheduledWars.filter(function (w) { return w[mine] === r.f.id; }).map(function (w) { return nameOf(w[other]); });
        }
        if (Array.isArray(r.f[side])) { return r.f[side].map(function (x) { return nameOf(x[other]); }); }
        return r.f._count && r.f._count[side] > 0 ? ["?"] : [];
      };
      // When a family under attack can be attacked again: once its battle has been fought, at the latest start of the wars
      // against it (the game has no extra cooldown after a war). 0 when the start isn't known.
      var freeAt = function (r) {
        var list = r.page && Array.isArray(r.page.scheduledWars) ? r.page.scheduledWars.filter(function (w) { return w.defenderId === r.f.id; }) : Array.isArray(r.f.defenses) ? r.f.defenses : [];
        return list.reduce(function (a, w) { return Math.max(a, startOf(w) || 0); }, 0);
      };
      var s = load();
      s.scan = {
        at: Date.now(), own: own, us: summary(last.fam),
        list: rows.map(function (r) {
          var by = wars(r, "defenses"), on = wars(r, "attacks");
          return {
            id: r.f.id, name: r.f.name, rank: r.rank, level: r.page && typeof r.page.level === "number" ? r.page.level : r.f.level, honor: r.f.honor,
            members: r.f._count && r.f._count.members || r.sum && r.sum.members, attacked: by.length > 0, attackedBy: by, freeAt: by.length ? freeAt(r) : 0, attacking: on.length > 0, attackingOn: on, sum: r.sum,
            // The game's own answer to "can we declare war on them?" (since 1 Dec 2026): the reason its Attack button is greyed
            // out (we attacked them in the last 24 hours, nobody there can defend, …), "" when it isn't, null when unknown.
            blocked: r.page && r.page.warDeclaration ? String(r.page.warDeclaration.blocked || "") : null
          };
        })
      };
      save(s); scanning = null;
    }).catch(function (e) { scanning = { error: String(e && e.message || e) }; }).then(redraw);
  }
  function targets(s) {
    var sc = s.scan;
    if (!sc) { return []; }
    // busy: still under attack. A family whose battle time has passed since the scan counts as free again.
    // locked: we can't declare war on them at all right now (reason text), so the planner hides them. Our own attack on them in
    // the last 24 hours is read live from our war list (so it counts right after "Attack now", and ends on time without a new
    // scan); any other reason comes from the game at scan time. A reason left over from an attack whose 24 hours are up is dropped.
    var now = Date.now();
    return sc.list.map(function (t) {
      var cool = coolUntil(t.id);
      t.ratio = t.sum && t.sum.strength ? sc.us.strength / t.sum.strength : null;
      t.busy = t.attacked && !(t.freeAt && t.freeAt <= now);
      t.cool = cool > now ? cool : 0;
      // "An attack or defense is already being prepared" is about OUR war in preparation (one at a time), the same for every
      // family: it never hides one, so the next target can be planned while our attack runs (the top of the planner says it).
      var game = t.blocked && !t.attacked && !cool ? t.blocked : "";
      t.locked = t.cool ? "we attacked them less than 24 hours ago, again " + inTime(t.cool) : /prepar/i.test(game) ? "" : game;
      return t;
    }).sort(function (a, b) { return (!!a.locked - !!b.locked) || (a.busy - b.busy) || ((b.ratio || 0) - (a.ratio || 0)); });
  }
  // Since 1 Dec 2026 a family can attack the same family only once every 24 hours (a cancelled war doesn't count).
  // When that ends for family id, from our latest attack on them, or 0 when we haven't attacked them.
  var REATTACK_HOURS = 24;
  function coolUntil(id) {
    if (!last || !last.fam) { return 0; }
    return warsOf(last.fam).filter(function (w) { return w.attackerId === last.fam.id && String(w.defenderId) === String(id) && w.status !== "cancelled"; })
      .reduce(function (a, w) { return Math.max(a, declaredAt(w) + REATTACK_HOURS * HOUR); }, 0);
  }
  // The families we can't attack right now, for the note under the planner.
  function lockedHtml(list) {
    var locked = list.filter(function (t) { return t.locked; });
    if (!locked.length) { return ""; }
    return "<div class='st'>🔒 Hidden, can't be attacked right now: " + locked.map(function (t) {
      return "<b>#" + t.rank + " " + esc(t.name) + "</b> (" + esc(t.locked) + ")";
    }).join(" · ") + "</div>";
  }
  // ===== Family ranking =====
  // A scan on demand of the game's top 10 or 25 families (plus ours when it's further down): family level and XP from the
  // ranking, and from each family's page every member's level and today's and yesterday's activity points. One page at a time,
  // like the war planner's scan. Saved as s.famRank = {at, top, own, list: [{id, name, rank, level, xp, honor, members,
  // lvSum, lvAvg, top5, apToday, apYday, xpDay, ours}]}. s.famRankXp keeps each scan's family XP for a week, so a later scan
  // can say how much XP each family gained per day (the fairest activity measure: it doesn't depend on the time of day).
  var FR_KEEP = 8 * 864e5, FR_MIN = 6 * 36e5, FR_SORTS = { rank: "Honor", xp: "Family XP", levels: "Levels", active: "Activity" };
  var ranking = null;
  function runFamRank(top) {
    if (ranking && ranking.running || !last) { return; }
    top = top === 25 ? 25 : 10;
    ranking = { running: true, step: "Loading the ranking…" }; redraw();
    var ownId = last.fam.id, rows = [], own = 0, pages = [];
    for (var p = 0; p < Math.ceil(top / PAGE_SIZE); p++) { pages.push(p); }
    var take = function (d, p) {
      (d && d.families || []).forEach(function (f, j) {
        var rank = f.rank || p * PAGE_SIZE + j + 1;
        if (rank <= top && !rows.some(function (r) { return r.f.id === f.id; })) { rows.push({ f: f, rank: rank }); }
      });
    };
    pages.reduce(function (chain, p) {
      return chain.then(function () { return p ? wait(SCAN_GAP) : null; }).then(function () { return gameFetch({ view: "ranking", search: "", page: p }); })
        .then(function (d) { if (!p) { own = d && d.ownFamilyRank || 0; } take(d, p); });
    }, Promise.resolve()).then(function () {
      // Our family further down: its own ranking page, for its XP and honor.
      if (!own || own <= top) { return; }
      var p = Math.floor((own - 1) / PAGE_SIZE);
      return wait(SCAN_GAP).then(function () { return gameFetch({ view: "ranking", search: "", page: p }); }).then(function (d) {
        var mine = (d && d.families || []).filter(function (f) { return f.id === ownId; })[0];
        rows.push({ f: mine || { id: ownId, name: last.fam.name, honor: last.fam.honor, xp: last.fam.xp }, rank: own });
      });
    }).then(function () {
      if (!rows.length) { throw new Error("the ranking came back empty"); }
      rows.sort(function (a, b) { return a.rank - b.rank; });
      return rows.reduce(function (chain, r, i) {
        return chain.then(function () {
          if (r.f.id === ownId) { r.page = last.fam; return; } // ours is already loaded, with the same member list
          ranking.step = "Loading " + (i + 1) + " of " + rows.length + ": " + r.f.name + "…"; redraw();
          return wait(SCAN_GAP).then(function () { return familyById(r.f.id); }).then(function (fam) { r.page = fam || null; }, function () { r.page = null; });
        });
      }, Promise.resolve());
    }).then(function () {
      var s = load(), now = Date.now(), hist = (s.famRankXp || []).filter(function (x) { return now - x.at <= FR_KEEP; });
      // Gain per day against the oldest scan in the last week that is at least 6 hours old.
      var perDay = function (id, xp) {
        if (typeof xp !== "number") { return null; }
        var then = hist.filter(function (x) { return now - x.at >= FR_MIN && typeof x.xp[id] === "number"; })[0];
        return then ? Math.round((xp - then.xp[id]) * 864e5 / (now - then.at)) : null;
      };
      var list = rows.map(function (r) {
        var pg = r.page, mem = pg && Array.isArray(pg.members) ? pg.members : [];
        var lv = mem.map(function (m) { return +m.level || 0; }).sort(function (a, b) { return b - a; });
        var add = function (a) { return a.reduce(function (x, y) { return x + y; }, 0); };
        var ap = function (k) { return mem.length && mem.some(function (m) { return typeof m[k] === "number"; }) ? add(mem.map(function (m) { return +m[k] || 0; })) : null; };
        // The ranking's XP first for every family (ours too), so the gain per day compares like with like.
        var xp = typeof r.f.xp === "number" ? r.f.xp : pg && typeof pg.xp === "number" ? pg.xp : null;
        return {
          id: r.f.id, name: r.f.name || pg && pg.name || "?", rank: r.rank, honor: r.f.honor || 0, ours: r.f.id === ownId,
          level: pg && typeof pg.level === "number" ? pg.level : r.f.level || null, xp: xp, xpDay: perDay(r.f.id, xp),
          members: lv.length || r.f._count && r.f._count.members || 0, lvSum: lv.length ? add(lv) : null, lvAvg: lv.length ? Math.round(add(lv) / lv.length) : null,
          top5: lv.length ? Math.round(add(lv.slice(0, 5)) / Math.min(5, lv.length)) : null, apToday: ap("today"), apYday: ap("yesterday")
        };
      });
      var xpNow = {};
      list.forEach(function (t) { if (typeof t.xp === "number") { xpNow[t.id] = t.xp; } });
      s.famRankXp = hist.concat([{ at: now, xp: xpNow }]).slice(-30);
      s.famRank = { at: now, top: top, own: own, list: list };
      save(s); ranking = null;
    }).catch(function (e) { ranking = { error: String(e && e.message || e) }; }).then(redraw);
  }
  // What "Activity" compares: "xp" = family XP gained per day (needs two loads 6+ hours apart), "ap" = yesterday's activity
  // points (the game only gives those for our own members, so in practice never), "" = nothing to compare yet.
  function frActiveBy(list) {
    var has = function (k) { return list.filter(function (t) { return t[k] != null; }).length >= 2; };
    return has("xpDay") ? "xp" : has("apYday") ? "ap" : "";
  }
  // Our place among the scanned families for one measure: {pos, of} or null. Null too when only one family has the number,
  // since being first of one says nothing.
  function frPlace(list, key) {
    var ok = list.filter(function (t) { return key(t) != null; }), us = ok.filter(function (t) { return t.ours; })[0];
    if (!us || ok.length < 2) { return null; }
    return { pos: 1 + ok.filter(function (t) { return key(t) > key(us); }).length, of: ok.length };
  }
  function famRankHtml(s) {
    var fr = s.famRank, top = s.famRankTop === 25 ? 25 : 10, by = FR_SORTS[s.famRankSort] ? s.famRankSort : "rank", h = "";
    var num = function (n) { return n == null ? "?" : n.toLocaleString("en-US"); };
    var short = function (n) { return n == null ? "?" : n >= 1e6 ? (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n.toLocaleString("en-US"); };
    if (ranking && ranking.running) { h += "<div class='st wait'>" + esc(ranking.step) + "</div>"; }
    else if (ranking && ranking.error) { h += "<div class='st bad'>Loading failed: " + esc(ranking.error) + ".</div>"; }
    h += "<div class='row'><span class='seg'>" + [10, 25].map(function (n) {
      return "<button type='button' data-frtop='" + n + "' class='" + (top === n ? "on" : "") + "'>Top " + n + "</button>";
    }).join("") + "</span><button type='button' class='go' data-frload" + (ranking && ranking.running ? " disabled" : "") + ">" + (fr ? "Load again" : "Load ranking") + "</button>"
      + (fr ? "<span class='idle'>Loaded " + clock(fr.at) + (Date.now() - fr.at > 864e5 ? ", " + Math.floor((Date.now() - fr.at) / 864e5) + "d ago" : "") + "</span>" : "") + "</div>";
    if (!fr) {
      if (!ranking) { h += "<div class='st'>Loads the top " + top + " families of the game's ranking and every member list in them, one page after another (about " + Math.round(top * (SCAN_GAP + 300) / 1000) + " seconds). Shows each family's XP, the levels of all their players together and how active they are, and where we stand. Our family is always included.</div>"; }
      return h;
    }
    var list = fr.list.slice(), act = frActiveBy(list);
    var activeKey = function (t) { return act === "xp" ? t.xpDay : act === "ap" ? t.apYday : null; };
    // From when a new load can give XP per day: 6 hours after the oldest load of the last week.
    var firstLoad = (s.famRankXp || []).filter(function (x) { return Date.now() - x.at <= FR_KEEP; })[0], xpReady = firstLoad ? firstLoad.at + FR_MIN : 0;
    // Where we stand, on each measure.
    var places = [["Honor", frPlace(list, function (t) { return -t.rank; })], ["Family XP", frPlace(list, function (t) { return t.xp; })],
      ["Player levels", frPlace(list, function (t) { return t.lvSum; })], [act === "ap" ? "Activity yesterday" : "Activity (XP/day)", frPlace(list, activeKey)]];
    var us = list.filter(function (t) { return t.ours; })[0];
    h += "<div class='stats' style='grid-template-columns:repeat(4,1fr)'>" + places.map(function (p) {
      return "<div class='stat'" + (p[1] ? " title='Our place among the " + p[1].of + " families that have this number'" : "") + "><b>" + (p[1] ? "#" + p[1].pos : "–") + "</b><span>" + p[0] + "</span></div>";
    }).join("") + "</div>";
    h += "<div class='st'>" + (us ? "Our place among the " + list.length + " loaded families" + (fr.own > fr.top ? " (the top " + fr.top + " plus us, #" + fr.own + " in the game's ranking)" : "") + "." : "Our family wasn't in the ranking.") + "</div>";
    if (!act) { h += "<div class='st wait'>Activity fills in when you load again " + (xpReady > Date.now() ? "after " + clock(xpReady) : "now") + ": it compares how much XP each family gained per day between two loads at least 6 hours apart (up to a week).</div>"; }
    h += "<div class='row filters'><span class='seg'>" + Object.keys(FR_SORTS).map(function (k) {
      return "<button type='button' data-frsort='" + k + "' class='" + (by === k ? "on" : "") + "'>" + FR_SORTS[k] + "</button>";
    }).join("") + "</span></div>";
    // The value each sort ranks by (bigger is better), null when unknown: those go last.
    var val = function (t) { return by === "xp" ? t.xp : by === "levels" ? t.lvSum : by === "active" ? activeKey(t) : -t.rank; };
    list.sort(function (a, b) { var x = val(a), y = val(b); return (x == null) - (y == null) || (y || 0) - (x || 0) || a.rank - b.rank; });
    h += "<table class='frank'><thead><tr><th>#</th><th>Family</th><th>Lv</th>"
      + "<th title='Family XP'>XP</th>"
      + "<th title='All their players&#39; levels added up · under it the average level and the members'>Levels</th>"
      + (act === "ap" ? "<th title='Activity points of all members yesterday (a full game day) · under it today so far'>Activity</th>"
        : "<th title='Family XP gained per day between two loads at least 6 hours apart. The game shows activity points only for our own members, so ours are under it.'>Activity</th>") + "</tr></thead><tbody>";
    list.forEach(function (t, i) {
      var tip = t.apYday != null && t.members ? "About " + Math.round(t.apYday / t.members) + " per member yesterday" : "";
      // The name opens the family's page in the game (ours: our own Family tab).
      var href = "/game/family?view=home" + (t.ours ? "" : "&familyId=" + encodeURIComponent(t.id));
      h += "<tr" + (t.ours ? " class='us'" : "") + "><td>" + (i + 1) + "</td><td><a class='who' href='" + href + "' title='Open in the game'>" + esc(t.name) + "</a>" + (by !== "rank" ? " <span class='idle'>rank #" + t.rank + "</span>" : "") + "</td>"
        + "<td>" + (t.level || "?") + "</td>"
        + "<td>" + short(t.xp) + "</td>"
        + "<td title='Top 5 average level: " + (t.top5 == null ? "?" : t.top5) + "'>" + num(t.lvSum) + "<small>avg " + (t.lvAvg == null ? "?" : t.lvAvg) + " · " + t.members + " mem</small></td>"
        + (act === "ap" ? "<td title='" + esc(tip) + "'>" + num(t.apYday) + "<small>today " + num(t.apToday) + "</small></td></tr>"
          : "<td title='" + esc(tip) + "'>" + (t.xpDay != null ? "+" + short(Math.max(0, t.xpDay)) + "/day" : "–") + (t.apYday != null ? "<small>" + num(t.apYday) + " AP yday</small>" : "") + "</td></tr>");
    });
    h += "</tbody></table><div class='st'>Honor = the game's own ranking order. Levels = every player's level added up, so bigger families count more (the average is under it). "
      + (act === "ap" ? "Activity = all members' activity points yesterday." : "Activity = family XP gained per day since an earlier load, the only activity the game shows for other families.")
      + " Only loads when you click, it never runs by itself.</div>";
    return h;
  }
  // The planner's view settings, s.planView = {show: "all" | "ready" | "busy", sort: "best" | "win" | "free"}.
  // best: ready targets first, then by win chance · win: win chance only · free: soonest attackable first (ready ones at the top).
  function planView(s) {
    var v = s.planView || {};
    return { show: v.show === "ready" || v.show === "busy" ? v.show : "all", sort: v.sort === "win" || v.sort === "free" ? v.sort : "best" };
  }
  function plannerRows(s) {
    var v = planView(s), freeKey = function (t) { return !t.busy ? 0 : t.freeAt || Infinity; };
    var list = targets(s).filter(function (t) { return !t.locked && (v.show === "all" || (v.show === "ready") === !t.busy); });
    if (v.sort === "win") { list.sort(function (a, b) { return (b.ratio || 0) - (a.ratio || 0); }); }
    if (v.sort === "free") { list.sort(function (a, b) { return freeKey(a) - freeKey(b) || (b.ratio || 0) - (a.ratio || 0); }); }
    return list;
  }
  // "in 3h 20m (21:40)"
  function inTime(t) {
    var m = Math.max(0, Math.round((t - Date.now()) / 60000));
    return "in " + (m >= 60 ? Math.floor(m / 60) + "h " : "") + (m % 60) + "m (" + clock(t) + ")";
  }
  function postPlanner() {
    var s = load(), sc = s.scan;
    if (!s.webhook || !sc) { return Promise.resolve(); }
    var all = targets(s), list = all.filter(function (t) { return !t.locked; }), lockedOnes = all.filter(function (t) { return t.locked; });
    var open = list.filter(function (t) { return !t.busy; }), busyOnes = list.filter(function (t) { return t.busy; });
    var line = function (t) {
      var c = t.ratio ? chance(s, t.ratio) : null, r = t.ratio ? rating(t.ratio, c) : ["⚪", "unknown"];
      return "`#" + t.rank + "` " + r[0] + " **" + md(t.name) + "** — " + (c != null ? "~" + c + "% (" + t.ratio.toFixed(2) + "×)" : "?")
        + " · lv " + (t.level || "?") + " · " + (t.members || "?") + " members" + (t.sum ? " · avg lv " + t.sum.avg + " · top 5 " + t.sum.top5 : "") + " · honor " + (t.honor || 0).toLocaleString("en-US");
    };
    var text = open.map(line).join("\n") + (busyOnes.length ? "\n\n🚫 **Already under attack** (attackable again after their battle):\n" + busyOnes.slice().sort(function (a, b) { return (a.freeAt || Infinity) - (b.freeAt || Infinity); }).map(function (t) {
      var by = (t.attackedBy || []).filter(function (n) { return n !== "?"; });
      return "`#" + t.rank + "` " + md(t.name) + (by.length ? " (by " + md(by.join(", ")) + ")" : "") + (t.freeAt ? " · free <t:" + Math.round(t.freeAt / 1000) + ":R>" : "");
    }).join("\n") : "") + (lockedOnes.length ? "\n\n🔒 **Can't be attacked right now:**\n" + lockedOnes.map(function (t) {
      return "`#" + t.rank + "` " + md(t.name) + " · " + (t.cool ? "we attacked them, again <t:" + Math.round(t.cool / 1000) + ":R>" : md(t.locked));
    }).join("\n") : "");
    return postFor("planner", s.webhook, {
      username: "Syndicate Wars", allowed_mentions: { parse: [] },
      embeds: [{
        title: "⚔️ War planner · targets around rank " + sc.own + " (" + Math.max(1, sc.own - WINDOW) + "–" + (sc.own + WINDOW) + ")",
        description: (text || "No families found in our window.").slice(0, 4000),
        color: 0xffbf30,
        footer: { text: "Us: strength " + sc.us.strength.toLocaleString("en-US") + " · " + sc.us.members + " members · avg lv " + sc.us.avg
          + "\nEstimate from member levels (who registers isn't known). " + (learned(s) ? "Win chances learned from " + lessonsNote(s) + "."
          : "Percentages are a rough guess until " + LEARN_MIN + " of our wars are logged (" + (s.warLog || []).length + " so far).") },
        timestamp: new Date(sc.at).toISOString()
      }]
    });
  }
  // While war alerts are on, refresh the family data every few minutes even when the Family tab isn't open,
  // using the game's own request for it, so new wars are noticed anywhere in the game.
  var KEEP = 3 * 60 * 1000;
  function keepFresh() {
    var s = load(), q = last && last.query;
    if (!(MEMBER ? box : s.warHook || s.boardHook || s.lvHook || box) || !q || q.state.fetchStatus === "fetching" || Date.now() - q.state.dataUpdatedAt < KEEP) { return; }
    if (typeof q.fetch === "function" && q.options && q.options.queryFn) { q.fetch().catch(function () {}); }
  }
  // The docked panel can open on any game page, where the game hasn't loaded the family yet: load it through the game's own
  // query, the same one the Family tab uses. Its family-*.js module may not be loaded there, so that comes from the game's file list.
  var ownLoading = false, ownNext = 0;
  function loadOwnFamily(path) {
    if (last || path === PAGE || ownLoading || Date.now() < ownNext || !client) { return; }
    ownLoading = true; ownNext = Date.now() + 2 * 60000;
    var res = performance.getEntriesByType("resource").map(function (e) { return e.name; }), idx = res.filter(function (n) { return /\/assets\/index-[\w-]+\.js/.test(n); })[0];
    var ready = res.some(function (n) { return /\/assets\/family-[\w-]+\.js/.test(n); }) || !idx ? Promise.resolve() : fetch(idx).then(function (r) { return r.text(); }).then(function (t) {
      var seen = {};
      return Promise.all((t.match(/family-[\w-]+\.js/g) || []).filter(function (n) { return !seen[n] && (seen[n] = true); }).map(function (n) { return import(idx.replace(/index-[\w-]+\.js.*$/, n)); }));
    });
    ready.then(familyQueries).then(function (q) { return q && q.family ? client.fetchQuery(q.family()) : null; }).catch(function () {}).then(function () { ownLoading = false; });
  }
  function nextWar() {
    if (!last) { return null; }
    var fam = last.fam, ws = warsOf(fam).filter(function (w) { return w.status === "preparing" && startOf(w) > Date.now(); });
    ws.sort(function (a, b) { return startOf(a) - startOf(b); });
    return ws[0] ? { side: warSide(fam, ws[0]), w: ws[0] } : null;
  }

  // What's next, in the browser tab's title, on every game page: "✅ Done" when the mission is finished, otherwise the
  // sooner of "⏱ 4:32" (mission time left) and the war ("⚔ 3h 20m" our attack, "🛡 12m" a defence).
  var TITLE_TAG = /^(?:⚔|🛡|⏱|⚡|✅|🎯) [^·]* · /, MISSION_KEY = "syn-mission";
  // The running mission's end, kept in localStorage because the game drops its mission data a few minutes after you leave
  // the Godfather bar. {end, name}, {none: true} when the game says none is running, or null when not known.
  function missionNext() {
    var q = client && client.getQueryCache().find({ queryKey: ["getActiveQuest"] }), run = missionRunning(), kept = null, now = Date.now();
    var mk = acctKey(MISSION_KEY); try { kept = mk && JSON.parse(localStorage.getItem(mk) || "null"); } catch (e) {}
    var put = function (v) { try { if (mk) { localStorage.setItem(mk, JSON.stringify(v)); } } catch (e) {} kept = v; };
    if (run) {
      var end = now + run.left * 1000;
      if (!kept || kept.none || Math.abs((kept.end || 0) - end) > 3000 || kept.name !== run.name) { put({ end: end, name: run.name }); }
    } else if (q && q.state.status === "success") {
      if (!kept || !kept.none) { put({ none: true }); }
    }
    return kept;
  }
  function titleTime(ms) { var sec = Math.max(0, Math.ceil(ms / 1000)); return sec >= 3600 ? leftText(ms) : clockText(sec); }
  function tabTitle() {
    var base = document.title.replace(TITLE_TAG, ""), pre = "", now = Date.now(), next = [];
    try {
      var nw = nextWar();
      if (nw) { var wm = Math.max(0, Math.ceil((startOf(nw.w) - now) / 60000)); next.push({ at: startOf(nw.w), text: (nw.side.attack ? "⚔ " : "🛡 ") + (wm >= 60 ? Math.floor(wm / 60) + "h " + (wm % 60) + "m" : wm + "m") }); }
      var mn = missionNext();
      if (mn && mn.end) {
        if (mn.end <= now) { pre = "✅ Done"; } else { next.push({ at: mn.end, text: "⏱ " + titleTime(mn.end - now) }); }
      }
    } catch (e) {}
    if (!pre && next.length) { next.sort(function (a, b) { return a.at - b.at; }); pre = next[0].text; }
    pre = pre ? pre + " · " : "";
    if (document.title !== pre + base) { document.title = pre + base; }
  }
  setInterval(tabTitle, 1000);

  // Overnight safety on the PC that keeps Discord up to date (the one keepFresh runs on): when the family numbers haven't
  // refreshed for 15 minutes, reload the game, but only while nobody is using it, the internet works, and at most every 15 minutes.
  var STUCK = 15 * 60 * 1000, IDLE_USER = 5 * 60 * 1000, lastInput = Date.now(), reloading = false, awakeSince = Date.now(), lastCheck = Date.now();
  if (!MEMBER) { ["pointerdown", "keydown", "wheel"].forEach(function (k) { window.addEventListener(k, function () { lastInput = Date.now(); }, true); }); }
  function checkStuck() {
    var s = load(), at = last ? last.at : STARTED, now = Date.now();
    if (now - lastCheck > 2 * 60000) { awakeSince = now; } // the PC slept (or the tab was frozen): give the refresh its chance first
    lastCheck = now;
    if (!(s.warHook || s.boardHook || s.lvHook) || reloading || now - at < STUCK || now - awakeSince < STUCK) { return; }
    if (!document.hidden && now - lastInput < IDLE_USER) { return; }
    if (!navigator.onLine) { return; }
    var before = 0; try { before = +sessionStorage.getItem("syn-reload") || 0; } catch (e) {}
    if (now - before < STUCK) { return; }
    reloading = true;
    // A reload while the site is down would leave an error page with no script on it, so check the site answers first.
    fetch("/", { method: "HEAD", cache: "no-store" }).then(function (r) {
      if (!r.ok) { throw new Error(r.status); }
      try { sessionStorage.setItem("syn-reload", String(Date.now())); } catch (e) {}
      location.reload();
    }).catch(function () { reloading = false; });
  }

  // Game update alarm, on the PC with the leadership chat: when the game's files change (and once a day), each tool's way into the
  // game is tried, without starting anything. A tool that fails twice, 5 minutes apart, gets one post in the leadership chat, and
  // another when it works again. No answer from the game isn't a failure: that's tried again in 30 minutes.
  // s.gameCheck = {build, at, broken: {tool: reason}, pending: {tool: reason}, retryAt}.
  var GAME_CHECK_WAIT = 60000, GAME_CHECK_DAY = DAY, GAME_CHECK_AGAIN = 5 * 60000, GAME_CHECK_NET = 30 * 60000, gameChecking = false;
  var NO_ANSWER = /Failed to fetch|dynamically imported|NetworkError|Load failed|importing a module|no answer from the game/i;
  function gameIndex() { return performance.getEntriesByType("resource").map(function (e) { return e.name; }).filter(function (n) { return /\/assets\/index-[\w-]+\.js/.test(n); })[0] || ""; }
  // Since the game's reset update (Nov 27) most of its shared code is in the main index file and the rest in named chunk files
  // ("mail-…js"). These find a request or a piece of code wherever it is. Files are fetched and imported the way the game does.
  var gameTexts = {}, gameMods = {};
  function gameDir() { return gameIndex().replace(/index-[\w-]+\.js.*$/, ""); }
  function gameText(url) {
    if (!gameTexts[url]) { gameTexts[url] = fetch(url).then(function (r) { if (!r.ok) { throw new Error("no answer from the game"); } return r.text(); }).catch(function (e) { delete gameTexts[url]; throw e; }); }
    return gameTexts[url];
  }
  function gameModule(url) {
    if (!gameMods[url]) { gameMods[url] = import(url).catch(function (e) { delete gameMods[url]; throw e; }); }
    return gameMods[url];
  }
  // The chunk files named name-….js that the game's index lists.
  function gameChunks(t, name) {
    var re = new RegExp("(?:^|[^\\w-])(" + name + "-[\\w-]+\\.js)", "g"), out = [], m;
    while ((m = re.exec(t))) { if (out.indexOf(m[1]) < 0) { out.push(m[1]); } }
    return out;
  }
  // The first game file whose source matches re: the chunks named in names first, then the index, then (with all) every other chunk.
  function findGameFile(re, names, all) {
    var idx = gameIndex(), dir = gameDir();
    if (!idx) { return Promise.reject(new Error("the game's files weren't found, reload the game and try again")); }
    return gameText(idx).then(function (t) {
      var first = [];
      (names || []).forEach(function (n) { gameChunks(t, n).forEach(function (f) { if (first.indexOf(f) < 0) { first.push(f); } }); });
      var rest = (t.match(/[\w-]+-[\w-]+\.js/g) || []).filter(function (n, i, a) { return a.indexOf(n) === i && !/^index-/.test(n) && first.indexOf(n) < 0; });
      var look = function (list, i, keep) {
        if (i >= list.length) { return Promise.resolve(null); }
        return Promise.all(list.slice(i, i + 10).map(function (n) {
          var u = dir + n, got = keep ? gameText(u) : fetch(u).then(function (r) { return r.ok ? r.text() : ""; });
          return got.then(function (src) { return re.test(src) ? { url: u, src: src } : null; }, function () { return null; });
        })).then(function (hits) { return hits.filter(Boolean)[0] || look(list, i + 10, keep); });
      };
      return look(first, 0, true).then(function (hit) { return hit || (re.test(t) ? { url: idx, src: t } : all ? look(rest, 0, false) : null); });
    });
  }
  // Where a name used in a game file comes from: {file, name} when it's imported, null when the file defines it itself.
  function importOf(src, local) {
    var re = /import\{([^}]*)\}from"\.\/([\w.-]+\.js)"/g, m;
    while ((m = re.exec(src))) {
      var parts = m[1].split(",");
      for (var i = 0; i < parts.length; i++) { var x = parts[i].trim().split(" as "); if ((x[1] || x[0]) === local) { return { file: m[2], name: x[0] }; } }
    }
    return null;
  }
  // The function a game file uses under the name local: the imported one, or a server request built the way the file builds it
  // (name=make({method}).handler(rpc(`id`)), with the game's own make and rpc helpers).
  function boundFn(src, local) {
    var dir = gameDir(), imp = importOf(src, local);
    if (imp) { return gameModule(dir + imp.file).then(function (m) { if (typeof m[imp.name] !== "function") { throw new Error("not found"); } return m[imp.name]; }); }
    var def = new RegExp("(?:^|[^\\w$])" + local.replace(/\$/g, "\\$") + "=([\\w$]+)\\(\\{method:`(GET|POST)`\\}\\)\\.handler\\(([\\w$]+)\\(`([0-9a-f]{64})`\\)\\)").exec(src);
    if (!def) { return Promise.reject(new Error("not found")); }
    var mk = importOf(src, def[1]), rp = importOf(src, def[3]);
    var helpers = mk && rp ? Promise.all([gameModule(dir + mk.file), gameModule(dir + rp.file)]).then(function (g) { return { make: g[0][mk.name], rpc: g[1][rp.name] }; }) : serverHelpers();
    return helpers.then(function (h) {
      if (typeof h.make !== "function" || typeof h.rpc !== "function") { throw new Error("not found"); }
      return h.make({ method: def[2] }).handler(h.rpc(def[4]));
    });
  }
  // The game's request helpers when a file defines them itself: the index's exports, found by their source.
  function serverHelpers() {
    return gameModule(gameIndex()).then(function (mod) {
      var h = { make: null, rpc: null };
      Object.keys(mod).forEach(function (k) {
        var f = mod[k], src = typeof f === "function" ? String(f) : "";
        if (src.indexOf("/_serverFn/") >= 0 && src.length < 600) { h.rpc = h.rpc || f; } else if (src.indexOf("inputValidator") >= 0 && src.length < 3000) { h.make = h.make || f; }
      });
      return h;
    });
  }
  // A lookup that failed: "no answer" errors pass through (tried again later), anything else becomes msg.
  function lookupFailed(msg) { return function (e) { if (NO_ANSWER.test(String(e && e.message || e))) { throw e; } throw new Error(msg); }; }
  function gameProbes() {
    var loaded = null;
    function family() { // the family's files and data, the way the Family tab gets them
      if (loaded) { return loaded; }
      var idx = gameIndex(), failed = false;
      if (!idx) { throw new Error("the game's files weren't found"); }
      loaded = fetch(idx).then(function (r) { return r.text(); }).then(function (t) {
        (t.match(/family-[\w-]+\.js/g) || []).forEach(function (n) { var u = idx.replace(/index-[\w-]+\.js.*$/, n); if (famUrls.indexOf(u) < 0) { famUrls.push(u); } });
        return Promise.all(famUrls.map(function (u) { return import(u).catch(function () { failed = true; }); })); // one of them not loading only matters if something's then missing
      }).then(familyQueries).then(function (q) {
        if (failed && !(q.family && q.war && q.account)) { throw new Error("no answer from the game"); }
        if (last) { return { q: q, fam: last.fam }; }
        if (!client) { findClient(); }
        if (!client) { throw new Error("the game's data can't be reached"); }
        if (!q.family) { return { q: q, fam: null }; }
        return client.fetchQuery(q.family()).then(function (d) { return { q: q, fam: d && (Array.isArray(d.members) ? d : d.family), none: !!d && !Array.isArray(d.members) && !d.family && !d.ownFamilyId }; }, function () { throw new Error("no answer from the game"); });
      });
      return loaded;
    }
    function fights(kit, me) { // a few real fights against yourself, since the win chances hide a fight that fails
      var at = new Date(), foe = Object.assign({}, me, { id: "syn-check" }), error = null;
      for (var i = 0; i < 5; i++) {
        try {
          var ev = kit.fight({ aggressors: [me], targets: [foe], rnd: new kit.Rnd(i + 1), useConsumables: true, at: at, maxTurnsPerRound: 1000 }), end = ev[ev.length - 1];
          if (end && Array.isArray(end.winners)) { return; }
          error = new Error("the game's fight results have changed");
        } catch (e) { error = e; }
      }
      throw new Error("the game's fight code failed: " + (error.message || error));
    }
    return [
      ["Family data and reports", function () { return family().then(function (o) {
        if (o.none) { return; } // in no family right now: nothing to check
        if (!o.q.family) { throw new Error("the family request wasn't found"); }
        if (!o.fam || !Array.isArray(o.fam.members) || !o.fam.members.some(function (m) { return m && "today" in m && "yesterday" in m; }) || !members(o.fam).some(function (m) { return m.level > 0; })) { throw new Error("the member list has changed"); }
      }); }],
      ["Honor ranks", function () { return family().then(function (o) { if (o.fam && Array.isArray(o.fam.members) && !members(o.fam).some(function (m) { return m.pos > 0; })) { throw new Error("the members' honor rank is missing"); } }); }],
      ["War alerts and debriefs", function () { return family().then(function (o) {
        if (!o.q.war) { throw new Error("the war request wasn't found"); }
        if (o.fam && (!o.fam.private || !Array.isArray(o.fam.private.wars))) { throw new Error("the family's war list is missing"); }
      }); }],
      ["Donation thank-yous", function () { return family().then(function (o) { if (!o.q.account) { throw new Error("the treasury request wasn't found"); } }); }],
      ["Invites, boosts and Attack now", function () { return familyCommand(); }],
      ["Recruit and duel scans", function () { return playerRanking(); }],
      ["Duel win chances", function () { return duelTools().then(function (kit) {
        var me = duelMe(); if (me) { fights(kit, me); }
        var c = fightCheckSum(load());
        if (c.off) { throw new Error("the game's fight rules have changed: " + c.bad + " of " + c.n + " hits in recent real fights didn't match"); }
      }); }],
      ["Your damage", function () { return duelTools().then(function (kit) {
        if (!kit.damage || !kit.fighter || !kit.stats) { throw new Error("the game's damage code wasn't recognised"); }
        var me = duelMe(); if (me) { damageRows(kit, me); }
      }); }],
      ["Learn from mail", function () { return Promise.all([duelTools(), mailboxFn()]).then(function (got) { if (!got[0].duel) { throw new Error("the game's fight records weren't recognised"); } }); }],
      ["Gang war", function () { return gangTools(); }]
    ];
  }
  function runGameChecks() {
    var out = { broken: {}, unsure: [] };
    return gameProbes().reduce(function (p, t) {
      return p.then(function () { return t[1](); }).then(null, function (e) {
        var why = String(e && e.message || e);
        if (NO_ANSWER.test(why)) { out.unsure.push(t[0]); } else { out.broken[t[0]] = why.replace(/ \(the game may have changed\)/, ""); }
      });
    }, Promise.resolve()).then(function () { return out; });
  }
  function checkGameUpdate() {
    var s = load(), now = Date.now(), g = s.gameCheck || {};
    if (!s.webhook || gameChecking || !canPost("gamecheck") || now - STARTED < GAME_CHECK_WAIT || !navigator.onLine || !/^\/game(\/|$)/.test(location.pathname)) { return; }
    var build = gameIndex().replace(/^.*\/|\?.*$/g, "");
    if (g.retryAt ? now < g.retryAt : g.build === build && now - g.at < GAME_CHECK_DAY) { return; }
    gameChecking = true;
    g.build = build; g.at = now; delete g.retryAt; s.gameCheck = g; save(s); // saved first, so a second game tab leaves it
    runGameChecks().then(function (res) {
      var n = load(), c = n.gameCheck, was = c.broken || {}, pend = c.pending || {}, broken = {}, pending = {}, news = [], fixed = [];
      Object.keys(res.broken).forEach(function (t) {
        if (was[t] || pend[t]) { broken[t] = res.broken[t]; if (!was[t]) { news.push(t); } } else { pending[t] = res.broken[t]; }
      });
      res.unsure.forEach(function (t) { if (was[t]) { broken[t] = was[t]; } });
      Object.keys(was).forEach(function (t) { if (!broken[t]) { fixed.push(t); } });
      c.broken = broken; c.pending = pending;
      if (Object.keys(pending).length) { c.retryAt = Date.now() + GAME_CHECK_AGAIN; } else if (res.unsure.length) { c.retryAt = Date.now() + GAME_CHECK_NET; }
      save(n);
      if (!news.length && !fixed.length) { return; }
      var lines = [];
      if (news.length) { lines.push("🚨 **A game update broke part of the tools**"); news.forEach(function (t) { lines.push("• **" + t + "**: " + broken[t]); }); lines.push("The rest keeps working. These need a script update."); }
      if (fixed.length) { lines.push("✅ **Working again:** " + fixed.join(", ") + "."); }
      postFor("gamecheck", n.webhook, shout(lines.join("\n")), function () { // Discord refused: post it next time
        var b = load(), bc = b.gameCheck;
        news.forEach(function (t) { bc.pending[t] = bc.broken[t]; delete bc.broken[t]; });
        fixed.forEach(function (t) { bc.broken[t] = was[t]; });
        bc.retryAt = Date.now() + GAME_CHECK_AGAIN; save(b);
      });
    }).catch(function () {}).then(function () { gameChecking = false; redraw(); });
  }

  // Offline report: a heartbeat in its own key (the main one is large) every minute from any game tab. A gap of an hour or
  // more (no game tab open, PC asleep or off) gets a note in the leadership chat with what is being caught up and what was
  // lost. The posts themselves catch up by their own checks (daily report, weekly summary, leaderboard, war results).
  var BEAT = "syn-activity-beat", GAP = HOUR, gap = null, beatAt = 0;
  function heartbeat() {
    var now = Date.now();
    if (now - beatAt < 60000) { return; }
    var prev = 0; try { prev = +localStorage.getItem(BEAT) || 0; } catch (e) {}
    if (prev && now - prev >= GAP && !gap) { gap = { from: prev, to: now }; }
    beatAt = now;
    try { localStorage.setItem(BEAT, String(now)); } catch (e) {}
  }
  function checkOffline() {
    var s = load();
    if (!gap || !last || last.at < gap.to - 5 * 60000 || !s.webhook || !canPost("offline")) { return; } // wait for numbers fetched after the gap
    var from = gap.from, to = gap.to, mid = dayStart(to), catchUp = [], lost = [];
    gap = null;
    if (s.sentDay !== dayKey(mid - DAY)) { catchUp.push("daily report for " + shortDay(mid - DAY)); }
    if (weekStart(from) < weekStart(to) && s.weekSent !== dayKey(weekStart(mid) - 7 * DAY)) { catchUp.push("weekly summary"); }
    if (s.boardHook) { catchUp.push("leaderboard"); }
    // A finished day is saved the morning after; days whose "morning after" fell entirely in the gap can't be saved any more.
    for (var d = dayStart(from); d < mid - DAY; d += DAY) { if (!(s.hist && s.hist[dayKey(d)])) { lost.push(shortDay(d)); } }
    var wars = warsOf(last.fam).filter(function (w) { var t = startOf(w); return t > from && t < to; }).map(function (w) { return md(warSide(last.fam, w).foe); });
    var mins = Math.round((to - from) / 60000);
    var text = "🔌 **The panel was offline** from <t:" + Math.round(from / 1000) + ":f> to <t:" + Math.round(to / 1000) + (to - from < 12 * HOUR ? ":t" : ":f") + "> (" + (mins >= 60 ? Math.floor(mins / 60) + "h " : "") + (mins % 60) + "m)."
      + (catchUp.length ? "\nCatching up now: " + catchUp.join(", ") + "." : "")
      + (lost.length ? "\nNo activity history for " + lost.join(", ") + " (it is saved the morning after, while the game is open)." : "")
      + (wars.length ? "\nWars that started while offline (no 15-minute reminder): " + wars.join(", ") + "." : "");
    postFor("offline", s.webhook, shout(text));
  }

  // ===== Recruiting finder =====
  // The player ranking marks players looking for a family. It isn't exported like the family queries, so the script
  // rebuilds the ranking page's own request: the game's createServerFn helpers plus the request id from its ranking-*.js file.
  // One request returns a batch of players ({players, total, batchFirst, batchLast}); the scan walks the whole ranking.
  var SPECS = { bully: "Bully", rogue: "Rogue", tactician: "Tactician" }, RECRUIT_MAX_PAGES = 80;
  var rankingFn = null, recruiting = null, copied = "";
  function playerRanking() {
    if (rankingFn) { return Promise.resolve(rankingFn); }
    var re = /([\w$]+)=[\w$]+\(\{method:`GET`\}\)\.handler\([\w$]+\(`[0-9a-f]{64}`\)\),[\w$]+=\(([\w$]+)=\{\}\)=>[\w$]+\(\2,\(\)=>/;
    return findGameFile(re, ["ranking"], false).then(function (hit) {
      if (!hit) { throw new Error("not found"); }
      return boundFn(hit.src, re.exec(hit.src)[1]);
    }).then(function (fn) { rankingFn = fn; return fn; }, lookupFailed("the player ranking request wasn't found (the game may have changed)"));
  }
  function runRecruitScan() {
    if (recruiting && recruiting.running) { return; }
    recruiting = { running: true, step: "Loading the player ranking…" }; redraw();
    // Batches overlap (the game's batch can begin before the requested rank), so players are kept once per id.
    var found = [], seenIds = {}, start = 1, total = Infinity, pages = 0;
    playerRanking().then(function (fn) {
      function next() {
        if (start > total || pages >= RECRUIT_MAX_PAGES) { return Promise.resolve(); }
        pages++;
        return (pages > 1 ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return fn({ data: { start: start } }); }).then(function (d) {
          var list = d && d.players || [];
          total = d && d.total || 0;
          list.forEach(function (p) {
            if (p.lookingForFamily && !p.family && !seenIds[p.id]) { seenIds[p.id] = true; found.push({ id: p.id, name: p.name, level: +p.level || 0, spec: p.spec, honor: +p.honor || 0, rank: p.rank }); }
          });
          var lastRank = d && d.batchLast || list.reduce(function (a, p) { return Math.max(a, p.rank || 0); }, 0);
          if (!list.length || lastRank < start) { total = 0; return; }
          start = lastRank + 1;
          recruiting.step = "Scanning the player ranking… " + Math.min(lastRank, total) + " of " + total + " players, " + found.length + " looking for a family"; redraw();
          return next();
        });
      }
      return next();
    }).then(function () {
      var s = load(); s.recruits = { at: Date.now(), total: total === Infinity ? 0 : total, list: found };
      recruiting = null;
      afterRecruitScan(s);
    }).catch(function (e) { recruiting = { error: String(e && e.message || e) }; }).then(redraw);
  }
  // Growth and alerts. Activity points of players outside the family aren't visible, but level and honor are, so every scan
  // remembers them: s.recruitHist = {id: {first: {at, level, honor}, last: {...}}}. Players searching for the first time
  // since the last scan, at or above s.recruitAlertMin, are posted to the leadership chat (the very first scan stays quiet).
  var RECRUIT_EVERY = 4 * HOUR, RECRUIT_FORGET = 14 * DAY;
  function afterRecruitScan(s) {
    var now = Date.now(), hist = s.recruitHist = s.recruitHist || {}, quiet = !s.recruitBase, fresh = [];
    s.recruits.list.forEach(function (p) {
      var snap = { at: now, level: p.level, honor: p.honor };
      if (hist[p.id]) { hist[p.id].last = snap; } else { hist[p.id] = { first: snap, last: snap }; if (!quiet) { fresh.push(p); } }
    });
    Object.keys(hist).forEach(function (id) { if (now - hist[id].last.at > RECRUIT_FORGET) { delete hist[id]; } });
    s.recruitBase = true;
    save(s);
    var min = s.recruitAlertMin || 0, alert = s.webhook && s.recruitAlert !== false ? fresh.filter(function (p) { return p.level >= min; }) : [];
    if (!alert.length) { return; }
    alert.sort(function (a, b) { return b.level - a.level; });
    postFor("recruitalert", s.webhook, {
      username: "Syndicate Activity", allowed_mentions: { parse: [] },
      embeds: [{
        title: "🧲 New player" + (alert.length === 1 ? "" : "s") + " looking for a family",
        description: alert.slice(0, 30).map(function (p) { return "`" + p.name.replace(/`/g, "'") + "` — lv " + p.level + " · " + (SPECS[p.spec] || p.spec || "?") + " · honor " + p.honor.toLocaleString("en-US"); }).join("\n").slice(0, 4000),
        color: 0x990099,
        footer: { text: "Level " + min + " and up · found by the automatic recruit scan. Tap a name to copy it." }
      }]
    });
  }
  function autoRecruits() {
    var s = load();
    if (!s.webhook || s.recruitAlert === false || !last || !client || recruiting) { return; }
    if (Date.now() - (s.recruits ? s.recruits.at : 0) < RECRUIT_EVERY) { return; }
    runRecruitScan();
  }
  function growth(s, p) {
    var h = s.recruitHist && s.recruitHist[p.id];
    if (!h) { return null; }
    var days = (h.last.at - h.first.at) / DAY;
    return { lv: h.last.level - h.first.level, honor: h.last.honor - h.first.honor, days: days, perDay: days >= 0.5 ? ((h.last.level - h.first.level) + (h.last.honor - h.first.honor) / 100) / days : null };
  }
  // inv: "all" · "open" (no open invitation) · "invited"
  function recruitFilter(s) {
    var f = s.recruitFilter || {};
    return { min: +f.min || 0, max: +f.max || 0, specs: f.specs || Object.keys(SPECS), sort: f.sort === "growth" ? "growth" : "level", inv: f.inv === "open" || f.inv === "invited" ? f.inv : "all" };
  }
  // With anyInvite, the invitation filter is left out (for the counts on its buttons).
  function recruitList(s, anyInvite) {
    var f = recruitFilter(s), once = {}, news = !anyInvite && f.inv !== "all" ? newsInvites() : null;
    return ((s.recruits && s.recruits.list) || []).filter(function (p) {
      if (once[p.id]) { return false; } // lists saved by v1.15 can hold the same player twice
      once[p.id] = true;
      if (news && !inviteOf(s, p, news) !== (f.inv === "open")) { return false; }
      return p.level >= f.min && (!f.max || p.level <= f.max) && (!p.spec || f.specs.indexOf(p.spec) >= 0);
    }).sort(function (a, b) {
      if (f.sort === "growth") {
        // Growth per day: levels plus honor/100. Players tracked for less than half a day go last.
        var ga = growth(s, a), gb = growth(s, b), x = ga && ga.perDay != null ? ga.perDay : -1, y = gb && gb.perDay != null ? gb.perDay : -1;
        if (x !== y) { return y - x; }
      }
      return b.level - a.level || b.honor - a.honor;
    });
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) { return navigator.clipboard.writeText(text).catch(function () { return copyOld(text); }); }
    return Promise.resolve(copyOld(text));
  }
  function copyOld(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
  }
  // Invites go through the game's own request, the one behind "Invite to family" on a player's profile: the script finds
  // that page's file (an _id-*.js file named in the game's index file that sends the "invite" command) and calls the
  // function it imports from the family module. s.invited = {player id: {name, at}} remembers invites sent from here;
  // invites sent by anyone else show up in the family news ("X invited Y to the family."). Invites last 7 days in the game.
  var INVITE_DAYS = 7;
  var inviteFn = null, inviteBusy = {};
  function familyCommand() {
    if (inviteFn) { return Promise.resolve(inviteFn); }
    return findGameFile(/action:`invite`/, ["_id"], false).then(function (hit) {
      var local = hit && (hit.src.match(/mutationFn:[\w$]+=>([\w$]+)\(\{data:[\w$]+\}\)/) || [])[1];
      if (!local) { throw new Error("not found"); }
      return boundFn(hit.src, local);
    }).then(function (fn) { inviteFn = fn; return fn; }, lookupFailed("the game's invite request wasn't found (the game may have changed)"));
  }
  function sendInvite(p) {
    if (!last) { return Promise.reject(new Error("open the Family tab once, then try again")); }
    var famId = last.fam.id;
    return familyCommand().then(function (fn) {
      return fn({ data: { requestId: crypto.randomUUID(), command: { action: "invite", familyId: famId, name: p.name } } });
    }).then(function () { markInvited(p); }, function (e) {
      var msg = String(e && e.message || e);
      if (/invit/i.test(msg) && /already|pending/i.test(msg)) { markInvited(p); return; } // invited before, by us or someone else
      var err = new Error(msg);
      // The list is from the last scan: since then the player may have joined a family or stopped searching.
      // Those are dropped from the list.
      if (/belongs to a family|already (in|has|joined) a family|already a member|not looking|no longer|not found|(doesn't|does not) exist/i.test(msg)) { dropRecruit(p); err.skip = true; }
      throw err;
    });
  }
  function dropRecruit(p) {
    var s = load();
    if (!s.recruits || !s.recruits.list) { return; }
    s.recruits.list = s.recruits.list.filter(function (x) { return x.id !== p.id; });
    save(s);
  }
  function markInvited(p) {
    var s = load(), now = Date.now();
    s.invited = s.invited || {};
    s.invited[p.id] = { name: p.name, at: now };
    Object.keys(s.invited).forEach(function (id) { if (now - s.invited[id].at > 2 * INVITE_DAYS * DAY) { delete s.invited[id]; } });
    save(s);
  }
  // Invites in the family news, by lower-case player name: {at, by}.
  function newsInvites() {
    var o = {};
    ((last && last.fam.private && last.fam.private.events) || []).forEach(function (e) {
      var m = /^(.+) invited (.+) to the family\.$/.exec(e.text || ""), at = +new Date(e.createdAt) || 0;
      if (!m) { return; }
      var k = m[2].toLowerCase();
      if (!o[k] || at > o[k].at) { o[k] = { at: at, by: m[1] }; }
    });
    return o;
  }
  // The newest invite for a player that is still open (under 7 days old), or null.
  function inviteOf(s, p, news) {
    var mine = s.invited && s.invited[p.id], n = news[String(p.name).toLowerCase()];
    var best = mine && (!n || mine.at >= n.at) ? { at: mine.at, by: "" } : n || null;
    return best && Date.now() - best.at < INVITE_DAYS * DAY ? best : null;
  }
  function ago(t) {
    var m = Math.max(0, Date.now() - t) / 60000;
    return m < 1 ? "just now" : m < 60 ? Math.round(m) + "m ago" : m < 1440 ? Math.round(m / 60) + "h ago" : Math.round(m / 1440) + "d ago";
  }
  function refreshFamily() {
    var q = last && last.query;
    if (q && typeof q.fetch === "function" && q.options && q.options.queryFn) { q.fetch().catch(function () {}); }
  }
  function inviteOne(id) {
    var p = recruitList(load()).filter(function (x) { return String(x.id) === id; })[0];
    if (!p || inviteBusy[id]) { return; }
    inviteBusy[id] = true; redraw();
    sendInvite(p).then(refreshFamily, function (e) { alert("Couldn't invite " + p.name + ": " + (e && e.message || e) + (e && e.skip ? "\n\nThey're no longer searching, so they've been removed from the list." : "")); })
      .then(function () { delete inviteBusy[id]; redraw(); });
  }
  // ----- A message to a searching player, through the game's own mail ("Write" tab: {to: name, message}, at most 450 characters).
  // Its request is rebuilt like the mailbox's. The text is the leader's own (s.recruitMsg, s.recruitDiscord), kept on this PC only.
  // s.messaged = {player id: {name, at}}: one message per player a week, sent one at a time by clicking, never in bulk.
  var RMSG_DEFAULT = "Hi {name}! {family} is recruiting and we'd like you with us. We ask for 100 activity points a day, and everyone joins our Discord: {discord} Reply here if you're interested.";
  var RMSG_MAX = 450, RMSG_DAYS = 7, msgFn = null, msgBusy = {}, rmsgOpen = false;
  function messageFn() {
    if (msgFn) { return Promise.resolve(msgFn); }
    var re = /mutationFn:([\w$]+),retry:!1,onError:[^]{0,200}?Your message has been sent/;
    return findGameFile(re, ["mail"], true).then(function (hit) {
      if (!hit) { throw new Error("not found"); }
      return boundFn(hit.src, re.exec(hit.src)[1]);
    }).then(function (fn) { msgFn = fn; return fn; }, lookupFailed("the game's message request wasn't found (the game may have changed)"));
  }
  // Asking members who aren't linked to Discord to join. Not linked can also mean they joined but aren't linked yet,
  // so the text asks those to reply with their Discord name. s.dcAsked = {member id: {name, at}}, one ask a week.
  var DMSG_DEFAULT = "Hi {name}! Please join our Discord, it's where {family} plans wars and shares news: {discord} If you're already in, reply with your Discord name so I can link you.";
  var dmsgOpen = false, dcBusy = {};
  function dcMsgFor(s, m) {
    return (s.dcMsg || DMSG_DEFAULT).split("{name}").join(m.name).split("{family}").join(last && last.fam && last.fam.name || "our family")
      .split("{discord}").join(s.recruitDiscord || "").replace(/[ \t]+/g, " ").trim();
  }
  function dcMsgProblem(s) {
    if ((s.dcMsg || DMSG_DEFAULT).indexOf("{discord}") >= 0 && !s.recruitDiscord) { return "Add your Discord invite link first, under Edit message."; }
    if (dcMsgFor(s, { name: "xxxxxxxxxxxxxxxxxxxx" }).length > RMSG_MAX) { return "The message is too long for the game, which takes " + RMSG_MAX + " characters. Shorten it under Edit message."; }
    return "";
  }
  function dcAskedOf(s, m) { var a = s.dcAsked && s.dcAsked[m.id]; return a && Date.now() - a.at < RMSG_DAYS * DAY ? a : null; }
  function askDiscord(id) {
    var s = load(), m = last && members(last.fam).filter(function (x) { return String(x.id) === id; })[0], bad = dcMsgProblem(s);
    if (!m || dcBusy[id]) { return; }
    if (bad) { alert(bad); dmsgOpen = true; redraw(); return; }
    dcBusy[id] = true; redraw();
    messageFn().then(function (fn) { return fn({ data: { to: m.name, message: dcMsgFor(s, m) } }); }).then(function () {
      var n = load(), now = Date.now();
      n.dcAsked = n.dcAsked || {}; n.dcAsked[m.id] = { name: m.name, at: now };
      Object.keys(n.dcAsked).forEach(function (k) { if (now - n.dcAsked[k].at > 30 * DAY) { delete n.dcAsked[k]; } });
      save(n);
    }, function (e) { alert("Couldn't message " + m.name + ": " + (e && e.message || e)); })
      .then(function () { delete dcBusy[id]; redraw(); });
  }
  function isMe(m) { var me = duelMe(); return !!me && String(me.id) === String(m.id); }
  function dcAskTag(s, m) {
    var a = dcAskedOf(s, m);
    return dcBusy[m.id] ? "<span class='idle'>sending…</span>"
      : a ? "<span class='invd' title='Asked " + ago(a.at) + " (" + new Date(a.at).toLocaleString() + "). The button comes back after " + RMSG_DAYS + " days.'>✉ asked</span>"
      : "<button type='button' class='inv' data-dmsgsend='" + esc(m.id) + "' title='Ask " + esc(m.name) + " to join the Discord, through the game&#39;s mail'>✉ Ask</button>";
  }
  function dcMsgHtml(s) {
    var text = s.dcMsg || DMSG_DEFAULT, sample = dcMsgFor(s, { name: "PlayerName" }), bad = dcMsgProblem(s);
    return "<div class='setup'><b>✉️ Discord message</b>"
      + "<div class='row filters'><label>Discord invite <input type='text' data-rdisc value='" + esc(s.recruitDiscord || "") + "' placeholder='https://discord.gg/…' spellcheck='false' autocomplete='off' style='min-width:220px'></label></div>"
      + "<textarea data-dmsg rows='4' maxlength='" + RMSG_MAX + "' spellcheck='true' style='width:100%;box-sizing:border-box;margin:4px 0;padding:7px 8px;border-radius:6px;border:1px solid var(--strong);background:var(--input);color:var(--fg);font:inherit;font-size:12px;resize:vertical'>" + esc(text) + "</textarea>"
      + "<div style='font-size:11.5px;color:var(--muted)'>{name} becomes the member's name, {family} the family's name and {discord} your invite link (the same one as the recruiting message). With a 10-letter name it's " + sample.length + " of " + RMSG_MAX + " characters.</div>"
      + (bad ? "<div class='st bad'>" + esc(bad) + "</div>" : "")
      + "<div class='row filters'><label>Test it on <input type='text' data-dmsgto placeholder='Player name' maxlength='20' spellcheck='false' autocomplete='off' style='width:130px'></label><button type='button' data-dmsgtest" + (msgTest.busy ? " disabled" : "") + ">Send test</button></div>"
      + (msgTest.note && msgTest.dc ? "<div class='st" + (msgTest.bad ? " bad" : "") + "'>" + esc(msgTest.note) + "</div>" : "")
      + "<div class='row'>" + (s.dcMsg ? "<button type='button' data-dmsgreset>Reset text</button>" : "") + "<button type='button' data-dmsgopen>Done</button></div></div>";
  }
  function recruitMsgFor(s, p) {
    return (s.recruitMsg || RMSG_DEFAULT).split("{name}").join(p.name).split("{family}").join(last && last.fam && last.fam.name || "Our family")
      .split("{discord}").join(s.recruitDiscord || "").replace(/[ \t]+/g, " ").trim();
  }
  function recruitMsgProblem(s) {
    if ((s.recruitMsg || RMSG_DEFAULT).indexOf("{discord}") >= 0 && !s.recruitDiscord) { return "Add your Discord invite link first, under Edit message."; }
    if (recruitMsgFor(s, { name: "xxxxxxxxxxxxxxxxxxxx" }).length > RMSG_MAX) { return "The message is too long for the game, which takes " + RMSG_MAX + " characters. Shorten it under Edit message."; }
    return "";
  }
  function messagedOf(s, p) { var m = s.messaged && s.messaged[p.id]; return m && Date.now() - m.at < RMSG_DAYS * DAY ? m : null; }
  function messageOne(id) {
    var s = load(), p = recruitList(s, true).filter(function (x) { return String(x.id) === id; })[0], bad = recruitMsgProblem(s);
    if (!p || msgBusy[id]) { return; }
    if (bad) { alert(bad); rmsgOpen = true; redraw(); return; }
    msgBusy[id] = true; redraw();
    messageFn().then(function (fn) { return fn({ data: { to: p.name, message: recruitMsgFor(s, p) } }); }).then(function () {
      var n = load(), now = Date.now();
      n.messaged = n.messaged || {}; n.messaged[p.id] = { name: p.name, at: now };
      Object.keys(n.messaged).forEach(function (k) { if (now - n.messaged[k].at > 30 * DAY) { delete n.messaged[k]; } });
      save(n);
    }, function (e) { alert("Couldn't message " + p.name + ": " + (e && e.message || e)); })
      .then(function () { delete msgBusy[id]; redraw(); });
  }
  // A test of the message to any player, like a family member. It isn't remembered as a recruiting message.
  var msgTest = { busy: false, note: "", bad: false, dc: false };
  function messageTest(name, dc) {
    var s = load(), bad = dc ? dcMsgProblem(s) : recruitMsgProblem(s);
    name = String(name || "").trim();
    if (!name || msgTest.busy) { return; }
    if (bad) { msgTest = { busy: false, note: bad, bad: true, dc: !!dc }; redraw(); return; }
    msgTest = { busy: true, note: "Sending to " + name + "…", bad: false, dc: !!dc }; redraw();
    messageFn().then(function (fn) { return fn({ data: { to: name, message: dc ? dcMsgFor(s, { name: name }) : recruitMsgFor(s, { name: name }) } }); }).then(function () {
      msgTest = { busy: false, note: "Sent to " + name + ". Check it in their Messages tab.", bad: false, dc: !!dc };
    }, function (e) { msgTest = { busy: false, note: "Couldn't send to " + name + ": " + (e && e.message || e), bad: true, dc: !!dc }; }).then(redraw);
  }
  function recruitMsgHtml(s) {
    var text = s.recruitMsg || RMSG_DEFAULT, sample = recruitMsgFor(s, { name: "PlayerName" }), bad = recruitMsgProblem(s);
    return "<div class='setup'><b>✉️ Recruiting message</b>"
      + "<div class='row filters'><label>Discord invite <input type='text' data-rdisc value='" + esc(s.recruitDiscord || "") + "' placeholder='https://discord.gg/…' spellcheck='false' autocomplete='off' style='min-width:220px'></label></div>"
      + "<textarea data-rmsg rows='4' maxlength='" + RMSG_MAX + "' spellcheck='true' style='width:100%;box-sizing:border-box;margin:4px 0;padding:7px 8px;border-radius:6px;border:1px solid var(--strong);background:var(--input);color:var(--fg);font:inherit;font-size:12px;resize:vertical'>" + esc(text) + "</textarea>"
      + "<div style='font-size:11.5px;color:var(--muted)'>{name} becomes the player's name, {family} the family's name and {discord} your invite link. With a 10-letter name it's " + sample.length + " of " + RMSG_MAX + " characters. Use a Discord invite that never expires.</div>"
      + (bad ? "<div class='st bad'>" + esc(bad) + "</div>" : "")
      + "<div class='row filters'><label>Test it on <input type='text' data-rmsgto placeholder='Player name' maxlength='20' spellcheck='false' autocomplete='off' style='max-width:150px'></label><button type='button' data-rmsgtest" + (msgTest.busy ? " disabled" : "") + ">Send test</button></div>"
      + (msgTest.note && !msgTest.dc ? "<div class='st" + (msgTest.bad ? " bad" : "") + "'>" + esc(msgTest.note) + "</div>" : "")
      + "<div class='row'>" + (s.recruitMsg ? "<button type='button' data-rmsgreset>Reset text</button>" : "") + "<button type='button' data-rmsgopen>Done</button></div></div>";
  }
  function recruitHtml(s) {
    var r = s.recruits, f = recruitFilter(s), list = recruitList(s), h = "";
    h += "<div class='st'>Players in the ranking marked <b>looking for a family</b>. Click a name to copy it, or send them your recruiting message.</div>";
    var wk = weakest(s).rows.slice(0, 2), seats = seatsLine(last.fam);
    if (seats || wk.length) { h += "<div class='st'>" + esc(seats) + (wk.length ? " Weakest now: " + wk.map(function (r) { return "<b>" + esc(r.m.name) + "</b>"; }).join(", ") + ". <button type='button' data-ranks>See why</button>" : "") + "</div>"; }
    if (recruiting && recruiting.running) { h += "<div class='st wait'>" + esc(recruiting.step) + "</div>"; }
    else if (recruiting && recruiting.error) { h += "<div class='st bad'>Scan failed: " + esc(recruiting.error) + ".</div>"; }
    h += "<div class='row filters'><label>Level <input type='number' min='0' data-rf='min' value='" + (f.min || "") + "' placeholder='min'></label>"
      + "<label>to <input type='number' min='0' data-rf='max' value='" + (f.max || "") + "' placeholder='max'></label><span class='seg'>"
      + Object.keys(SPECS).map(function (k) { return "<button type='button' data-spec='" + k + "' class='" + (f.specs.indexOf(k) >= 0 ? "on" : "") + "'>" + SPECS[k] + "</button>"; }).join("")
      + "</span><span class='seg'>" + [["level", "By level"], ["growth", "By growth"]].map(function (o) { return "<button type='button' data-rsort='" + o[0] + "' class='" + (f.sort === o[0] ? "on" : "") + "'>" + o[1] + "</button>"; }).join("")
      + "</span></div>";
    var news = newsInvites(), every = recruitList(s, true), invited = every.filter(function (p) { return inviteOf(s, p, news); }).length;
    h += "<div class='row filters'><span class='seg'>" + [["all", "All", every.length], ["open", "Not invited", every.length - invited], ["invited", "Invited", invited]].map(function (o) {
      return "<button type='button' data-rinv='" + o[0] + "' class='" + (f.inv === o[0] ? "on" : "") + "'>" + o[1] + " (" + o[2] + ")</button>";
    }).join("") + "</span></div>"
      + (s.webhook ? "<div class='row filters'><label>🔔 Alert the leadership chat about new searching players from level <input type='number' min='0' data-ra value='" + (s.recruitAlertMin || 0) + "'></label>"
        + "<button type='button' data-ratoggle>" + (s.recruitAlert === false ? "Alerts off" : "Alerts on") + "</button></div>" : "");
    // Buttons and the scan summary above the list, so nothing needs scrolling down.
    h += "<div class='row'><button type='button' class='go' data-rscan" + (recruiting && recruiting.running ? " disabled" : "") + ">" + (r ? "Scan again" : "Find recruits") + "</button>"
      + (list.length ? "<button type='button' data-copyall>Copy all names</button>" : "")
      + "<button type='button' data-rmsgopen>" + (rmsgOpen ? "Close message" : "Edit message") + "</button>"
      + (list.length && s.webhook ? "<button type='button' data-postrecruits>Post to leadership chat</button>" : "") + "</div>";
    if (rmsgOpen) { h += recruitMsgHtml(s); }
    if (r) {
      h += "<div class='st'>" + list.length + " of " + Object.keys(r.list.reduce(function (o, p) { o[p.id] = 1; return o; }, {})).length + " searching players shown · scanned " + clock(r.at)
        + (Date.now() - r.at > 3600000 ? " (over an hour ago)" : "") + ", " + r.total.toLocaleString("en-US") + " players checked.</div>";
      h += "<table><thead><tr><th>Rank</th><th>Name</th><th>Class</th><th>Level</th><th>Honor</th><th title='Levels and honor gained since the scans first saw them searching'>Growth</th><th></th><th></th><th></th></tr></thead><tbody>"
        + (list.length ? list.map(function (p) {
          var g = growth(s, p), gt = !g || g.days < 0.5 ? "<span class='idle'>new</span>" : (g.lv > 0 ? "+" + g.lv + " lv " : "") + (g.honor > 0 ? "+" + g.honor + " hon " : "") + (g.lv <= 0 && g.honor <= 0 ? "– " : "") + "<span class='idle'>" + Math.round(g.days) + "d</span>";
          var inv = inviteOf(s, p, news), busyNow = inviteBusy[p.id];
          var it = busyNow ? "<span class='idle'>sending…</span>"
            : inv ? "<span class='invd' title='Invited " + (inv.by ? "by " + esc(inv.by) + " " : "") + new Date(inv.at).toLocaleString() + ". Invitations last " + INVITE_DAYS + " days.'>✉ invited " + ago(inv.at) + "</span>"
            : "<button type='button' class='inv' data-invite='" + esc(p.id) + "'>Invite</button>";
          var msgd = messagedOf(s, p), mt = msgBusy[p.id] ? "<span class='idle'>sending…</span>"
            : msgd ? "<span class='invd' title='Messaged " + new Date(msgd.at).toLocaleString() + ". The button comes back after " + RMSG_DAYS + " days.'>✉ messaged " + ago(msgd.at) + "</span>"
            : "<button type='button' class='inv' data-rmsgsend='" + esc(p.id) + "' title='Sends your recruiting message to " + esc(p.name) + " through the game&#39;s mail'>Message</button>";
          return "<tr" + (inv ? " class='done'" : "") + "><td>" + (p.rank || "") + "</td><td><button type='button' class='name' data-copy='" + esc(p.name) + "' title='Copy name'>" + esc(p.name)
            + (copied === p.name ? " <span class='idle'>copied ✓</span>" : "") + "</button></td><td>" + esc(SPECS[p.spec] || p.spec || "?") + "</td><td>" + p.level + "</td><td>" + p.honor.toLocaleString("en-US") + "</td>"
            + "<td" + (g && g.lv > 0 ? " class='up'" : "") + ">" + gt + "</td><td>" + it + "</td><td>" + mt + "</td><td><a href='/game/player/" + encodeURIComponent(p.id) + "' title='Open profile'>👤</a></td></tr>";
        }).join("") : "<tr><td colspan='9' style='text-align:center'>Nobody matches these filters.</td></tr>")
        + "</tbody></table>";
      h += "<div class='st'>Growth: other players' activity points aren't visible, so the scans compare level and honor over time instead. "
        + (s.webhook && s.recruitAlert !== false ? "While the game is open, the scan repeats every " + RECRUIT_EVERY / HOUR + " hours by itself." : "") + "</div>";
    } else if (!recruiting) {
      h += "<div class='st'>The scan reads the whole player ranking, one page after another, so it can take a minute.</div>";
    }
    return h;
  }
  function postRecruits() {
    var s = load(), list = recruitList(s), f = recruitFilter(s);
    if (!s.webhook || !list.length) { return Promise.resolve(); }
    var lines = list.slice(0, 40).map(function (p) { return "`" + p.name.replace(/`/g, "'") + "` — lv " + p.level + " · " + (SPECS[p.spec] || p.spec || "?") + " · honor " + p.honor.toLocaleString("en-US"); });
    return postFor("recruits", s.webhook, {
      username: "Syndicate Activity", allowed_mentions: { parse: [] },
      embeds: [{
        title: "🧲 Players looking for a family" + (f.min || f.max ? " · level " + (f.min || 1) + (f.max ? "–" + f.max : "+") : "")
          + (f.specs.length < 3 ? " · " + f.specs.map(function (k) { return SPECS[k]; }).join(" / ") : ""),
        description: (lines.join("\n") + (list.length > 40 ? "\n…and " + (list.length - 40) + " more" : "")).slice(0, 4000),
        color: 0x990099,
        footer: { text: "From the player ranking (scanned " + clock(s.recruits.at) + "). Names in grey boxes can be tapped to copy." }
      }]
    });
  }

  // ===== Evening reminder =====
  // In the family chat, 3 hours before the reset (10 PM German winter time, 11 PM summer): everyone still under 100 today,
  // pinged if linked, or a celebration when everyone made it. Once per game day, and only with fresh numbers.
  var EVENING_BEFORE = 3 * HOUR, EVENING_LAST = 15 * 60 * 1000;
  function checkEvening() {
    var s = load(), now = Date.now(), mid = dayStart(now), reset = mid + DAY, day = dayKey(mid);
    if (!s.lvHook || !last || s.eveSaid === day || !canPost("evening")) { return; }
    if (now < reset - EVENING_BEFORE || now > reset - EVENING_LAST || last.at < now - 10 * 60 * 1000) { return; }
    var under = members(last.fam).filter(function (m) { return m.today < FULL && !awayUntil(s, m.id); }).sort(function (a, b) { return b.today - a.today; });
    s.eveSaid = day; save(s);
    var users = [], hours = Math.round((reset - now) / HOUR), t = Math.round(reset / 1000), time = hours >= 1 ? hours + " hour" + (hours === 1 ? "" : "s") : "under 1 hour";
    var text = under.length
      ? say(under.length <= 3 ? "eveFew" : "eveHead", { time: time, reset: "<t:" + t + ":t>" }) + "\n"
        + under.map(function (m) { return "• " + who(s, m, users) + " — " + m.today + "/100"; }).join("\n")
        + "\n" + say("eveTail")
      : say("eveAll");
    var msg = dress("Family", text, users);
    msg.keepPings = true; // the evening reminder is about right now, so it pings even right after the game was opened
    postFor("evening", s.lvHook, msg, function () { var n = load(); delete n.eveSaid; save(n); });
  }

  // ===== New day at the bar =====
  // In the family chat at the daily reset (00:00 UTC: 1 AM German winter time, 2 AM summer time), from the bar (Cookie or Carlos):
  // a new day, fresh drinks, and how yesterday went. Waits for numbers fetched after the reset; skipped if the game wasn't open
  // in the first RESET_LATE after it. s.resetSaid = game day.
  var RESET_LATE = 2 * HOUR;
  function checkNewDay() {
    var s = load(), now = Date.now(), mid = dayStart(now), day = dayKey(mid);
    if (!s.lvHook || !last || s.resetSaid === day || !canPost("newday")) { return; }
    if (now > mid + RESET_LATE) { return; }
    if (last.at < mid + GRACE) { return; } // yesterday's numbers have to have rolled over
    var list = members(last.fam).filter(function (m) { return !awayUntil(s, m.id); }), full = list.filter(function (m) { return m.yesterday >= FULL; }).length;
    var total = list.reduce(function (a, m) { return a + (m.yesterday || 0); }, 0);
    s.resetSaid = day; save(s);
    var text = say("resetDay") + (list.length ? "\n-# Yesterday: " + full + " of " + list.length + " hit 100 · " + total.toLocaleString("en-US") + " activity for the family" : "");
    postFor("newday", s.lvHook, dress("Bar", text), function () { var n = load(); delete n.resetSaid; save(n); });
  }

  // ===== Family anniversaries =====
  // A shout-out in the family chat when someone has been in the family 1, 3, 6 or 12 months (from their first join, so a quick
  // leave and rejoin doesn't reset it). Only marks reached in the last ANNIV_LATE are posted, so older ones never flood the chat.
  // s.annivSaid = {id: highest mark in months posted}.
  var ANNIV_MARKS = [1, 3, 6, 12], ANNIV_LATE = 3 * DAY;
  function addMonths(t, n) { var d = new Date(t); d.setUTCMonth(d.getUTCMonth() + n); return d.getTime(); }
  function checkAnniversaries() {
    var s = load(), now = Date.now();
    if (!s.lvHook || !last || !canPost("anniv")) { return; }
    var said = s.annivSaid = s.annivSaid || {}, hits = [], before = {};
    members(last.fam).forEach(function (m) {
      if (!m.joinedAt) { return; }
      var k = 0;
      ANNIV_MARKS.forEach(function (x) { var at = addMonths(m.joinedAt, x); if (at <= now && now - at < ANNIV_LATE) { k = x; } });
      if (!k || (said[m.id] || 0) >= k) { return; }
      before[m.id] = said[m.id]; said[m.id] = k; hits.push({ m: m, k: k });
    });
    if (!hits.length) { return; }
    save(s);
    var users = [];
    var text = hits.map(function (h) { return say(h.k === 12 ? "anniv12" : "anniv", { who: who(s, h.m, users), time: h.k === 12 ? "1 year" : h.k + " month" + (h.k === 1 ? "" : "s") }); }).join("\n\n");
    postFor("anniv", s.lvHook, dress("Family", text, users), function () {
      var n = load(); hits.forEach(function (h) { if (before[h.m.id]) { n.annivSaid[h.m.id] = before[h.m.id]; } else { delete n.annivSaid[h.m.id]; } }); save(n);
    });
  }

  // ===== Almost the next family level =====
  // Once per family level, when it's 95% of the way to the next one: a last push in the family chat. s.famAlmost = level it was posted at.
  var ALMOST_PCT = 95;
  function checkFamilyAlmost() {
    var s = load(), fam = last && last.fam, p = fam && famProgress(fam);
    if (!s.lvHook || !p || p.max || p.pct < ALMOST_PCT || s.famAlmost === p.level || !canPost("almost")) { return; }
    s.famAlmost = p.level; save(s);
    var eta = famEta(s, fam), left = Math.max(0, fam.nextLevelXp - fam.xp).toLocaleString("en-US");
    var text = say("famAlmost", { fam: md(fam.name || "The family"), lv: p.level + 1, left: left }) + (eta ? "\n-# At today's pace: about " + etaWords(eta.ms) : "");
    postFor("almost", s.lvHook, dress("Family", text), function () { var n = load(); delete n.famAlmost; save(n); });
  }

  // ===== Rank suggestions =====
  // From the last 30 saved days and the war attendance: Soldiers who are ready for Capo, and Capos worth a talk.
  // Ready: 7+ saved days, 100+ on at least 80% of them, and fought in at least 75% of the wars tracked for them.
  // Check: 3+ days in a row at 0, under 40% of days at 100+, or (with 3+ wars) fought in under a third.
  var RANKS = { soldier: "Soldier", capo: "Capo", counselor: "Counselor", godfather: "Godfather" }, ADVICE_DAYS = 30, ADVICE_MIN_DAYS = 7;
  function rankAdvice(s) {
    var h = s.hist || {}, mid = dayStart(Date.now()), keys = [], att = attendance(s, members(last.fam));
    for (var i = 1; i <= ADVICE_DAYS; i++) { keys.push(dayKey(mid - i * DAY)); }
    var rows = members(last.fam).map(function (m) {
      var rec = keys.filter(function (k) { return h[k] && h[k][m.id]; }), full = rec.filter(function (k) { return h[k][m.id].ap >= FULL; }).length, a = att[m.id] || { fought: 0, wars: 0 };
      return { m: m, days: rec.length, full: full, rate: rec.length ? full / rec.length : 0, wars: a.wars, fought: a.fought, idle: idleDays(s, m.id, mid), streak: fullStreak(s, m.id, mid) };
    });
    var why = function (r) {
      return r.full + "/" + r.days + " days at 100+" + (r.streak >= 3 ? " · 🔥 " + r.streak + " in a row" : "") + (r.wars ? " · fought " + r.fought + "/" + r.wars + " wars" : "") + (r.idle >= 2 ? " · 💤 " + r.idle + " days at 0" : "");
    };
    var ready = rows.filter(function (r) { return r.m.rank === "soldier" && r.days >= ADVICE_MIN_DAYS && r.rate >= 0.8 && (!r.wars || r.fought / r.wars >= 0.75); })
      .sort(function (a, b) { return b.rate - a.rate || b.streak - a.streak; });
    var check = rows.filter(function (r) { return r.m.rank === "capo" && (r.idle >= 3 || r.days >= ADVICE_MIN_DAYS && r.rate < 0.4 || r.wars >= 3 && r.fought / r.wars < 1 / 3); })
      .sort(function (a, b) { return a.rate - b.rate; });
    var days = keys.filter(function (k) { return h[k]; }).length, wars = Object.keys(att).reduce(function (x, id) { return Math.max(x, att[id].wars); }, 0);
    return { ready: ready, check: check, why: why, days: days, wars: wars };
  }
  // Who to replace when the family needs a seat. Weakness is out of 100: 60 for activity, 20 for not being linked to Discord, 20 for missed wars.
  // Activity is two thirds reaching 100 (each finished day counts up to 100, and the last 7 days weigh as much as the whole 30, so someone who has recently
  // stopped shows up) and one third the average points against the family's median, because most members pass 100 and it would otherwise rank them alike. Without Discord links on this PC (or with too few wars) those parts aren't counted, and the score is scaled back up to 100.
  // Left out: the Godfather and Counselors, members marked away, and anyone with under 3 finished days to judge.
  var WEAK_DAYS = 30, WEAK_RECENT = 7, WEAK_MIN_DAYS = 3, WEAK_MIN_WARS = 3, WEAK_SHOW = 5, weakAll = false;
  function weakest(s) {
    var mid = dayStart(Date.now()), list = members(last.fam), att = attendance(s, list), linked = s.links && Object.keys(s.links).length > 0, out = { rows: [], away: 0, young: 0 };
    list.forEach(function (m) {
      if (m.rank === "godfather" || m.rank === "counselor") { return; }
      if (awayUntil(s, m.id)) { out.away++; return; }
      var days = 0, full = 0, zero = 0, sum = 0, capped = 0, recent = 0, recentDays = 0;
      for (var i = 1; i <= WEAK_DAYS; i++) {
        var t = mid - i * DAY, r = s.hist && s.hist[dayKey(t)], ap = r && r[m.id] ? r[m.id].ap : i === 1 ? m.yesterday : null;
        if (ap == null || m.joinedAt > t) { continue; }
        ap = +ap || 0;
        days++; sum += ap; capped += Math.min(ap, FULL);
        if (ap >= FULL) { full++; }
        if (!ap) { zero++; }
        if (i <= WEAK_RECENT) { recent += Math.min(ap, FULL); recentDays++; }
      }
      if (days < WEAK_MIN_DAYS) { out.young++; return; }
      var a = att[m.id] || { fought: 0, wars: 0 };
      out.rows.push({ m: m, reach: (capped / days + recent / recentDays) / 2 / FULL, days: days, full: full, zero: zero, avg: Math.round(sum / days), noDiscord: linked && !s.links[m.id], fought: a.fought, wars: a.wars, idle: idleDays(s, m.id, mid) });
    });
    var avgs = out.rows.map(function (r) { return r.avg; }).sort(function (x, y) { return x - y; }), median = avgs[avgs.length >> 1] || 1;
    out.rows.forEach(function (r) {
      var hasWars = r.wars >= WEAK_MIN_WARS, most = 60 + (linked ? 20 : 0) + (hasWars ? 20 : 0), act = r.reach * 2 / 3 + Math.min(1, r.avg / median) / 3;
      r.score = Math.round(((1 - act) * 60 + (r.noDiscord ? 20 : 0) + (hasWars ? (1 - r.fought / r.wars) * 20 : 0)) / most * 100);
    });
    out.rows.sort(function (x, y) { return y.score - x.score || x.m.level - y.m.level; });
    return out;
  }
  function weakWhy(r) {
    return "about " + r.avg.toLocaleString("en-US") + " points a day · " + r.full + "/" + r.days + " days at 100+" + (r.idle >= 2 ? " · 💤 " + r.idle + " days at 0 now" : r.zero ? " · " + r.zero + " at 0" : "")
      + (r.noDiscord ? " · not on Discord" : "") + (r.wars ? " · fought " + r.fought + "/" + r.wars + " wars" : "");
  }
  function seatsLine(fam) {
    var cap = +fam.capacity, n = fam.members.length;
    return cap ? n + " of " + cap + " seats taken" + (cap > n ? ": " + (cap - n) + " free, so nobody has to go yet." : ", so a new member needs a free seat.") : "";
  }
  function weakHtml(s) {
    var w = weakest(s), linked = s.links && Object.keys(s.links).length > 0, seats = seatsLine(last.fam), rows = weakAll ? w.rows : w.rows.slice(0, WEAK_SHOW), left = [];
    if (w.away) { left.push(w.away + " marked away"); }
    if (w.young) { left.push(w.young + " too new to judge"); }
    var h = "<div class='st' style='color:var(--fg)'><b>🔻 Weakest members</b></div><div class='st'>" + (seats ? esc(seats) + " " : "") + "Weakest first, out of 100"
      + "<span title='Activity over the last 30 days, with the last 7 counting extra" + (linked ? ", not being on Discord" : "") + " and missed wars. Leaders are left out.'> (what counts?)</span>."
      + (left.length ? " Left out: " + left.join(", ") + "." : "") + (linked ? "" : " Discord only counts on the PC with the member links.") + "</div>";
    if (!w.rows.length) { return h + "<div class='st'>Nobody to judge yet.</div>"; }
    if (w.rows[0].days < ADVICE_MIN_DAYS) { h += "<div class='st wait'>Only " + w.rows[0].days + " days of history so far, so treat this as a rough guide.</div>"; }
    h += "<table class='adv'><tbody>" + rows.map(function (r) {
      return "<tr><td><a class='who' href='/game/player/" + esc(r.m.id) + "' title='Open profile'>" + esc(r.m.name) + "</a> <span class='idle'>" + esc(RANKS[r.m.rank] || r.m.rank) + " · lv " + r.m.level + "</span></td><td><b>" + r.score + "</b> · " + esc(weakWhy(r)) + "</td></tr>";
    }).join("") + "</tbody></table>";
    if (w.rows.length > WEAK_SHOW) { h += "<div class='row'><button type='button' data-weakall>" + (weakAll ? "Show the " + WEAK_SHOW + " weakest" : "Show all " + w.rows.length) + "</button></div>"; }
    return h;
  }
  function ranksHtml(s) {
    var a = rankAdvice(s), h = "";
    h += "<div class='st'>Based on the last " + a.days + " saved day" + (a.days === 1 ? "" : "s") + " (of " + ADVICE_DAYS + ") and " + a.wars + " tracked war" + (a.wars === 1 ? "" : "s") + ". Suggestions only; you decide.</div>";
    if (a.days < ADVICE_MIN_DAYS) { h += "<div class='st wait'>Promotions need at least " + ADVICE_MIN_DAYS + " saved days of history (" + a.days + " so far). Capo checks already work.</div>"; }
    if (s.webhook) { h += "<div class='row'><button type='button' data-postranks>Post to leadership chat</button></div>"; }
    var block = function (title, list, empty) {
      return "<div class='st' style='color:var(--fg)'><b>" + title + "</b></div>" + (list.length ? "<table class='adv'><tbody>" + list.map(function (r) {
        return "<tr><td>" + esc(r.m.name) + " <span class='idle'>" + esc(RANKS[r.m.rank] || r.m.rank) + " · lv " + r.m.level + "</span></td><td>" + esc(a.why(r)) + "</td></tr>";
      }).join("") + "</tbody></table>" : "<div class='st'>" + empty + "</div>");
    };
    h += block("⬆️ Ready for Capo", a.ready, "Nobody yet: Soldiers need 100+ on 80% of their days and 75% war attendance.");
    h += block("👀 Capos to check", a.check, "All Capos are doing fine.");
    h += weakHtml(s);
    return h;
  }
  function postRanks() {
    var s = load(), a = rankAdvice(s), line = function (r) { return "**" + md(r.m.name) + "** (lv " + r.m.level + ") — " + a.why(r); }, weak = weakest(s).rows.slice(0, WEAK_SHOW);
    if (!s.webhook) { return Promise.resolve(); }
    return postFor("ranks", s.webhook, {
      username: "Syndicate Activity", allowed_mentions: { parse: [] },
      embeds: [{
        title: "👑 Rank suggestions",
        description: ("⬆️ **Ready for Capo**\n" + (a.ready.length ? a.ready.map(line).join("\n") : "Nobody yet.")
          + "\n\n👀 **Capos to check**\n" + (a.check.length ? a.check.map(line).join("\n") : "All Capos are doing fine.")
          + "\n\n🔻 **Weakest members**\n" + (weak.length ? weak.map(function (r) { return "**" + md(r.m.name) + "** (lv " + r.m.level + ", " + r.score + "/100) — " + weakWhy(r); }).join("\n") : "Nobody to judge yet.")).slice(0, 4000),
        color: 0xffbf30,
        footer: { text: "Last " + a.days + " saved days and " + a.wars + " tracked wars. Suggestions only." }
      }]
    });
  }

  // ===== Boost reminders =====
  // The family's XP and cash boosts (+10% / +25% for 7 days) are in family.private: xpBoost, xpBoostUntil, cashBoost, cashBoostUntil.
  // Leadership chat: a day before the end, an hour before, and when it ran out. Family chat: when a new boost starts.
  // s.boosts = {xp|cash: {until, pct, d24, h1, ended}}; the first look stays quiet.
  var BOOSTS = { xp: "XP", cash: "Cash" };
  function checkBoosts() {
    var s = load(), p = last && last.fam.private;
    if (!p || !canPost("boost") || !canPost("boostfam")) { return; }
    var now = Date.now(), lead = [], fam = [], changed = false, reminded = false;
    s.boosts = s.boosts || {};
    Object.keys(BOOSTS).forEach(function (k) {
      var until = p[k + "BoostUntil"] ? new Date(p[k + "BoostUntil"]).getTime() : 0, pct = +p[k + "Boost"] || 0, b = s.boosts[k], name = BOOSTS[k];
      if (!b) { s.boosts[k] = { until: until, pct: pct, d24: until - now <= DAY, h1: until - now <= HOUR, ended: until <= now }; changed = true; return; }
      var t = Math.round(until / 1000);
      if (until !== b.until && until > now) {
        if (until > b.until) { fam.push(say("boostOn", { pct: pct, name: name, until: "<t:" + t + ":f>" })); }
        s.boosts[k] = { until: until, pct: pct, d24: until - now <= DAY, h1: until - now <= HOUR, ended: false }; changed = true; return;
      }
      if (until > now) {
        if (b.pct !== pct) { b.pct = pct; changed = true; }
        var again = " Buy it again on the Family tab to keep it running.";
        if (!b.h1 && until - now <= HOUR) { b.h1 = b.d24 = true; changed = reminded = true; lead.push("⏰ The **+" + pct + "% " + name + " boost** ends <t:" + t + ":R>!" + again); }
        else if (!b.d24 && until - now <= DAY) { b.d24 = true; changed = reminded = true; lead.push("⏳ The **+" + pct + "% " + name + " boost** ends <t:" + t + ":R> (<t:" + t + ":f>)." + again); }
      } else if (b.until && !b.ended) { b.ended = true; changed = true; lead.push("⌛ The **+" + b.pct + "% " + name + " boost** has ended." + " Buy a new one on the Family tab."); }
    });
    if (reminded) { var gl = renewGold(p, now); if (gl) { lead.push(gl); } }
    if (changed) { save(s); }
    if (lead.length && s.webhook) { postFor("boost", s.webhook, shout(lead.join("\n"))); }
    if (fam.length && s.lvHook) { postFor("boostfam", s.lvHook, dress("Family", fam.join("\n\n"))); }
  }
  // Added to the "ends in a day / an hour" reminders: what renewing at +25% costs for every boost ending within a day,
  // against the family treasury, so there's time to collect donations if gold is missing.
  function renewGold(p, now) {
    var price = p.boostPrices && +p.boostPrices.high, gold = +p.treasury || 0;
    if (!price || p.treasury == null) { return ""; }
    var n = Object.keys(BOOSTS).filter(function (k) { var u = boostEnd(p, k); return u > now && u - now <= DAY; }).length || 1, need = price * n;
    return "💰 Renewing at +" + AUTO_PCT + "% costs " + price.toLocaleString("en-US") + " gold" + (n > 1 ? " each (" + need.toLocaleString("en-US") + " for both)" : "")
      + "; the treasury has " + gold.toLocaleString("en-US") + "."
      + (gold < need ? " ⚠️ **" + (need - gold).toLocaleString("en-US") + " gold missing**: time to collect donations!" : " ✅ Enough gold.");
  }

  // Boosts are bought by hand only: the Buy button on an ended boost gets +25% for 7 days.
  var AUTO_PCT = 25;
  function boostEnd(p, k) { return p[k + "BoostUntil"] ? new Date(p[k + "BoostUntil"]).getTime() : 0; }

  // ===== Donation shout-outs =====
  // A thank-you in the family chat for every single donation of 500 gold or more, louder for bigger ones. Read every 5 minutes
  // from the treasury ledger (the game's own query behind the Family tab's account page: {ledger: [{id, userId, userName, kind, amount}]}).
  // s.donSeen = highest ledger entry id handled; the first look stays quiet about older donations.
  var DON_MIN = 500, DON_EVERY = 5 * 60000, donAt = 0, donBusy = false;
  var DON_SHOUTS = [[10000, "don3"], [2000, "don2"], [DON_MIN, "don1"]];
  function checkDonations() {
    var s = load();
    if (!s.lvHook || !last || !client || donBusy || Date.now() - donAt < DON_EVERY || !canPost("donation")) { return; }
    donAt = Date.now(); donBusy = true;
    var famId = last.fam.id;
    familyQueries().then(function (q) {
      return q.account ? client.fetchQuery(Object.assign({}, q.account(famId), { staleTime: 60000 })) : null;
    }).then(function (acc) {
      var led = acc && acc.ledger;
      if (!led || !last) { return; }
      var s2 = load(), seen = s2.donSeen, top = seen || 0, hits = [];
      led.forEach(function (e) {
        var id = +e.id;
        if (!(id > 0)) { return; } // negative ids are the game's own not-yet-confirmed entries
        top = Math.max(top, id);
        if (seen != null && id > seen && /donat/i.test(e.kind || "") && +e.amount >= DON_MIN && Date.now() - +new Date(e.createdAt) < DAY) { hits.push(e); }
      });
      if (top !== seen) { s2.donSeen = top; save(s2); } // saved before posting so a second game tab doesn't post it too
      if (!hits.length) { return; }
      hits.sort(function (a, b) { return a.id - b.id; });
      var byId = {}, users = [];
      members(last.fam).forEach(function (m) { byId[m.id] = m; });
      var text = hits.map(function (e) {
        var m = byId[String(e.userId)] || { id: String(e.userId), name: e.userName || "Someone" }, gold = +e.amount;
        return say(DON_SHOUTS.filter(function (x) { return gold >= x[0]; })[0][1], { who: who(s2, m, users), gold: gold.toLocaleString("en-US") });
      }).join("\n\n");
      postFor("donation", s2.lvHook, dress("Money", text, users), function () { var n = load(); n.donSeen = seen; save(n); });
    }).catch(function () {}).then(function () { donBusy = false; });
  }

  // ===== War debrief =====
  // After a war's result is posted, its replay is loaded: fighters duel one at a time, and the winner stays in
  // with the health they have left. Per fighter: duels won (round_result), damage (attack/consumable), biggest hit, crits.
  // War channel: MVP (pinged if linked) and every fighter of ours. Leadership chat: who didn't fight, and attendance so far.
  // s.wars[id].debrief marks it done; who fought is kept per war in s.warFought (see War attendance below).
  function fighterId(f) { return String(f.id != null ? f.id : f.character && f.character.id); }
  function fighterName(f) { return f.name || f.login || f.character && (f.character.name || f.character.login) || "#" + fighterId(f); }
  // Replay fighters have no level, only XP (the game works levels out from XP), so the level comes from that.
  function fighterLevel(f) {
    var c = f.character || {}, lv = +(f.level || c.level) || 0, xp = typeof f.xp === "number" ? f.xp : typeof c.xp === "number" ? c.xp : null;
    return lv || (xp != null ? levelOfXp(xp) : 0);
  }
  // Per-fighter numbers from a replay, each side sorted best first (duels won, then damage).
  // In a defence the game also puts in members who didn't register, at half health (the replay's initialHealth =
  // {fighter id: share of full health}, missing = full): those are marked auto, they didn't sign up.
  function fighterStats(fam, w, rp) {
    var attack = w.attackerId === fam.id, st = {}, hp = rp.initialHealth || {};
    var ours = (attack ? rp.attackers : rp.defenders) || [], theirs = (attack ? rp.defenders : rp.attackers) || [];
    ours.concat(theirs).forEach(function (f, i) {
      var id = fighterId(f), h = +hp[id];
      st[id] = { f: f, ours: i < ours.length, name: fighterName(f), level: fighterLevel(f), wins: 0, dmg: 0, best: 0, crits: 0, died: false,
        auto: !attack && i < ours.length && hp[id] != null && h < 1 };
    });
    (rp.events || []).forEach(function (e) {
      if (e.type === "attack" || e.type === "consumable") {
        var a = st[String(e.from)], dmg = (+e.damage || 0) + (+e.secondDamage || 0);
        if (a) { a.dmg += dmg; a.best = Math.max(a.best, dmg); if (e.isCrit) { a.crits++; } }
      } else if (e.type === "round_result") { if (st[String(e.winner)]) { st[String(e.winner)].wins++; } }
      else if (e.type === "character_died") { if (st[String(e.id)]) { st[String(e.id)].died = true; } }
    });
    var rank = function (a, b) { return b.wins - a.wins || b.dmg - a.dmg; }, all = Object.keys(st).map(function (k) { return st[k]; });
    return { us: all.filter(function (x) { return x.ours; }).sort(rank), them: all.filter(function (x) { return !x.ours; }).sort(rank) };
  }
  function fighterMember(fam, x) { return members(fam).filter(function (m) { return m.id === fighterId(x.f) || m.name === x.name; })[0]; }
  // Adds one to the MVP's count for the leaderboard, once per war (s.records.mvpWars = {war id: true}).
  function countMvp(s, fam, w, mvp) {
    var r = ensureRecords(s);
    r.mvpWars = r.mvpWars || {};
    if (!mvp || !(mvp.wins || mvp.dmg) || r.mvpWars[w.id]) { return; }
    r.mvpWars[w.id] = true;
    var mm = fighterMember(fam, mvp), mk = mm ? mm.id : fighterId(mvp.f);
    r.mvps[mk] = { name: mm ? mm.name : mvp.name, n: (r.mvps[mk] ? r.mvps[mk].n : 0) + 1 };
  }
  // Adds the war to won/lost, once per war (s.records.warIds = {war id: true}).
  function countWar(s, fam, w) {
    var r = ensureRecords(s);
    r.warIds = r.warIds || {};
    if (w.status !== "finished" || r.warIds[w.id]) { return; }
    r.warIds[w.id] = true;
    r.wars[w.winnerId === fam.id ? "won" : "lost"]++;
  }
  // ===== War attendance =====
  // The game lets a member fight only if they had been in the family for 12 hours when the war was declared (it says
  // "You needed 12 hours of membership when this war was declared"); a war is declared 10 hours before its battle.
  // So attendance counts, per member, only the wars they could have joined. s.warFought = {war id: {at: declared, ids: [member ids who fought],
  // auto: [member ids the game put in without registering (defence only), not counted as fought], hp: true once that was checked}};
  // the join time comes from the game's member data (joinedAt), or else from when the script first saw them join (s.joinSeen).
  var WAR_WAIT_HOURS = 12, WAR_PREP_HOURS = 10;
  function declaredAt(w) { return +new Date(w.declaredAt || w.createdAt || 0) || startOf(w) - WAR_PREP_HOURS * HOUR; }
  function joinTime(s, m) { return m.joinedAt || s.joinSeen && s.joinSeen[m.id] || 0; }
  function couldFight(s, m, at) {
    if (m.backAt && at >= m.goneAt && at < m.backAt + WAR_WAIT_HOURS * HOUR) { return false; } // away, or back too recently
    var j = joinTime(s, m); return !j || j + WAR_WAIT_HOURS * HOUR <= at; // unknown join time: counted
  }
  function recordFought(s, fam, w, us) {
    var ids = [], auto = [];
    us.forEach(function (x) { var m = fighterMember(fam, x), to = x.auto ? auto : ids; if (m && to.indexOf(m.id) < 0) { to.push(m.id); } });
    if (!ids.length && !auto.length) { return false; } // fighters couldn't be matched to members
    s.warFought = s.warFought || {};
    s.warFought[w.id] = { at: declaredAt(w), ids: ids, auto: auto, hp: true };
    return true;
  }
  // {member id: {fought, wars}} over the recorded wars each member could have joined. Before any war is recorded per war,
  // the old running count (s.attend, kept by versions before 2.1.0) is used.
  function attendance(s, list) {
    var wf = s.warFought, o = {};
    if (!wf || !Object.keys(wf).length) { return s.attend || {}; }
    list.forEach(function (m) {
      var a = o[m.id] = { fought: 0, wars: 0 };
      Object.keys(wf).forEach(function (id) {
        if (!couldFight(s, m, wf[id].at)) { return; }
        a.wars++; if (wf[id].ids.indexOf(m.id) >= 0) { a.fought++; }
      });
    });
    return o;
  }
  // One-time: the wars in the game's list, recorded per war from their replays, so past attendance follows the 12-hour rule too.
  // Run again once by 2.33.2 (s.attendHp) for the defences recorded before members put in without registering were told apart.
  var attendFilling = false, attendNext = 0;
  function backfillAttendance() {
    var s0 = load();
    if (attendFilling || !last || !last.fam.private || !s0.webhook || s0.attendFilled && s0.attendHp || Date.now() < attendNext) { return; }
    attendFilling = true; attendNext = Date.now() + 5 * 60000; // a failed try waits 5 minutes (redraw() runs this again at once)
    var fam = last.fam;
    familyQueries().then(function (q) {
      if (!q.war) { return false; }
      var rec = function (w) { return s0.warFought && s0.warFought[w.id]; };
      var todo = warsOf(fam).filter(function (w) { return w.status === "finished" && (!rec(w) || !rec(w).hp && w.defenderId === fam.id); }), ok = true;
      return todo.reduce(function (chain, w, i) {
        return chain.then(function () { return i ? wait(SCAN_GAP) : null; }).then(function () { return warDetail(w.id); }).then(function (det) {
          if (!det || !det.replay || !det.replay.events || !det.replay.events.length) { return; }
          var s2 = load(); if (recordFought(s2, fam, w, fighterStats(fam, w, det.replay).us)) { save(s2); }
        }).catch(function () { ok = false; });
      }, Promise.resolve()).then(function () { return ok; });
    }).then(function (ok) {
      if (ok) { var s3 = load(); s3.attendFilled = true; s3.attendHp = true; save(s3); }
    }).catch(function () {}).then(function () { attendFilling = false; redraw(); });
  }

  // ===== Attack now =====
  // In the war planner, "Attack now" on a family that can be attacked sends the same "declare" command as the Family tab's Attack
  // button, once, after a confirmation. Only Godfathers and Counselors can declare. Nothing is ever declared by itself.
  var attackBusy = false, attackNote = "";
  // The member's own family rank (soldier, capo, counselor, godfather), "" when the game hasn't said.
  function myRank() { var p = last && last.fam && last.fam.private; return p && RANKS[p.rank] ? p.rank : ""; }
  // Counselors (and the Godfather) get the war planner in the Family Panel too.
  function warTabOk() { var r = myRank(); return r === "counselor" || r === "godfather"; }
  function canDeclare(p) { return !!p && (!p.rank || p.rank === "godfather" || p.rank === "counselor"); }
  function attackNow(id) {
    var s = load(), t = targets(s).filter(function (x) { return String(x.id) === String(id); })[0];
    if (!t || attackBusy || !last) { return; }
    var c = t.ratio ? chance(s, t.ratio) : null, famId = last.fam.id;
    if (!confirm("Declare war on " + t.name + " now?" + (c != null ? "\n\nWin chance ~" + c + "%." : ""))) { return; }
    attackBusy = true; attackNote = ""; redraw();
    familyCommand().then(function (fn) {
      return fn({ data: { requestId: crypto.randomUUID(), command: { action: "declare", familyId: famId, opponentId: t.id } } });
    }).then(function () {
      attackNote = "✅ War declared on " + t.name + " at " + clock(Date.now()) + ". Register for it on the Family tab.";
      refreshFamily();
    }, function (e) { attackNote = "⚠️ Couldn't declare war on " + t.name + ". The game said: " + (e && e.message || e); })
      .then(function () { attackBusy = false; redraw(); });
  }
  function attackStatus() {
    return attackNote ? "<div class='st " + (/^✅/.test(attackNote) ? "ok" : "bad") + "'>" + esc(attackNote) + "</div>" : "";
  }

  // ===== Update notes =====
  // The first time a new version runs on a PC with the leadership webhook, it posts the CHANGES since the version that
  // ran before (s.lastVersion). Versions are major.minor.patch.
  function verCmp(a, b) {
    var x = String(a).split("."), y = String(b).split(".");
    for (var i = 0; i < Math.max(x.length, y.length); i++) { var d = (+x[i] || 0) - (+y[i] || 0); if (d) { return d; } }
    return 0;
  }
  // Family Panel change notes for the members' panel channel (s.panelHook), posted by the leader's panel once a new version runs:
  // only versions that changed the member panel have a note here. img: a picture in the repo's notes folder.
  // s.panelNote = the newest note posted from this PC. The first time, only the newest note goes out; after that, every newer one.
  var MEMBER_NOTES = {
    "2.65.2": { text: "• 🏴 **Family card**, for Counselors: a new **With gear** box. Press 🔍 Check and it loads everyone in both families with their real gear (about a second each) and plays the war out, then shows our win chance and how many we'd lose.", img: "notes/2.65.2.png" },
    "2.64.1": { text: "• 🏴 **Family card**: open another family's page and a strip shows our **war chance** against them, their strength and levels next to ours, whether they can be **attacked right now** (or when they're free) and our past wars with them. Just information, nothing gets declared.", img: "notes/2.64.1.png" },
    "2.63.2": { text: "• ⚔️ **Player card**: open anyone's profile in the game and a small card pops up with your **win chance** against them, the **honor** you'd win or lose, how many times you attacked them today and your past fights with them. Drag it where you like, × closes it.", img: "notes/2.63.2.png" },
    "2.62.0": { text: "• ⚔️ **Duels tab**: scan the players around your rank and see your win chance and the honor for each fight. It also shows your damage and where your next stat points help most.\n"
      + "• 🚔 **Police odds**: a switch to hide yours or the family's, if you don't want to see them.\n"
      + "• 🏴 **Counselors** get a War tab: our current wars, and a scan for the next family to attack.", img: "notes/2.62.0.png" },
    "2.62.7": { text: "• 🚔 **Police odds** now count only fights you won. Fights from before 2.60 (won and lost mixed) are left out, so the numbers may look smaller, but the odds are right now. Thanks to PeterPage for the fix!", img: "notes/2.62.7.png" },
    "2.62.6": { text: "• ⚔️ **Duels tab**: a quick **10** scan (10 places above you, 5 below), next to 25 and 50. The 100 scan is gone.", img: "notes/2.62.6.png" },
    "2.62.5": { text: "• 🎩 **Duels tab**: family members now show up in the scan too, marked 🎩. Press *Scan again* to see them.", img: "notes/2.62.5.png" }
  };
  var NOTES_RAW = "https://raw.githubusercontent.com/albidzn/syndicate-tools/main/";
  function announcePanelNotes() {
    var s = load();
    if (!s.panelHook || !last || !canPost("panelnotes")) { return; }
    var was = s.panelNote;
    var vers = Object.keys(MEMBER_NOTES).filter(function (v) { return verCmp(v, VERSION) <= 0 && (!was || verCmp(v, was) > 0); }).sort(verCmp);
    if (!was) { vers = vers.slice(-1); }
    if (!vers.length) { return; }
    s.panelNote = vers[vers.length - 1]; delete s.panelVersion; save(s); // saved first, so a second game tab doesn't post it too
    postFor("panelnotes", s.panelHook, {
      username: "Syndicate Family Panel", content: s.warRole ? "<@&" + s.warRole + ">" : "", allowed_mentions: { parse: [], roles: s.warRole ? [s.warRole] : [] },
      embeds: vers.slice(-9).map(function (v) {
        var n = MEMBER_NOTES[v];
        return { title: "🎩 Family Panel v" + v, description: n.text + "\n\n**Update:** Tampermonkey → Dashboard → *Check for updates*, then reload the game.", color: 0xff4b5c, image: n.img ? { url: NOTES_RAW + n.img } : undefined };
      })
    }, function () { var n = load(); if (was) { n.panelNote = was; } else { delete n.panelNote; } save(n); });
  }
  function announceVersion() {
    var s = load();
    if (!s.webhook || !last || s.lastVersion === VERSION || !canPost("version")) { return; }
    var was = s.lastVersion, since = was || "0";
    var vers = Object.keys(CHANGES).filter(function (v) { return verCmp(v, since) > 0 && verCmp(v, VERSION) <= 0; }).sort(verCmp).reverse();
    s.lastVersion = VERSION; save(s); // saved before posting so a second game tab doesn't post it too
    if (!vers.length) { return; }
    postFor("version", s.webhook, {
      username: "Syndicate Activity", allowed_mentions: { parse: [] },
      embeds: [{
        title: "🆕 Syndicate tools updated to v" + VERSION,
        description: vers.map(function (v) { return (vers.length > 1 ? "**v" + v + "**\n" : "") + CHANGES[v].map(function (c) { return "• " + c; }).join("\n"); }).join("\n\n").slice(0, 4000),
        color: 0x5865f2,
        footer: { text: "Installed automatically by Tampermonkey" + (was ? " · was v" + was : "") }
      }]
    }, function () { var n = load(); if (was) { n.lastVersion = was; } else { delete n.lastVersion; } save(n); });
  }

  // One-time catch-up for the wars in the game's list from before the records counted them: won/lost for every finished
  // war, and each war's MVP from its replay, loaded one at a time. Counts made by v1.19 (without war ids) are redone here.
  var backfilling = false, backfillNext = 0;
  function backfillWars() {
    var s0 = load();
    if (backfilling || !last || !last.fam.private || !(s0.boardHook || s0.warHook) || s0.records && s0.records.backfilled || Date.now() < backfillNext) { return; }
    backfilling = true; backfillNext = Date.now() + 5 * 60000; // a failed try waits 5 minutes (redraw() runs this again at once)
    var fam = last.fam;
    familyQueries().then(function (q) {
      if (!q.war) { return false; } // the game's war loader isn't available yet: try again later
      var s = load(), r = ensureRecords(s);
      if (!r.warIds) { r.wars = { won: 0, lost: 0 }; r.warIds = {}; }
      if (!r.mvpWars) { r.mvps = {}; r.mvpWars = {}; }
      var done = warsOf(fam).filter(function (w) { return w.status === "finished"; });
      done.forEach(function (w) { countWar(s, fam, w); });
      save(s);
      return done.filter(function (w) { return !r.mvpWars[w.id]; }).reduce(function (chain, w, i) {
        return chain.then(function () { return i ? wait(SCAN_GAP) : null; }).then(function () { return warDetail(w.id); }).then(function (det) {
          if (!det || !det.replay || !det.replay.events || !det.replay.events.length) { return; }
          var s2 = load(); countMvp(s2, fam, w, fighterStats(fam, w, det.replay).us[0]); save(s2);
        }).catch(function () {});
      }, Promise.resolve()).then(function () { return true; });
    }).then(function (ok) {
      if (ok) { var s3 = load(); ensureRecords(s3).backfilled = true; save(s3); boardNext = 0; }
    }).catch(function () {}).then(function () { backfilling = false; redraw(); });
  }
  function buildDebrief(s, fam, w, det) {
    var rp = det.replay, attack = w.attackerId === fam.id, users = [], fs = fighterStats(fam, w, rp), us = fs.us, them = fs.them;
    var member = function (x) { return fighterMember(fam, x); };
    us.forEach(function (x) { if (!x.level) { var m = member(x); x.level = m && +m.level || 0; } }); // no XP in the replay: the family list's level
    var known = function (a) { return a.filter(function (x) { return x.level > 0; }); };
    var label = function (x) { var m = member(x); return m ? who(s, m, users) : "**" + md(x.name) + "**"; };
    var line = function (x, i) {
      // Fighters further back in the queue may never get their turn before the battle is decided.
      if (!x.dmg && !x.wins && !x.died) { return medal(i) + " **" + md(x.name) + "** — ⏳ didn't get a turn (battle was already decided)"; }
      return medal(i) + " " + (i === 0 ? label(x) : "**" + md(x.name) + "**") + " — " + x.wins + " duel" + (x.wins === 1 ? "" : "s") + " won · "
        + x.dmg.toLocaleString("en-US") + " dmg · 💥 " + x.best.toLocaleString("en-US") + (x.crits ? " · " + x.crits + " crit" + (x.crits === 1 ? "" : "s") : "") + (x.died ? "" : " · 🛡️ survived");
    };
    var avg = function (a) { return a.length ? Math.round(a.reduce(function (t, x) { return t + x.level; }, 0) / a.length) : 0; };
    var won = w.winnerId === fam.id, foe = md(nameOf(attack ? w.defender : w.attacker)), mvp = us[0], best = them[0];
    countMvp(s, fam, w, mvp); // for the leaderboard's "most MVPs" (the caller saves s)
    var text = "📜 **War debrief · " + (won ? "🏆 Victory" : "💀 Defeat") + " " + (attack ? "attacking " : "defending against ") + foe + "**\n"
      + (mvp ? "🏅 **MVP: " + label(mvp) + "** — " + mvp.wins + " duel" + (mvp.wins === 1 ? "" : "s") + " won, " + mvp.dmg.toLocaleString("en-US") + " damage!" : "");
    var desc = "**Our fighters** (" + us.length + (known(us).length ? ", avg lv " + avg(known(us)) : "") + ")\n" + (us.length ? us.map(line).join("\n") : "Nobody fought for us.")
      + (best ? "\n\n😈 **Their best:** " + md(best.name) + (best.level ? " (lv " + best.level + ")" : "") + " — " + best.wins + " duel" + (best.wins === 1 ? "" : "s") + " won · " + best.dmg.toLocaleString("en-US") + " dmg" : "")
      + "\n\n-# Fighters: us " + us.length + " vs them " + them.length + " · duels fight one at a time, the winner stays in";
    var warMsg = { username: "Syndicate Wars", allowed_mentions: { parse: [], users: users.slice(0, 1) },
      content: text.slice(0, 2000), embeds: [{ description: desc.slice(0, 4000), color: won ? 0x00cc00 : 0xcc0000 }] };
    // Attendance: which current members fought, out of those who were allowed to (12 hours in the family when it was declared).
    if (!recordFought(s, fam, w, us)) { return { war: warMsg, lead: null }; } // fighters couldn't be matched to members
    var ids = s.warFought[w.id].ids, auto = s.warFought[w.id].auto || [], at = s.warFought[w.id].at, list = members(fam), att = attendance(s, list);
    var allowed = list.filter(function (m) { return couldFight(s, m, at); }), tooNew = list.filter(function (m) { return !couldFight(s, m, at); });
    var missing = allowed.filter(function (m) { return ids.indexOf(m.id) < 0; });
    var unreg = missing.filter(function (m) { return auto.indexOf(m.id) >= 0; }), absent = missing.filter(function (m) { return auto.indexOf(m.id) < 0; });
    var foughtN = allowed.length - missing.length;
    var names = function (a) { return a.map(function (m) { var x = att[m.id] || { fought: 0, wars: 0 }; return "**" + md(m.name) + "** (" + x.fought + "/" + x.wars + " wars)"; }).join(", "); };
    var leadMsg = shout("🪖 **War attendance · " + (won ? "won" : "lost") + " vs " + foe + "**: " + foughtN + " of " + allowed.length + (attack ? " fought" : " registered")
      + (tooNew.length ? " (" + tooNew.length + " too new to fight)" : "") + "."
      + (unreg.length ? "\nDidn't register (the game put them in at half health): " + names(unreg) : "")
      + (absent.length ? "\nDidn't fight: " + names(absent) : "")
      + (missing.length ? "" : attack ? "\nEveryone who could fight did! 💪" : "\nEveryone who could registered! 💪")
      + (tooNew.length ? "\n-# Too new: " + tooNew.map(function (m) { return md(m.name); }).join(", ") + ". Members need " + WAR_WAIT_HOURS + " hours in the family when a war is declared; this war doesn't count for them." : ""));
    return { war: warMsg, lead: leadMsg };
  }
  var DEBRIEF_TRIES = 6, DEBRIEF_GAP = 5 * 60 * 1000;
  function checkDebriefs() {
    var s = load();
    if (!s.warHook || !last || !last.fam.private || !canPost("debrief")) { return; }
    var wars = warsOf(last.fam), now = Date.now();
    for (var i = 0; i < wars.length; i++) {
      var w = wars[i], d = s.wars && s.wars[w.id];
      // Only wars whose result was posted while the script ran; the replay may need a few minutes after the result.
      if (w.status !== "finished" || !d || !d.result || d.debrief || (d.dTries || 0) >= DEBRIEF_TRIES || now < (d.dNext || 0)) { continue; }
      d.dTries = (d.dTries || 0) + 1; d.dNext = now + DEBRIEF_GAP; save(s);
      busy.debrief = true;
      warDetail(w.id).then((function (w) {
        return function (det) {
          if (!det || !det.replay || !det.replay.events || !det.replay.events.length) { return; }
          var s2 = load(), out = buildDebrief(s2, last.fam, w, det);
          s2.wars[w.id].debrief = true; save(s2);
          postFor("debrief", s2.warHook, out.war);
          if (out.lead && s2.webhook) { postFor("attendance", s2.webhook, out.lead); }
        };
      })(w)).catch(function () {}).then(function () { busy.debrief = false; redraw(); });
      return;
    }
  }

  // Same look as the Mission Reader's dark panel, in the colors of the city you're in. The game keeps that in its
  // player data (query ["getMe"], field city: NEW_YORK / MIAMI / HONG_KONG); the Mission Reader's last city is the fallback.
  var CITY_LOOK = { NEW_YORK: "ny", MIAMI: "miami", HONG_KONG: "hk" };
  function city() {
    try {
      var q = client && client.getQueryCache().find({ queryKey: ["getMe"] }), me = q && q.state.data;
      var c = me && CITY_LOOK[me.city || me.user && me.user.city];
      if (c) { return c; }
      var r = JSON.parse(localStorage.getItem("mr-reader") || "{}").region;
      return r === "miami" || r === "hk" ? r : "ny";
    } catch (e) { return "ny"; }
  }
  var css = "#ID{--bg:#1d1015;--fg:#f4e7ea;--muted:#b2939b;--line:#2d1820;--strong:#43252f;--soft:#2a1720;--accent:#ff4b5c;--on-accent:#fff;--up:#f5a0b4;--input:#120a0e;"
    + "position:fixed;top:12px;right:12px;z-index:2147483646;scrollbar-width:thin;scrollbar-color:var(--strong) transparent;background:var(--bg);color:var(--fg);font:14px/1.4 system-ui,sans-serif;border:2px solid var(--accent);border-radius:10px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45),var(--glow,0 0 0 transparent);width:min(440px,calc(100vw - 24px));max-height:calc(100vh - 24px);overflow:auto;text-align:left}"
    + "#ID.miami{--bg:linear-gradient(180deg,#0e2430,#0a1820);--fg:#e4f5f6;--muted:#86aeb6;--line:#15333f;--strong:#21495a;--soft:#12303c;--accent:#22d3c5;--on-accent:#04242a;--up:#ff9ec4;--input:#071319}"
    + "#ID.hk{--bg:linear-gradient(180deg,#121637,#0b0e24);--fg:#e8eaff;--muted:#9097c6;--line:#1d2348;--strong:#2c3466;--soft:#1a2048;--accent:#4db2ff;--on-accent:#0b0e24;--up:#e7a3ff;--input:#080a1c;--glow:0 0 18px rgba(77,178,255,.35)}"
    + "#ID *{box-sizing:border-box}#ID.min{box-sizing:border-box;width:auto;padding:8px 10px}#ID.dragging{opacity:.9}"
    + "#ID.wide{width:min(620px,calc(100vw - 24px))}#ID tr.off td{opacity:.45}"
    + "#ID table.frank small{display:block;font-size:10px;color:var(--muted);white-space:nowrap}#ID table.frank tr.us td{background:var(--soft);font-weight:700}#ID table.frank tr.us td:first-child{box-shadow:inset 3px 0 var(--accent)}"
    + "#ID .filters label{display:flex;align-items:center;gap:4px;font-size:12px;color:var(--muted)}#ID .filters input{width:64px;margin:0;padding:5px 6px}"
    + "#ID button.name{border:0;padding:0;background:none;font:inherit;text-transform:none;letter-spacing:0;color:var(--fg);cursor:copy;text-align:left}#ID button.name:hover{color:var(--accent)}#ID td a{text-decoration:none}#ID a.who{color:inherit}#ID a.who:hover{color:var(--accent);text-decoration:underline}"
    + "#ID button.inv{margin:0;padding:2px 8px;font-size:10.5px}#ID .invd{font-size:11px;color:var(--up);white-space:nowrap;cursor:help}#ID tr.done td:nth-child(2){opacity:.6}"
    + "#ID .free{display:inline-block;font-size:11px;color:var(--up);white-space:nowrap}#ID tr.off .free{opacity:1}#ID .free.now{color:#93d36d}#ID tr.off td:nth-child(2){opacity:1}#ID tr.off td:nth-child(2) > :not(.free){opacity:.45}"
    + "#ID .top{display:flex;align-items:center;gap:6px;cursor:move;user-select:none}#ID .grow{flex:1}#ID .gearbox{margin:8px 0;padding:6px 8px;border:1px solid var(--line);border-radius:6px;font-size:12px}#ID .gearbox .gw{margin-top:4px}#ID .gear{font-size:11.5px;margin-top:3px;line-height:1.5}#ID .bad{color:#ff8a8a}#ID .mtitle{font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"
    + "#ID .t{font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
    + "#ID .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0 8px}#ID .stats.five{grid-template-columns:repeat(5,1fr);gap:5px}#ID .stats.five .stat{padding:6px 6px}#ID .stats.five .stat b{font-size:20px;white-space:nowrap}"
    + "#ID .stat b.wk i{display:inline-flex;vertical-align:1px;margin-right:2px;opacity:.85}#ID .stat b.wk i svg{width:12px;height:12px}#ID .stat[data-tip]{cursor:help}"
    + "#ID .war{display:inline-flex;cursor:help}#ID .war.no{color:var(--muted);opacity:.35}"
    + "#ID .stat{background:var(--soft);border-radius:8px;padding:6px 8px}#ID .stat b{display:block;font:normal 22px/1.1 Impact,'Arial Narrow',sans-serif;color:var(--accent);letter-spacing:.02em}#ID .stat span{font-size:10.5px;color:var(--muted)}"
    + "#ID table{width:100%;border-collapse:collapse;font-size:13px;font-variant-numeric:tabular-nums}"
    + "#ID th{font:600 10.5px/1.3 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.06em;color:var(--muted);text-align:right;padding:4px 6px;border-bottom:2px solid var(--strong);white-space:nowrap}#ID th.on{color:var(--accent)}"
    + "#ID td{text-align:right;padding:4px 6px;border-bottom:1px solid var(--line)}#ID th:nth-child(2),#ID td:nth-child(2){text-align:left}#ID td:first-child{color:var(--muted)}"
    + "#ID td.full{color:#93d36d;font-weight:700}#ID td.mid{color:#e8c46a}#ID td.low{color:#ff8a8a}#ID td.zero{color:var(--muted);opacity:.7}#ID td.up{color:var(--up);font-weight:700}"
    + "#ID .idle{font-size:11px;color:var(--muted);white-space:nowrap}#ID table.adv td{text-align:left}"
    + "#ID .links{margin-top:8px;padding:8px;border-radius:8px;background:var(--soft)}#ID .links .lk{display:grid;grid-template-columns:110px 1fr auto;gap:8px;align-items:center}#ID .links .lk button{padding:4px 8px}#ID .links input{margin:2px 0}#ID .links span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
    + "#ID .dot{display:inline-block;width:7px;height:7px;border-radius:50%;margin-right:6px;background:var(--strong);vertical-align:1px}#ID .dot.on{background:#6bb133}"
    + "#ID .tags{display:inline-flex;align-items:center;gap:5px}#ID table.mem td.nm{max-width:0;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ID table.mem td.tg{white-space:nowrap;padding-left:2px;padding-right:2px}"
    + "#ID tr[data-mid]{cursor:pointer}#ID tr[data-mid]:hover td{background:var(--soft)}#ID tr.open td{background:var(--soft);border-bottom-color:transparent}#ID tr.trend td{background:var(--soft);text-align:left;padding:2px 8px 8px}"
    + "#ID .chart{position:relative;display:flex;align-items:flex-end;gap:2px;height:46px;margin-top:4px;border-bottom:1px solid var(--strong)}#ID .bc{flex:1;height:100%;display:flex;align-items:flex-end;cursor:help}#ID .b{display:block;width:100%;border-radius:4px 4px 0 0;background:var(--muted)}"
    + "#ID .b.full{background:#93d36d}#ID .b.mid{background:#e8c46a}#ID .b.low{background:#ff8a8a}#ID .b.zero{background:var(--muted);opacity:.5}#ID .bc.today .b{opacity:.65}"
    + "#ID .ref{position:absolute;left:0;right:0;border-top:1px dashed var(--muted);opacity:.6;pointer-events:none}#ID .ref span{position:absolute;right:0;bottom:1px;font-size:9px;line-height:1}#ID .ax{display:flex;justify-content:space-between;font-size:10px;color:var(--muted);margin-top:2px}"
    + "#ID .tfacts{display:flex;flex-wrap:wrap;gap:2px 10px;margin-top:5px;font-size:11px;color:var(--muted)}#ID .tfacts b{color:var(--fg);font-weight:600}"
    + "#ID .mfilters{display:flex;gap:4px;flex-wrap:wrap;margin:4px 0 4px}#ID .mfilters button{padding:3px 7px;font-size:10.5px;letter-spacing:0;text-transform:none;font-weight:500;border-radius:12px}#ID .mfilters button.on{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}#ID .nomatch{padding:8px 2px;font-size:12px;color:var(--muted)}"
    + "#ID .boosts{margin:0 0 6px;padding:6px 8px;border-radius:8px;background:var(--soft);font-size:11.5px;color:var(--muted)}#ID .bo{display:grid;grid-template-columns:82px 1fr auto auto;align-items:center;gap:6px;min-height:21px}#ID .bo b{color:var(--fg);font-weight:600;white-space:nowrap}#ID .bo .left{white-space:nowrap;min-width:44px;text-align:right}"
    + "#ID .bar{height:6px;border-radius:3px;background:var(--strong);overflow:hidden}#ID .bar i{display:block;height:100%;border-radius:3px;background:var(--accent)}#ID .bo.warn .bar i{background:#e8c46a}#ID .bo.warn .left{color:#e8c46a}#ID .bo.out .left{color:#ff8a8a}#ID .bo button{padding:2px 6px;font-size:10px;letter-spacing:0}#ID .bo button.go{font-weight:700}"
    + "#ID .trez{margin-top:3px;padding-top:4px;border-top:1px solid var(--strong)}#ID .trez b{color:var(--fg);font-weight:600}#ID .trez.bad{color:#ff8a8a}"
    + "#ID.dock{box-sizing:border-box;top:0;right:0;height:100vh;max-height:100vh;border-width:0 0 0 2px;border-radius:0;box-shadow:-8px 0 20px rgba(0,0,0,.35)}"
    + "#ID.compact table{font-size:12px}#ID.compact td,#ID.compact th{padding:3px 4px}#ID.compact table.mem tr[data-mid] td:first-child,#ID.compact table.mem th:first-child{display:none}#ID.compact table.mem tr[data-mid] td:nth-child(6),#ID.compact table.mem th:nth-child(6){display:none}#ID.compact .stats.five .stat b{font-size:16px}#ID.compact .stats.five .stat{padding:5px 4px}#ID.compact .stat span{font-size:9.5px}#ID.compact .top .seg button{padding:4px 5px;font-size:10px}"
    + "#ID.min .top{flex-wrap:wrap}#ID .mc{display:inline-flex;align-items:center;gap:4px;font-size:12px;white-space:nowrap;color:var(--muted);cursor:help}#ID .mc b{color:var(--accent);font-weight:700}#ID .mc.warn,#ID .mc.warn b{color:#e8c46a}#ID .mc i{display:inline-flex;font-style:normal}#ID .mc svg{width:12px;height:12px}#ID .minbtn{display:inline-flex;gap:4px;margin-left:auto}"
    + "#ID .top .grow{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}"
    + "#ID .acct{flex:none;max-width:170px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11.5px;color:var(--muted);padding:2px 7px;border:1px solid var(--strong);border-radius:10px}#ID .acct small{font-size:10.5px;opacity:.85}"
    + "#ID .dc{display:inline-flex;color:#8f9bff;cursor:help}#ID .dc.no{color:var(--muted);opacity:.35}"
    + "#ID .tag{font-size:10px;line-height:1.5;padding:0 6px;border-radius:9px;white-space:nowrap;cursor:help}#ID .tag.good{background:rgba(107,177,51,.18);color:#93d36d}#ID .tag.mid{background:rgba(232,196,106,.16);color:#e8c46a}"
    + "#ID .tag.bad{background:rgba(255,138,138,.16);color:#ff8a8a}#ID .tag.new{background:rgba(77,178,255,.18);color:#7cc4ff}"
    + "#ID .st{margin-top:8px;font-size:12px;color:var(--muted)}#ID .st.ok{color:#93d36d}#ID .st.bad{color:#ff8a8a}#ID .st.wait{color:#e8c46a}"
    + "#ID button{font:600 11px/1.3 system-ui,sans-serif;letter-spacing:.04em;text-transform:uppercase;border-radius:6px;padding:6px 10px;cursor:pointer;border:1px solid var(--strong);background:transparent;color:var(--fg)}"
    + "#ID button:hover{border-color:var(--accent)}#ID button.go{background:var(--accent);border-color:var(--accent);color:var(--on-accent)}#ID button:disabled{opacity:.45;cursor:default}"
    + "#ID button.icon{padding:4px 7px;font-size:13px;line-height:1}#ID button.vol{font-size:12px;white-space:nowrap}"
    + "#ID .volrow{display:flex;align-items:center;gap:10px;margin-top:8px;font-size:12px;color:var(--muted)}#ID .volrow input{flex:1;margin:0;padding:0;border:0;background:none;accent-color:var(--accent);cursor:pointer}#ID .volrow .vv{min-width:34px;text-align:right;color:var(--fg)}"
    + "#ID button.tag.away{border:0;font:400 10px/1.5 system-ui,sans-serif;letter-spacing:0;text-transform:none;padding:0 6px;border-radius:9px;cursor:pointer;background:rgba(124,196,255,.14);color:#9fd2ff}#ID table.mem td.tg{position:relative}#ID button.awaybtn{position:absolute;left:-16px;top:50%;transform:translateY(-50%);border:0;background:none;padding:0 2px;font-size:11px;line-height:1;cursor:pointer;opacity:0}#ID tr:hover .awaybtn{opacity:.55}#ID .awaybtn:hover{opacity:1}"
    + "#ID table.dq td.ki{width:1%;text-align:center;padding-right:2px;cursor:default}#ID table.dq .cnt{color:var(--muted);font-weight:600;margin-left:5px}"
    + "#ID .msrow{display:flex;align-items:center;gap:6px;margin:8px 0 2px}#ID input.msearch{flex:1;min-width:0;width:auto;margin:0;font-family:inherit}#ID .seg.area button{padding:5px 9px;letter-spacing:.02em;white-space:nowrap}#ID .pick{font:normal 28px/1.1 Impact,'Arial Narrow',sans-serif;color:var(--accent);margin:2px 0 4px}#ID .mqhead{display:flex;align-items:center;gap:8px;margin:10px 0 6px}#ID .lead{font-size:12px;color:var(--muted);margin:0 0 6px}#ID .lead b.x{color:var(--up)}#ID .lead b.c{color:#93d36d}#ID table.mq th:nth-child(2),#ID table.mq td:nth-child(2){text-align:right}#ID table.mq td{padding:6px;vertical-align:top}#ID table.mq.pol th,#ID table.mq.pol td{text-align:right}#ID table.mq.pol th:first-child,#ID table.mq.pol td:first-child{text-align:left}#ID table.mq th:first-child,#ID table.mq td:first-child{text-align:left;color:var(--fg)}#ID table.mq th:first-child{color:var(--muted)}#ID table.mq td.x{color:var(--up);font-weight:700}#ID table.mq td.c{color:#93d36d;font-weight:700}#ID table.mq tr.best td{background:color-mix(in srgb,var(--accent) 10%,transparent)}#ID table.mq tr.rare td{background:color-mix(in srgb,var(--c) 13%,transparent)}#ID table.mq tr.best td:first-child{box-shadow:inset 3px 0 0 var(--accent)}#ID table.mq tr.best .nm{font-weight:700}#ID table.mq tr.best td.sc{color:var(--accent);font-weight:700}#ID .ib{display:inline-block;margin-left:6px;padding:0 6px;border-radius:999px;font:700 9px/1.6 system-ui,sans-serif;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--c);color:var(--c);vertical-align:1px}#ID .ib.rare{background:var(--c);color:#fff;animation:synGlow 1.6s ease-in-out infinite}@keyframes synGlow{0%,100%{box-shadow:0 0 0 0 transparent}50%{box-shadow:0 0 9px 2px var(--c)}}@media (prefers-reduced-motion:reduce){#ID .ib.rare{animation:none}}#ID .mqitem{display:flex;align-items:center;gap:6px;margin-top:4px;font-size:12px;color:var(--muted)}#ID .mqitem img{width:38px;height:22px;object-fit:contain;background:var(--fg);border-radius:4px;padding:2px}#ID .mqrate{margin-top:4px;font-size:11.5px;line-height:1.35;color:var(--muted);cursor:help}#ID .mqrate b{display:block;font-weight:700;color:var(--fg)}#ID .mqrate.up b{color:#93d36d}#ID .mqrate.down b{color:#ff8a8a}#ID .gb{display:inline-block;margin-left:6px;padding:0 7px;border-radius:999px;font:700 10px/1.6 system-ui,sans-serif;background:#f2c94c;color:#2b1d00;vertical-align:1px}#ID table.mq tr.gold td{background:color-mix(in srgb,#f2c94c 16%,transparent)}#ID table.mq tr.gold td:first-child{box-shadow:inset 3px 0 0 #f2c94c}#ID .mqgold{font-size:12px;margin:0 0 6px;padding:5px 8px;border-radius:6px;border:1px solid #f2c94c;color:#f2c94c;background:color-mix(in srgb,#f2c94c 10%,transparent)}#ID .mqgold b{color:var(--fg)}#ID .golink{color:var(--accent);font-weight:600}#ID table.dq th.here{background:var(--accent);color:var(--on-accent);border-radius:6px 6px 0 0}#ID table.dq td.here{background:color-mix(in srgb,var(--accent) 16%,transparent);color:var(--fg);font-weight:600}#ID a.mrun{position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;height:22px;margin-top:8px;padding:0 8px;border-radius:6px;overflow:hidden;background:var(--soft);color:var(--fg);font-size:12px;text-decoration:none}#ID a.mrun:hover{outline:1px solid var(--accent)}#ID .mfill{position:absolute;left:0;top:0;bottom:0;background:var(--accent);opacity:.38;transition:width 1s linear}#ID a.mrun.ready .mfill{background:#6bb133}#ID .mtxt,#ID .mleft{position:relative;white-space:nowrap}#ID .mleft{font-weight:600;font-variant-numeric:tabular-nums}#ID .mqstat{margin:0 0 5px;padding:5px 8px;border-radius:8px;background:var(--soft);font-size:12px;color:var(--muted)}#ID .mqstat b{color:var(--fg);font-weight:600}#ID .mqstat.warn,#ID .mqstat.warn b{color:#e8c46a}#ID .mqstat.ok,#ID .mqstat.ok b{color:#93d36d}#ID .lvline{margin:0 0 6px;padding:5px 8px;border-radius:8px;background:var(--soft);font-size:12px;color:var(--muted);cursor:help}#ID .lvline b{color:var(--fg);font-weight:600}#ID .dqhead{display:flex;align-items:center;gap:8px;margin:8px 0 6px;font-size:12px;color:var(--muted)}#ID .dqfacts{font-size:12px;color:var(--muted);margin:0 0 6px}#ID .dqfacts b{color:var(--fg);font-weight:600}#ID table.dq td,#ID table.dq th{padding:5px 6px}#ID table.dq td.nm2{max-width:0;width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ID .cdot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;vertical-align:1px}#ID .cico{width:15px;height:15px;object-fit:contain;margin-right:5px;vertical-align:-3px}#ID table.dq td.w{font-weight:700}#ID table.dq td.w.hi{color:#93d36d}#ID table.dq td.w.md{color:#e8c46a}#ID table.dq td.w.lo{color:#ff8a8a}#ID table.dq tr.below td:not(.w){opacity:.65}#ID table.dq a.fight{color:var(--accent);font-weight:600;white-space:nowrap;text-decoration:none}#ID table.dq a.fight:hover{text-decoration:underline}#ID .mqnote{margin-top:6px;font-size:11px;color:var(--muted)}#ID .remind{display:flex;align-items:center;gap:8px;margin:6px 0 2px;font-size:11px;color:var(--muted)}"
    + "#ID .seg{display:inline-flex;border:1px solid var(--strong);border-radius:6px;overflow:hidden}#ID .seg button{border:0;border-radius:0;padding:5px 8px}#ID .seg button+button{border-left:1px solid var(--strong)}#ID .seg button.on{background:var(--accent);color:var(--on-accent)}"
    + "#ID .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-top:8px}"
    // The game's hover boxes are placed against the whole window, so they can land on the panel: they go on top. Its dialogs stay below, as before.
    + "body>[data-portal]>:not(.mantine-Modal-root):not(.mantine-Drawer-root):not(.mantine-Overlay-root){z-index:2147483647!important}"
    + "#ID .tabs{display:flex;gap:4px;margin:8px -14px 4px;padding:6px 14px;border-bottom:1px solid var(--strong);position:sticky;top:-12px;z-index:2;background:var(--bg)}"
    + "#ID .tabs button{flex:1;padding:6px 4px;border-color:transparent;text-transform:none;letter-spacing:0;font-size:12px;white-space:nowrap}#ID .tabs button:hover{border-color:var(--strong)}#ID .tabs button.on{background:var(--accent);color:var(--on-accent)}"
    + "#ID .setup{margin-top:10px;padding:10px;border:1px solid var(--strong);border-radius:8px;font-size:12.5px}#ID .setup ol{margin:4px 0 8px;padding-left:18px}"
    + "#ID input{width:100%;margin:4px 0 8px;padding:7px 8px;border-radius:6px;border:1px solid var(--strong);background:var(--input);color:var(--fg);font:12px ui-monospace,Consolas,monospace}"
    + "#ID .ver{margin-top:6px;text-align:right;font-size:10px;color:var(--muted)}"
    // Christmas look (Dec 1 to Jan 6, see xmasOn): each city keeps its own look with its own Christmas colours.
    + "#ID.xmas.ny{--bg:linear-gradient(180deg,#14301f 0%,#0d2016 60%,#0a1a12 100%);--fg:#f6efe2;--muted:#a9bfa8;--line:#1d3a28;--strong:#2c5238;--soft:#173524;--accent:#e03a3e;--on-accent:#fff;--up:#f2c14e;--input:#08150e;--gold:#f2c14e;--cane:#d3202f;--cane2:#e8454f;--rim:#c8102e;--l1:#ff4d4d;--l2:#59d97a;--l3:#6cc4ff;--l4:#f2c14e;--flake:#fff}"
    + "#ID.xmas.miami{--accent:#ff5a5f;--on-accent:#fff;--up:#ffd479;--gold:#ffd479;--cane:#ff5a5f;--cane2:#ff8a7a;--rim:#ff5a5f;--l1:#ff5a5f;--l2:#22d3c5;--l3:#ff9ec4;--l4:#ffd479;--flake:#ffe3a3}"
    + "#ID.xmas.hk{--accent:#ff3b4e;--on-accent:#fff;--up:#ffcc4d;--gold:#ffcc4d;--cane:#e3233a;--cane2:#ff5468;--rim:#ff3b4e;--l1:#ff3b4e;--l2:#ffcc4d;--l3:#4db2ff;--l4:#e7a3ff;--flake:#cfe6ff}"
    + "#ID.xmas .tabs{top:-20px}#ID.xmas{border-color:var(--rim);box-shadow:0 10px 30px rgba(0,0,0,.45),0 0 0 1px rgba(255,210,90,.3),0 0 22px rgba(255,60,70,.25);padding-top:20px}#ID.xmas.min{padding-top:18px}"
    // Fairy lights along the top: two strings that twinkle in turn.
    + "#ID.xmas::before,#ID.xmas::after{content:'';position:absolute;left:10px;right:10px;top:2px;height:14px;pointer-events:none;background-repeat:repeat-x;animation:xtw 1.6s ease-in-out infinite alternate}"
    + "#ID.xmas::before{background-image:radial-gradient(ellipse 3.5px 4.5px at 11px 9px,var(--l1) 90%,transparent),radial-gradient(circle at 11px 9px,color-mix(in srgb,var(--l1) 55%,transparent),transparent 9px),radial-gradient(ellipse 3.5px 4.5px at 55px 9px,var(--l3) 90%,transparent),radial-gradient(circle at 55px 9px,color-mix(in srgb,var(--l3) 55%,transparent),transparent 9px),linear-gradient(rgba(120,100,70,.55),rgba(120,100,70,.55));background-size:88px 14px,88px 14px,88px 14px,88px 14px,100% 1px;background-position:0 0,0 0,0 0,0 0,0 4px}"
    + "#ID.xmas::after{animation-delay:-.8s;background-image:radial-gradient(ellipse 3.5px 4.5px at 33px 9px,var(--l2) 90%,transparent),radial-gradient(circle at 33px 9px,color-mix(in srgb,var(--l2) 55%,transparent),transparent 9px),radial-gradient(ellipse 3.5px 4.5px at 77px 9px,var(--l4) 90%,transparent),radial-gradient(circle at 77px 9px,color-mix(in srgb,var(--l4) 55%,transparent),transparent 9px);background-size:88px 14px}"
    + "@keyframes xtw{from{opacity:.55}to{opacity:1}}"
    // Snow (gold sparkles in Miami): stays at the top of the panel while it scrolls, behind the content.
    + "#ID .xsnow{position:sticky;top:-20px;height:0;margin:0 -14px;z-index:-1;pointer-events:none}"
    + "#ID .xsnow i{position:absolute;top:-8px;border-radius:50%;background:var(--flake);opacity:.4;animation:xfall linear infinite}"
    + "@keyframes xfall{to{transform:translate(18px,var(--xh,600px))}}"
    + "#ID.xmas .tabs button.on{background:repeating-linear-gradient(-45deg,var(--cane) 0 7px,var(--cane2) 7px 14px);box-shadow:inset 0 -2px 0 var(--gold)}"
    + "#ID.xmas button.go{background:linear-gradient(180deg,var(--cane2),var(--cane));border-color:var(--gold)}"
    + "#ID.xmas .stat{border:1px solid rgba(255,210,90,.18);box-shadow:inset 0 4px 0 -1px var(--flake),inset 0 6px 6px -4px rgba(255,255,255,.5)}#ID.xmas .stat b{color:var(--gold)}"
    + "#ID.xmas .acct{border-color:rgba(255,210,90,.4)}#ID.xmas .ver{color:var(--gold);opacity:.85}#ID button.xoff{opacity:.45}"
    + "#ID .xhat{position:relative;display:inline-block}#ID .xhat em{position:absolute;left:3px;top:-8px;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:12px solid #d3202f;transform:rotate(22deg);transform-origin:50% 100%}"
    + "#ID .xhat em:before{content:'';position:absolute;left:-7px;top:10px;width:14px;height:4px;border-radius:3px;background:#fff}#ID .xhat em:after{content:'';position:absolute;left:-2px;top:-3px;width:5px;height:5px;border-radius:50%;background:#fff}"
    + "#ID .xgift{display:flex;gap:10px;align-items:center;margin:8px 0;padding:8px 10px;border-radius:8px;font-size:12px;background:linear-gradient(90deg,rgba(255,70,80,.2),rgba(255,210,90,.1));border:1px dashed var(--gold)}"
    + "#ID .xgift .xg{font-size:22px}#ID .xgift b{color:var(--gold)}#ID .xgift span{color:var(--muted)}#ID .xgift .grow{min-width:0}#ID .xgift button{align-self:flex-start;border:0;padding:0 2px;font-size:13px;color:var(--muted)}"
    + "#ID .pcards{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:2px 0 6px}#ID .pcard{min-width:0;background:var(--soft);border-radius:8px;padding:6px 8px;font-size:10.5px;color:var(--muted);line-height:1.35}"
    + "#ID .pcard .pl{display:block;color:var(--fg);font-weight:600;font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:2px}#ID .pcard .pr{white-space:nowrap}"
    + "#ID .pcard .pr b{font:normal 17px/1.15 Impact,'Arial Narrow',sans-serif;letter-spacing:.02em;color:var(--accent);margin-right:3px}#ID .pcard .pr.sw b{color:var(--up)}#ID .pcard .pr.none b{color:var(--muted);opacity:.7}"
    + "#ID .pcard.all{box-shadow:inset 0 0 0 1px var(--accent)}#ID .pcard .pn{display:block;margin-top:2px;font-size:10px}#ID .mqhead button.pmore{padding:2px 8px;font-size:10px;letter-spacing:0;text-transform:none}"
    + "#ID.xmas .pcard{border:1px solid rgba(255,210,90,.18);box-shadow:inset 0 4px 0 -1px var(--flake),inset 0 6px 6px -4px rgba(255,255,255,.5)}#ID.xmas .pcard.all{border-color:var(--accent)}"
    + "#ID button.swt{position:relative;flex:none;width:34px;height:19px;padding:0;border-radius:10px;border:1px solid var(--strong);background:var(--soft);cursor:pointer;transition:background .15s}"
    + "#ID button.swt i{position:absolute;top:2px;left:2px;width:13px;height:13px;border-radius:50%;background:var(--muted);transition:left .15s,background .15s}"
    + "#ID button.swt.on{background:var(--accent);border-color:var(--accent)}#ID button.swt.on i{left:17px;background:#fff}"
    + "@media (prefers-reduced-motion:reduce){#ID.xmas::before,#ID.xmas::after{animation:none}#ID .xsnow{display:none}}";

  // ----- Christmas look: Dec 1 to Jan 6, on its own every year. -----
  function xmasOn() { var d = new Date(); return d.getMonth() === 11 || d.getMonth() === 0 && d.getDate() <= 6; }
  // Snowflakes are made again on every redraw: the negative delay picks each one up where it was, so the snow doesn't jump.
  function xmasSnowHtml(s) {
    if (!xmasOn() || s.xmasSnow === false) { return ""; }
    var now = Date.now() / 1000, h = "<div class='xsnow' aria-hidden='true'>";
    for (var i = 0; i < 18; i++) {
      var dur = 7 + (i * 37 % 60) / 10, sz = 2 + i * 7 % 3;
      h += "<i style='left:" + (i * 53 % 97) + "%;width:" + sz + "px;height:" + sz + "px;animation-duration:" + dur + "s;animation-delay:-" + ((now + i * 1.7) % dur).toFixed(2) + "s'></i>";
    }
    return h + "</div>";
  }
  function xmasCardHtml(s) {
    if (!xmasOn()) { return ""; }
    var d = new Date(), day = d.toDateString();
    if (s.xmasCard === day) { return ""; }
    var m = d.getMonth(), n = d.getDate(), t, sub;
    if (m === 11 && n < 24) { t = (24 - n) + (24 - n === 1 ? " day" : " days") + " to Christmas"; sub = "The whole family wishes you happy holidays. Stay safe out there."; }
    else if (m === 11 && n === 24) { t = "It's Christmas Eve 🎄"; sub = "Merry Christmas from the whole family."; }
    else if (m === 11 && n <= 26) { t = "Merry Christmas! 🎄"; sub = "Merry Christmas from the whole family."; }
    else if (m === 11) { t = (32 - n) + (32 - n === 1 ? " day" : " days") + " to the new year"; sub = "Thanks for a great year with the family. See you in " + (d.getFullYear() + 1) + "."; }
    else { t = "Happy New Year " + d.getFullYear() + "! 🎆"; sub = "Here's to a strong year for the family."; }
    return "<div class='xgift'><span class='xg'>🎁</span><div class='grow'><b>" + t + "</b><br><span>" + sub + "</span></div>"
      + "<button type='button' data-xcard title='Hide for today'>&times;</button></div>";
  }

  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]; }); }
  function apClass(v) { return v >= FULL ? "full" : v >= FULL / 2 ? "mid" : v > 0 ? "low" : "zero"; }
  // Tags after a member's name in the Activity list: Discord link and how active they've been over the last week.
  var TAG_DAYS = 7, NEW_DAYS = 2; // members who joined less than NEW_DAYS ago are tagged "new" instead of judged
  var DC_ICON = "<svg viewBox='0 0 24 18' width='14' height='11' aria-hidden='true'><path fill='currentColor' fill-rule='evenodd' d='M4.2 2.4C6 1.4 7.9.9 9.6.7l.6 1.3a17 17 0 0 1 3.6 0l.6-1.3c1.7.2 3.6.7 5.4 1.7 2.3 3.3 3.3 7 3 11.3a19 19 0 0 1-5.9 3l-1.3-2c.8-.3 1.5-.6 2.2-1.1-3.6 1.6-8 1.6-11.6 0 .7.5 1.4.8 2.2 1.1l-1.3 2a19 19 0 0 1-5.9-3c-.3-4.3.7-8 3-11.3ZM10.2 9.6a1.8 2 0 1 0-3.6 0a1.8 2 0 1 0 3.6 0ZM17.4 9.6a1.8 2 0 1 0-3.6 0a1.8 2 0 1 0 3.6 0Z'/></svg>";
  function activityTag(s, m, mid) {
    var idle = idleDays(s, m.id, mid), streak = fullStreak(s, m.id, mid), days = 0, full = 0, half = 0;
    if (idle >= 2) { return ["bad", "💤 " + idle + "d", idle + " days in a row with 0 points"]; }
    if (streak >= 7) { return ["good", "🔥 " + streak + "d", "100+ points " + streak + " days in a row"]; }
    // Finished days from the history. Yesterday also comes straight from the game, so this works before any history is saved.
    // Days the member wasn't in the family for from the start don't count.
    for (var i = 1; i <= TAG_DAYS; i++) {
      var t = mid - i * DAY, r = s.hist && s.hist[dayKey(t)], ap = r && r[m.id] ? r[m.id].ap : i === 1 ? m.yesterday : null;
      if (ap == null || m.joinedAt > t) { continue; }
      days++; if (ap >= FULL) { full++; } else if (ap >= FULL / 2) { half++; }
    }
    var today = m.today >= FULL; // today only counts once they've reached 100, the day isn't over yet
    if (today) { days++; full++; }
    var joined = m.joinedAt && Date.now() - m.joinedAt < TAG_DAYS * DAY ? Math.floor((Date.now() - m.joinedAt) / DAY) : -1;
    if (joined >= 0 && (joined < NEW_DAYS || !days)) { return ["new", "new", "Joined " + (joined ? joined + (joined === 1 ? " day" : " days") + " ago" : "today")]; }
    if (!days) { return null; }
    // A day at 100+ counts fully, a day at 50–99 half.
    var score = (full + half / 2) / days;
    var tip = "Last " + (days === 1 ? "day" : days + " days") + (today ? " (today included)" : "") + ": " + full + " at 100+" + (half ? ", " + half + " at 50–99" : "");
    return score >= 0.7 ? ["good", "active", tip] : score >= 0.3 ? ["mid", "mixed", tip] : ["bad", "inactive", tip];
  }
  // War sign-ups, read the way the game's own member list shows its crosshair and shield: who is registered for a planned war we attack in / defend.
  var SPEC_COLOR = { bully: "#f0852d", tactician: "#f2cf3a", rogue: "#3cc8dc" };
  var ATK_ICON = "<svg viewBox='0 0 16 16' width='13' height='13' aria-hidden='true'><g fill='none' stroke='currentColor' stroke-width='1.8'><circle cx='8' cy='8' r='5.2'/><path d='M8 .8v4M8 11.2v4M.8 8h4M11.2 8h4'/></g></svg>";
  var DEF_ICON = "<svg viewBox='0 0 16 16' width='12' height='13' aria-hidden='true'><path fill='currentColor' d='M8 .6 14.4 3v4.6c0 4-2.7 6.7-6.4 7.9C4.3 14.3 1.6 11.6 1.6 7.6V3Z'/></svg>";
  // Class icons: the game's own pictures, read from its SpecIcon file. Until they're loaded (or if the file changes) a dot in the class colour stands in.
  var specIcons = null, specIconsLoading = false;
  function loadSpecIcons() {
    if (specIcons || specIconsLoading) { return; }
    var idx = gameIndex();
    if (!idx) { return; }
    specIconsLoading = true;
    gameText(idx).then(function (t) {
      var m = gameChunks(t, "SpecIcon")[0];
      return m ? gameText(gameDir() + m) : t;
    }).then(function (t) {
      var re = /\{bully:([\w$]+|`[^`]*`),tactician:([\w$]+|`[^`]*`),rogue:([\w$]+|`[^`]*`)\}/g, map, found = {};
      while ((map = re.exec(t)) && !found.rogue) {
        var got = {};
        ["bully", "tactician", "rogue"].forEach(function (k, i) {
          var v = map[i + 1], d = v.charAt(0) === "`" ? [0, v.slice(1, -1)] : t.match(new RegExp("(?:^|[^\\w$])" + v.replace(/\$/g, "\\$") + "=`([^`]*)`"));
          if (d && /^(?:data:image|\/assets\/)/.test(d[1])) { got[k] = d[1]; }
        });
        if (got.bully && got.tactician && got.rogue) { found = got; } // the map of pictures, not some other per-class table
      }
      specIcons = found; redraw();
    }, function () { specIcons = {}; });
  }
  function specIcon(spec) {
    var name = esc(SPECS[spec] || ""), src = specIcons && specIcons[spec];
    if (src) { return "<img class='cico' src=\"" + esc(src) + "\" alt='' title='" + name + "'>"; }
    return spec ? "<span class='cdot' style='background:" + (SPEC_COLOR[spec] || "var(--muted)") + "' title='" + name + "'></span>" : "";
  }
  function warSignups(fam) {
    var o = { attack: null, defense: null };
    warsOf(fam).forEach(function (w) {
      var k = w.status !== "preparing" ? null : w.attackerId === fam.id ? "attack" : w.defenderId === fam.id ? "defense" : null;
      if (!k) { return; }
      var side = o[k] = o[k] || { foes: [], ids: {}, wars: [] };
      side.foes.push(nameOf(k === "attack" ? w.defender : w.attacker));
      side.wars.push(w);
      (w.registeredUsers || []).forEach(function (id) { side.ids[String(id)] = true; });
    });
    return o;
  }
  function warIcons(su, m) {
    return [["attack", ATK_ICON, "attack on"], ["defense", DEF_ICON, "defence against"]].map(function (k) {
      var side = su[k[0]], on = side && side.ids[m.id], color = SPEC_COLOR[m.spec];
      var tip = !side ? "No " + (k[0] === "attack" ? "attack" : "defence") + " planned" : (on ? "Registered for the " : "Not registered for the ") + k[2] + " " + side.foes.join(", ");
      return "<span class='war" + (on ? "" : " no") + "'" + (on && color ? " style='color:" + color + "'" : "") + " title='" + esc(tip) + "'>" + k[1] + "</span>";
    }).join("");
  }
  function memberTags(s, m, mid, su) {
    var until = awayUntil(s, m.id), a = activityTag(s, m, mid), h;
    // Away members show their return date instead of the activity tag; the 🏖️ button shows on hover for everyone else.
    h = until ? "<button type='button' class='tag away' data-away='" + esc(m.id) + "' title='Away until " + shortDay(until) + " (game days). No idle alerts, evening or war sign-up pings until then. Click to change.'>🏖️ " + shortDay(until).replace(/^\w+ /, "") + "</button>"
      : "<button type='button' class='awaybtn' data-away='" + esc(m.id) + "' title='Mark as away (vacation)'>🏖️</button>" + (a ? "<span class='tag " + a[0] + "' title='" + a[2] + "'>" + a[1] + "</span>" : "");
    h += warIcons(su, m);
    if (memberFilter === "d" && s.links && !s.links[m.id] && !isMe(m)) { h += dcAskTag(s, m); }
    // Only where members are linked at all (the PC with the Discord settings); elsewhere every icon would look unlinked.
    // The icon goes last, so the icons line up in one column.
    if (s.links && Object.keys(s.links).length) {
      h += s.links[m.id] ? "<span class='dc' title='Discord linked: shout-outs ping them'>" + DC_ICON + "</span>"
        : "<span class='dc no' title='Discord not linked (Discord settings → Link members to Discord)'>" + DC_ICON + "</span>";
    }
    return h ? "<span class='tags'>" + h + "</span>" : "";
  }
  // ===== Personal: mission picker =====
  // The same picker as the Mission Reader bookmark: reads the Godfather bar's missions from the game's data ("getAvailableQuests"),
  // scores each by XP and cash per energy for the chosen goal. The goal is shared with the bookmark (localStorage "mr-reader").
  // The list stays in memory after leaving the bar, marked as from the last visit.
  var MQ_NAMES = { old_man: "Old Man", cookie: "Cookie", agatha: "Agatha", sean: "Sean", vincenzo: "Vincenzo", velvet: "Velvet Kiss", dwayne: "Dwayne", jose: "José", isabel: "Isabel", carlos: "Carlos", little_joe: "Little Joe", madam_chow: "Mihn", mei: "Amaya", wing: "Akuma", ah_keung: "Mr. Woo", suki: "Katara" };
  var MQ_MODES = { xp: { w: 1, label: "XP", title: "Best for XP" }, balanced: { w: 0.5, label: "Balanced", title: "Best balanced" }, cash: { w: 0, label: "Cash", title: "Best for cash" }, stats: { w: null, label: "Stats", title: "Best for stats" } };
  // Stats mode: what a mission adds to your stats per energy. Cash buys stat points at 1,500 each; XP is counted through levels,
  // one level being worth about LV_POINTS bought points (3 free points, plus being harder to hit for lower levels, minus the crit
  // chance a level spreads thin). So score = cash/e + xp/e × LV_POINTS × 1,500 / XP the next level needs. The game's level curve:
  // from level 9 up, level L to L+1 takes 0.55 × L^(2.6064 + 0.01349 × ln L) XP.
  var LV_POINTS = 33, STAT_PRICE = 1500, XP_LOW = [0, 0, 5, 11, 24, 48, 90, 156, 253, 389];
  function xpStep(L) { return L < 9 ? XP_LOW[L + 1] - XP_LOW[L] : 0.55 * Math.pow(L, 2.6064 + 0.01349 * Math.log(L)); }
  function levelOfXp(xp) { var L = 1, need = 0; while (L < 2000 && Math.floor(need + xpStep(L)) <= xp) { need += xpStep(L); L++; } return L; }
  function statsXpWeight() {
    var me = duelMe(), L = me && typeof me.xp === "number" ? levelOfXp(me.xp) : 0;
    return L ? { L: L, k: LV_POINTS * STAT_PRICE / xpStep(L) } : null;
  }
  var MQ_TIERS = { cash: ["Item", "", false], gold1: ["Gold", "#c9961a", false], gold2: ["Gold II", "#c9961a", false], gold3: ["Gold III", "#c9961a", false], epic1: ["Epic", "#e0524f", true], epic2: ["Epic II", "#e0524f", true], legendary: ["Legendary", "#9b5fd0", true], unique: ["Unique", "#2fa3d6", true] };
  var missions = [], mqItems = null, mqItemsLoading = false, mqGen = null, mqGenLoading = false;
  function mqNice(g) { return MQ_NAMES[g] || String(g || "Mission").split("_").map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" "); }
  function mqIsQuest(q) { return !!q && typeof q === "object" && typeof q.energy === "number" && (typeof q.xp === "number" || typeof q.cash === "number"); }
  function mqPick(d, depth) {
    if (Array.isArray(d)) { return d.filter(mqIsQuest); }
    if (d && typeof d === "object" && depth < 3) { for (var k in d) { var r = mqPick(d[k], depth + 1); if (r.length) { return r; } } }
    return [];
  }
  function readMissions() {
    var q = client && client.getQueryCache().find({ queryKey: ["getAvailableQuests"] }), got = q ? mqPick(q.state.data, 0) : [];
    if (!got.length) { return; }
    var gold = mqGold(got);
    missions = got.map(function (m) {
      return { id: m.id, name: mqNice(m.giver), energy: m.energy, xp: m.xp || 0, cash: m.cash || 0, gold: +m.gold > 0 ? +m.gold : gold[m.id] || 0, item: m.item && m.item.id ? { id: String(m.item.id), tier: m.item.tier || "", raw: m.item } : null };
    }).filter(function (m) { return m.energy > 0; });
    if (missions.some(function (m) { return m.item; })) { loadMqItems(); }
  }
  // Gold per mission id, from the game's own mission code run on your character ({} until that code is loaded, or if it doesn't match).
  function mqGold(got) {
    var me = duelMe(), out = {};
    if (!mqGen) { loadMqGen(); return out; }
    if (!me || me.id == null || typeof me.questsCompleted !== "number") { return out; }
    try {
      var mine = mqGen(me, Date.now()) || [], byId = {};
      mine.forEach(function (m) { if (m && m.id != null) { byId[m.id] = m; } });
      got.forEach(function (m) { var g = byId[m.id]; if (g && +g.gold > 0) { out[m.id] = Math.round(+g.gold); } });
    } catch (e) {}
    return out;
  }
  function loadMqGen() {
    if (mqGen || mqGenLoading) { return; }
    var idx = performance.getEntriesByType("resource").map(function (e) { return e.name; }).filter(function (n) { return /\/assets\/index-[\w-]+\.js/.test(n); })[0];
    if (!idx) { return; }
    mqGenLoading = true;
    fetch(idx).then(function (r) { return r.text(); }).then(function (t) {
      var m = t.match(/(?:^|[^\w-])(getAvailableQuests-[\w-]+\.js)/);
      if (!m) { throw new Error("no mission file"); }
      return import(idx.replace(/index-[\w-]+\.js.*$/, m[1]));
    }).then(function (mod) {
      Object.keys(mod).forEach(function (k) { var f = mod[k]; if (typeof f === "function" && /questsCompleted/.test(String(f)) && /missionBooster/.test(String(f))) { mqGen = f; } });
      if (mqGen) { mqGenLoading = false; readMissions(); redraw(); }
    }).catch(function () {}); // failed: stays loading, so it isn't tried again on every redraw
  }
  // Item names and pictures come from the game's own item table, in its ItemImg script file.
  function loadMqItems() {
    if (mqItems || mqItemsLoading) { return; }
    mqItemsLoading = true;
    duelTools().then(function (k) {
      var map = {};
      Object.keys(k.table).forEach(function (id) { var d = k.table[id]; if (d && (d.name || d.img)) { map[id] = { name: d.name, img: d.img }; } });
      mqItems = map; redraw();
    }, function () { mqItems = {}; });
  }
  function mqItemInfo(it) {
    var def = mqItems && mqItems[it.id] || {}, tier = MQ_TIERS[it.tier] || [it.tier ? mqNice(it.tier) : "Item", "", false];
    return { name: def.name || mqNice(it.id), img: def.img || "", label: tier[0], color: tier[1] || "var(--muted)", rare: tier[2] };
  }
  // Is a mission's item worth having? It's rated like a fight: you with the item against you as you are now, with the game's own
  // fight code. Each side's strength is its life × its average hit on the other (hit chance, dodge, crits, extra shots), so the rating
  // is how much stronger the item makes you. Equipment is rated against what's in that slot, a weapon against the one you fight with
  // (the game always fights with your best), a skill or accessory as an extra in your combat grid, food as if you ate it now.
  // Stuns, heals and thrown items aren't in the rating; their stats are still listed. The item table and the game's own
  // "compared with what you have" stats are worked out the way the game's item card does it (itemDelta).
  var itemKit = null, itemKitLoading = false, itemKitError = "", itemRates = {}, ITEM_RATE_MIN = 0.005;
  var ITEM_STAT_NAMES = { attack: "attack", endurance: "endurance", luck: "luck", toughness: "toughness", attackBuffPerc: "attack", enduranceBuffPerc: "endurance", luckBuffPerc: "luck", toughnessBuffPerc: "toughness",
    minDamage: "min damage", maxDamage: "max damage", accuracy: "accuracy", accuracyBuffPerc: "accuracy", critChanceBuffPerc: "crit chance", critDamageBuffPerc: "crit damage", damageBuffPerc: "damage",
    defenseBuffPerc: "defense", damageResistancePerc: "damage resistance", dodgeBuffPerc: "dodge", hitChanceReductionPerc: "harder to hit", doubleShotChanceBuffPerc: "extra shot", firstBlowBuffPerc: "first strike",
    healBuffPerc: "healing", damageVsBullyPerc: "damage vs bullies", damageVsTacticianPerc: "damage vs tacticians", damageVsRoguePerc: "damage vs rogues", stunChancePerc: "stun chance",
    healOnAttackChancePerc: "heal-on-hit chance", healOnAttackPerc: "heal on hit", explosionResistancePerc: "explosion resistance" };
  var ITEM_STAT_SKIP = { durationDays: 1, usedAt: 1, accuracyDebuffRounds: 1, damageDebuffRounds: 1, defenseBuffRounds: 1 };
  function itemTools() {
    if (itemKit) { return Promise.resolve(itemKit); }
    return duelTools().then(function (k) {
      itemKit = { fight: k, table: k.table, deltaOf: function (item, me) { return itemDelta(k, item, me); } };
      return itemKit;
    });
  }
  // An item's stats minus those of what it would replace: the equipment in its slot, or for a weapon the one you fight with.
  function itemDelta(k, item, me) {
    var def = k.table[item.id], r = k.itemStats(item), old = null;
    if (def && def.type === "equipment") { var e = me.equipment && me.equipment[def.kind]; if (!e) { return r; } old = k.itemStats(e); }
    if (def && def.type === "weapon") { var w = k.weaponOf(me); if (!w || !(me.combat || []).some(function (x) { return x.item === w; })) { return r; } old = k.itemStats(w); }
    if (!old) { return r; }
    Object.keys(old).forEach(function (key) { var v = old[key]; if (v != null) { if (r[key] == null) { r[key] = 0; } r[key] -= v; if (r[key] === 0) { delete r[key]; } } });
    return r;
  }
  // You, with the item put where the game would use it. null for an item that isn't worn, eaten or in the combat grid.
  function meWithItem(def, me, item, at) {
    var c = Object.assign({}, me, { id: "syn-item-check" });
    if (def.type === "equipment") { c.equipment = Object.assign({}, me.equipment); c.equipment[def.kind] = item; return c; }
    if (def.type === "food") { c.food = (me.food || []).concat([{ item: Object.assign({}, item, { usedAt: new Date(at).getTime() }) }]); return c; }
    if (def.type === "weapon" || def.type === "skill" || def.type === "accessory" || def.type === "consumable" && def.kind === "ammo") { c.combat = (me.combat || []).concat([{ x: -1, y: -1, item: item }]); return c; }
    return null;
  }
  function itemStatText(k, v) {
    var name = ITEM_STAT_NAMES[k] || k.replace(/Perc$|Buff/g, "").replace(/([A-Z])/g, " $1").toLowerCase().trim();
    var n = /Perc$/.test(k) || k === "accuracy" ? +(Math.abs(v) * 100).toFixed(1) + "%" : Math.abs(Math.round(v)).toLocaleString("en-US");
    return (v > 0 ? "+" : "−") + n + " " + name;
  }
  // {gain: how much stronger (0.04 = 4%), changes: ["+120 attack", ...], days, kind, slot, unused} or {error}.
  function itemRating(item) {
    var me = duelMe();
    if (!me || !itemKit) { return null; }
    var key = JSON.stringify([item, me.xp, me.attack, me.endurance, me.luck, me.toughness, me.equipment, me.combat, me.food, Math.floor(Date.now() / 6e5)]);
    if (itemRates[key]) { return itemRates[key]; }
    var kit = itemKit.fight, at = new Date(), def = itemKit.table[item.id], r = { changes: [], days: 0, kind: def ? def.type : "", slot: def && def.kind ? String(def.kind).replace(/_/g, " ") : "" };
    try {
      if (!def) { throw new Error("the game doesn't know this item"); }
      var d = itemKit.deltaOf(item, me) || {}, order = ["attack", "endurance", "luck", "toughness"];
      Object.keys(d).sort(function (a, b) { var i = order.indexOf(a), j = order.indexOf(b); return (i < 0 ? 9 : i) - (j < 0 ? 9 : j); }).forEach(function (k) {
        if (k === "durationDays") { r.days = d[k]; }
        if (!ITEM_STAT_SKIP[k] && typeof d[k] === "number" && d[k]) { r.changes.push(itemStatText(k, d[k])); }
      });
      var two = meWithItem(def, me, item, at);
      if (two) {
        var now = kit.fighter(me, at), next = kit.fighter(two, at);
        r.gain = next.life * hitDice(kit, next, now).avg / (now.life * hitDice(kit, now, next).avg) - 1;
        r.unused = def.type === "weapon" && next.weapon !== item; // the game would keep fighting with your current weapon
      }
    } catch (e) { r.error = String(e && e.message || e); }
    if (Object.keys(itemRates).length > 20) { itemRates = {}; }
    itemRates[key] = r;
    return r;
  }
  function itemRateHtml(it) {
    if (!it.raw || typeof it.raw !== "object") { return ""; }
    if (!itemKit && !itemKitError) {
      if (!itemKitLoading) { itemKitLoading = true; itemTools().then(function () { itemKitLoading = false; redraw(); }, function (e) { itemKitLoading = false; itemKitError = String(e && e.message || e); redraw(); }); }
      return "<div class='mqrate'>Checking it against your stats…</div>";
    }
    var r = itemKitError ? { error: itemKitError } : itemRating(it.raw);
    if (!r) { return ""; }
    if (r.error) { return "<div class='mqrate'>Couldn't check this item: " + esc(r.error) + ".</div>"; }
    var g = r.gain, pct = g != null ? +(Math.abs(g) * 100).toFixed(1) + "%" : "", yours = r.kind === "equipment" && r.slot ? "your " + r.slot : r.kind === "weapon" ? "your weapon" : "what you have", cls = "", txt;
    if (g == null) { txt = "Not rated: it isn't worn or used in fights"; }
    else if (r.unused) { cls = "down"; txt = "▼ Not worth it: your weapon is better"; }
    else if (g >= ITEM_RATE_MIN) { cls = "up"; txt = "▲ Worth it: +" + pct + " stronger" + (r.days ? " for " + r.days + " day" + (r.days === 1 ? "" : "s") : ""); }
    else if (g <= -ITEM_RATE_MIN) { cls = "down"; txt = "▼ Not worth it: " + (r.kind === "food" ? "−" + pct + " weaker" : yours + " is better (−" + pct + ")"); }
    else { txt = "≈ About the same as " + (r.kind === "food" ? "now" : yours); }
    var tip = "You with this item against you as you are now, with the game's fight code: life × average hit. " + (r.kind === "food" ? "As if you ate it now, on top of the food you have going. " : r.kind === "equipment" ? "Compared with " + yours + ". " : r.kind === "weapon" ? "Compared with the weapon you fight with" + (r.unused ? ", which the game would keep using. " : ". ") : "") + "Stuns, heals and thrown items aren't counted.";
    return "<div class='mqrate" + (cls ? " " + cls : "") + "' title=\"" + esc(tip) + "\"><b>" + esc(txt) + "</b>" + (r.changes.length ? "<span>" + esc((r.kind === "equipment" || r.kind === "weapon" ? "Against " + yours + ": " : "") + r.changes.join(" · ")) + "</span>" : "") + "</div>";
  }
  function mqMode() { try { var m = JSON.parse(localStorage.getItem("mr-reader") || "{}").mode; return MQ_MODES[m] ? m : "balanced"; } catch (e) { return "balanced"; } }
  function setMqMode(mode) { try { var o = JSON.parse(localStorage.getItem("mr-reader") || "{}"); o.mode = mode; localStorage.setItem("mr-reader", JSON.stringify(o)); } catch (e) {} }
  function mqRank(mode) {
    var w = MQ_MODES[mode].w, maxX = 0, maxC = 0, maxV = 0, r = { bx: null, bc: null, bs: null }, sw = w === null ? statsXpWeight() : null;
    if (w === null && !sw) { w = 0.5; } // your level isn't known yet: rank as Balanced until it is
    missions.forEach(function (m) { m.xpr = m.xp / m.energy; m.cr = m.cash / m.energy; m.val = sw ? m.cr + sw.k * m.xpr : 0; maxX = Math.max(maxX, m.xpr); maxC = Math.max(maxC, m.cr); maxV = Math.max(maxV, m.val); });
    r.sw = sw;
    missions.forEach(function (m) {
      m.score = sw ? (maxV ? m.val / maxV * 100 : 0) : (w * (maxX ? m.xpr / maxX : 0) + (1 - w) * (maxC ? m.cr / maxC : 0)) * 100;
      if (!r.bx || m.xpr > r.bx.xpr) { r.bx = m; }
      if (!r.bc || m.cr > r.bc.cr) { r.bc = m; }
      if (!r.bs || m.score > r.bs.score) { r.bs = m; }
    });
    return r;
  }
  // The running mission, from the game's data ("getActiveQuest"): {questId, startedAt, data: {seconds}}. Seconds left, or null when none is running.
  function missionRunning() {
    var q = client && client.getQueryCache().find({ queryKey: ["getActiveQuest"] }), d = q && q.state.data;
    if (!d || !d.data || typeof d.data.seconds !== "number" || !d.startedAt) { return null; }
    var m = missions.filter(function (x) { return x.id != null && x.id === d.questId; })[0];
    return { left: Math.max(0, Math.ceil(d.data.seconds - (Date.now() - new Date(d.startedAt).getTime()) / 1000)), total: d.data.seconds, name: m ? m.name : d.data.giver ? mqNice(d.data.giver) : "" };
  }
  function missionKey() { var me = duelMe(); return me ? me.energy : ""; }
  function missionState() { var run = missionRunning(); return !run ? "" : (run.left ? "running" : "ready") + run.name; }
  function missionBarHtml() {
    var run = missionRunning();
    if (!run) { return ""; }
    return "<a class='mrun" + (run.left ? "" : " ready") + "' href='" + BAR + "' title='Open the Godfather bar'><i class='mfill' style='width:" + missionPct(run) + "%'></i><span class='mtxt'>" + (run.left ? "⏱ " : "✅ ") + esc(run.name || "Mission") + "</span><b class='mleft'>" + missionLeftText(run) + "</b></a>";
  }
  function missionPct(run) { return run.left && run.total > 0 ? Math.max(0, Math.min(100, run.left / run.total * 100)).toFixed(1) : 100; }
  function missionLeftText(run) { return run.left ? clockText(run.left) + " · " + clock(Date.now() + run.left * 1000) : "ready"; }
  function updateMissionBar() {
    if (!box) { return; }
    var run = missionRunning(), fill = box.querySelector(".mfill"), left = box.querySelector(".mleft"), chip = box.querySelector(".mrunchip");
    if (!run) { return; }
    if (fill) { fill.style.width = missionPct(run) + "%"; }
    if (left) { left.textContent = missionLeftText(run); }
    if (chip) { chip.textContent = run.left ? clockText(run.left) : "ready"; }
  }
  setInterval(updateMissionBar, 1000);
  function clockText(sec) { return sec >= 3600 ? leftText(sec * 1000) : Math.floor(sec / 60) + ":" + ("0" + sec % 60).slice(-2); }
  // Energy goes up by 1 every 13 minutes by the clock: at :00, :13, :26, :39 and :52 of each hour (UTC minutes, the same in most time zones).
  var ENERGY_STEP = 13, ENERGY_MAX = 100;
  function energyTickAfter(t) {
    var d = new Date(t), next = Math.ceil((d.getUTCMinutes() + 1) / ENERGY_STEP) * ENERGY_STEP;
    if (next >= 60) { d.setUTCHours(d.getUTCHours() + 1, 0, 0, 0); } else { d.setUTCMinutes(next, 0, 0); }
    return d.getTime();
  }
  // When there's enough energy for `cost`: the time of the tick that gets there.
  function energyReadyAt(have, cost) {
    var t = Date.now(), n = Math.ceil(cost - have - 1e-9);
    for (var i = 0; i < n; i++) { t = energyTickAfter(t); }
    return t;
  }
  function missionStatusHtml(best) {
    var me = duelMe(), h = "";
    if (me && typeof me.energy === "number" && best) {
      var have = me.energy, short = best.energy - have;
      h += "<div class='mqstat" + (short > 0 ? " warn" : "") + "'>⚡ Energy <b>" + have.toFixed(1) + "</b> · " + esc(best.name) + " needs <b>" + best.energy + "</b>"
        + (short > 0 ? ": short by <b>" + short.toFixed(1) + "</b>, enough in <b>" + leftText(energyReadyAt(have, best.energy) - Date.now()) + "</b> (" + clock(energyReadyAt(have, best.energy)) + ")" + (me.familyDrinks > 0 ? ". A free family drink gives +20" : "")
          : ", enough for <b>" + Math.floor(have / best.energy + 1e-9) + "</b> run" + (Math.floor(have / best.energy + 1e-9) === 1 ? "" : "s")) + "</div>";
    }
    return h;
  }
  // Missions with gold: about 1 in 10 has some since Nov 9 (energy × 10 × 0.75–1.25 gold), so they're pointed out (not scored: gold buys things cash can't).
  function mqGoldLine() {
    var g = missions.filter(function (m) { return m.gold; }).sort(function (a, b) { return b.gold - a.gold; });
    return g.length ? "<div class='mqgold'>🪙 Gold mission" + (g.length > 1 ? "s" : "") + ": " + g.map(function (m) { return "<b>" + esc(m.name) + "</b> gives <b>" + m.gold + " gold</b>"; }).join(" · ") + "</div>" : "";
  }
  function mqBadge(it) { return "<span class='ib" + (it.rare ? " rare" : "") + "' style='--c:" + it.color + "'>" + esc(it.label) + "</span>"; }
  function missionHtml() {
    var onBar = lastPath === BAR, mode = mqMode(), fmt = function (v) { return v.toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); };
    var link = "<a class='golink' href='" + BAR + "'>Open the Godfather bar</a>";
    if (!missions.length) { return "<div class='mqnote' style='font-size:13px;margin-top:12px'>" + (onBar ? "Waiting for the missions to load…" : link + " to see the best mission.") + "</div>"; }
    var r = mqRank(mode), h = "<div class='mqhead'><span class='t grow'>" + MQ_MODES[mode].title + "</span><span class='seg'>" + Object.keys(MQ_MODES).map(function (k) {
      return "<button type='button' data-mqmode='" + k + "'" + (k === mode ? " class='on'" : "") + ">" + MQ_MODES[k].label + "</button>";
    }).join("") + "</span></div><div class='pick'>" + esc(r.bs.name) + "</div>" + missionStatusHtml(r.bs)
      + "<div class='lead'>Most XP per energy: <b class='x'>" + esc(r.bx.name) + "</b> · Most cash per energy: <b class='c'>" + esc(r.bc.name) + "</b></div>"
      + mqGoldLine()
      + (mode === "stats" ? "<div class='mqnote' style='margin:2px 0 6px'>" + (r.sw ? "Score = cash/E + XP/E × " + r.sw.k.toFixed(2) + ". At level " + r.sw.L + " a level is worth about " + LV_POINTS + " stat points (" + (LV_POINTS * STAT_PRICE).toLocaleString("en-US") + " cash) and takes " + Math.round(xpStep(r.sw.L)).toLocaleString("en-US") + " XP." + (function () { var tie = missions.filter(function (m) { return m !== r.bs && m.score >= 98; }).map(function (m) { return m.name; }); return tie.length ? " " + r.bs.name + " and " + tie.join(" and ") + " are practically tied: pick either." : ""; })() : "Your level isn't known yet, so this ranks like Balanced for now.") + "</div>" : "")
      + "<table class='mq'><thead><tr><th>Mission</th><th>Energy</th><th>XP/E</th><th>Cash/E</th><th>Score</th></tr></thead><tbody>";
    var meNow = duelMe(), energyNow = meNow && typeof meNow.energy === "number" ? meNow.energy : null;
    missions.forEach(function (m) {
      var it = m.item ? mqItemInfo(m.item) : null;
      h += "<tr class='" + (m === r.bs ? "best" : "") + (it && it.rare ? " rare" : "") + (m.gold ? " gold" : "") + "'" + (it ? " style='--c:" + it.color + "'" : "") + "><td><span class='nm'>" + esc(m.name) + "</span>"
        + (m.gold ? "<span class='gb' title='This mission also gives " + m.gold + " gold'>🪙 +" + m.gold + " gold</span>" : "")
        + (it ? mqBadge(it) + "<div class='mqitem'>" + (it.img ? "<img src='" + esc(it.img) + "' alt=''>" : "") + "<span>" + esc(it.name) + "</span></div>" + itemRateHtml(m.item) : "")
        + "</td><td" + (energyNow != null && m.energy > energyNow ? " style='color:#e8c46a' title='Enough energy in " + leftText(energyReadyAt(energyNow, m.energy) - Date.now()) + "'" : "") + ">" + m.energy + "</td><td class='" + (m === r.bx ? "x" : "") + "'>" + fmt(m.xpr) + "</td><td class='" + (m === r.bc ? "c" : "") + "'>" + fmt(m.cr) + "</td><td class='sc'>" + Math.round(m.score) + "</td></tr>";
    });
    return h + "</tbody></table>" + (onBar ? "" : "<div class='mqnote'>From your last visit. " + link + " for the current missions.</div>");
  }

  // ===== Police odds =====
  // Counts how often the police or SWAT show up, only reading what the game already does. After a fight is claimed (a mission
  // that ends in a fight, a duel, a gang war fight, …) the game asks its server whether the police come and writes the answer
  // into its "police" query with setQueryData: {encounter: {id, type: "police" | "swat", badges, opponent} | null, replay, effect}.
  // Every such write outside the police page is one check. The fight before it is told by the page it was on, and for a mission by
  // the mission that was running last. The police fight's result comes later as replay {id, won, effect: {kind, value}, …}.
  // s.police = {since, checks: [{at, k: kind, g: giver, e: "police" | "swat" | 0}], fights: [{id, at, t: type, won, fx: kind, v}],
  // runs: {giver: missions finished}, cur: {id, giver}}. Missions finished come from the running mission ("getActiveQuest") changing.
  var POLICE_KEEP = 1500, policeSub = null, policeSeen = {}, lastEnc = null;
  var POLICE_KINDS = { duel: "Duels", gangwar: "Gang war", survival: "Survival", wanted: "Wanted", mission: "Missions", other: "Other fights" };
  function policeKind(path) {
    var p = String(path || "");
    return /^\/game\/duel\/survival/.test(p) ? "survival" : /^\/game\/(duel|wanted)\b/.test(p) && /wanted/.test(p) ? "wanted" : /^\/game\/duel\b/.test(p) ? "duel"
      : /^\/game\/gangwar\b/.test(p) ? "gangwar" : /^\/game\/(godfather|bar|quest|mission|city)\b/.test(p) || /fight/.test(p) && !/gangwar|duel/.test(p) ? "mission" : "other";
  }
  function policeStore(s) { return s.police = s.police || { since: Date.now(), winsFrom: Date.now(), checks: [], fights: [], runs: {}, cur: null }; }
  // Before 2.60 every fight was a check, lost ones too, and only gang war noted wins (w). Since then a lost fight is left out and a won
  // one carries w: true, but a check whose result can't be told has no w and still counts. So s.police.winsFrom = when this panel began
  // noting wins: the first won check outside gang war (or now, when there's none yet), set once. Checks before it without w were
  // fights won or lost, and they don't count. Gang war counts only wins, as before.
  function policeWinsFrom(pd) { var f = (pd.checks || []).filter(function (x) { return x.k !== "gangwar" && x.w === true; })[0]; return f ? f.at : Date.now(); }
  function policeCounted(pd, x) { return x.w === true || x.w !== false && x.k !== "gangwar" && x.at >= (pd.winsFrom || 0); }
  function policeWatch() {
    if (!client) { return; }
    if (!policeSub) {
      policeSub = client.getQueryCache().subscribe(function (ev) {
        try {
          var q = ev && ev.query;
          if (!q || ev.type !== "updated" || !q.queryKey || q.queryKey[0] !== "police" || !ev.action || ev.action.type !== "success") { return; }
          policeSeen.at = Date.now();
          notePolice(ev.action.data !== undefined ? ev.action.data : q.state.data, !!ev.action.manual);
        } catch (e) {}
      });
    }
    // Missions finished: the running mission changed or ended.
    var aq = client.getQueryCache().find({ queryKey: ["getActiveQuest"] }), d = aq && aq.state.data, id = d && d.questId != null ? String(d.questId) + "@" + d.startedAt : null;
    var s = load(), pd = s.police, cur = pd && pd.cur;
    if (pd && pd.winsFrom == null) { pd.winsFrom = policeWinsFrom(pd); save(s); }
    if ((cur ? cur.id : null) === id || aq && aq.state.status !== "success") { return; }
    pd = policeStore(s);
    if (cur && cur.giver) { pd.runs[cur.giver] = (pd.runs[cur.giver] || 0) + 1; pd.last = { giver: cur.giver, at: Date.now() }; }
    pd.cur = id ? { id: id, giver: d.data && d.data.giver || "" } : null;
    save(s);
  }
  // Did you win the fight that was just claimed? The fight pages get their fight from the game's router (mission fights, survival, …)
  // or its data cache (duels), and the fight's events end with one that names the winners. true / false, or null when it can't be told.
  function fightWonNow() {
    var me = duelMe(), ids = [ACCT, me && me.id].filter(function (x) { return x != null; }).map(String);
    if (!ids.length) { return null; }
    function inEvents(ev) {
      if (!Array.isArray(ev)) { return null; }
      for (var i = ev.length - 1; i >= 0; i--) {
        var w = ev[i] && ev[i].winners;
        if (Array.isArray(w)) { return w.some(function (x) { return ids.indexOf(String(x)) >= 0; }); }
      }
      return null;
    }
    function find(o, depth) {
      if (!o || typeof o !== "object" || depth > 3) { return null; }
      var r = inEvents(o.events);
      // A loss only counts as one when you're in that fight at all (so a different id can't hide every fight).
      if (r === false) { var j = JSON.stringify(o); if (!ids.some(function (x) { return j.indexOf(x) >= 0; })) { r = null; } }
      if (r !== null) { return r; }
      for (var k in o) { if (o[k] && typeof o[k] === "object" && !Array.isArray(o[k])) { r = find(o[k], depth + 1); if (r !== null) { return r; } } }
      return null;
    }
    try {
      var rt = window.__TSR_ROUTER__, ms = rt && rt.state && rt.state.matches || [];
      for (var i = ms.length - 1; i >= 0; i--) { var r = find(ms[i].loaderData, 0); if (r !== null) { return r; } }
      var best = null;
      client.getQueryCache().findAll({ queryKey: ["getDuelFn"] }).forEach(function (q) { if (q.state.data && (!best || q.state.dataUpdatedAt > best.state.dataUpdatedAt)) { best = q; } });
      if (best && Date.now() - best.state.dataUpdatedAt < 30 * 60000) { var d = find(best.state.data, 0); if (d !== null) { return d; } }
    } catch (e) {}
    return null;
  }
  function notePolice(data, manual) {
    if (!data || typeof data !== "object") { return; }
    var s = load(), pd = policeStore(s), changed = false, now = Date.now(), enc = data.encounter, rp = data.replay;
    if (enc && enc.id != null) { lastEnc = { id: String(enc.id), type: enc.type === "swat" ? "swat" : "police" }; }
    // A check: written by the game right after a fight was claimed (not by the police page itself).
    if (manual && !/^\/game\/police\b/.test(location.pathname)) {
      var k = policeKind(location.pathname || lastPath), g = "";
      if (k === "mission" || k === "other") { var l = pd.last; if (l && now - l.at < 15 * 60000) { g = l.giver; k = "mission"; } }
      var ck = { at: now, k: k, g: g, e: enc ? (enc.type === "swat" ? "swat" : "police") : 0 };
      if (enc && enc.id != null) { ck.id = String(enc.id); }
      // Only won fights count (the police never come after a lost one). Gang war: the game's saved last gang war fight says it.
      var won = fightWonNow();
      if (k === "gangwar") {
        var gw = client.getQueryCache().find({ queryKey: ["city", "gangwar"] }), lf = gw && gw.state.data && gw.state.data.lastFight;
        if (lf && typeof lf.won === "boolean" && (!lf.foughtAt || now - new Date(lf.foughtAt).getTime() < 30 * 60000)) { won = lf.won; }
      }
      if (won === false && !enc) { return; } // a lost fight: not counted (police after a loss would still be, to be safe)
      if (won === true) { ck.w = true; }
      // The same police still waiting (not fought or escaped yet) is not a new one.
      var prev = pd.checks[pd.checks.length - 1];
      if (!(ck.id && prev && prev.id === ck.id)) { pd.checks.push(ck); pd.checks = pd.checks.slice(-POLICE_KEEP); changed = true; }
    }
    if (rp && rp.id != null && rp.foughtAt && !pd.fights.some(function (f) { return f.id === String(rp.id); })) {
      var fx = rp.effect && rp.effect.kind ? rp.effect : null;
      pd.fights.push({ id: String(rp.id), at: now, t: lastEnc ? lastEnc.type : "", won: !!rp.won, fx: fx ? fx.kind : "", v: fx ? +fx.value || 0 : 0 });
      pd.fights = pd.fights.slice(-POLICE_KEEP); changed = true;
    }
    if (changed) { save(s); redraw(); }
  }
  // Family police odds: once a day each panel sends its own counts to the family's bucket (a Google Sheet web app, see
  // tools/police-bucket.gs) and reads the family totals back. Sent: a scrambled account id (SHA-256 of the game id, not
  // reversible to a name), counts per kind [fights, police, SWAT] and mission XP boosts. Each account has one row there that its
  // next send replaces, so nothing counts twice. s.policeShare = {off, sentAt, tryAt, fam: totals, famAt, famTry}.
  var POLICE_BUCKET = "https://script.google.com/macros/s/AKfycbw8Vb7iC_D2Ik8ApXl-PRAz1WVKqAlz8B3oJkwl2uTXwC7rlSMaImi3voAcn0rZEITc/exec";
  var POLICE_SEND_EVERY = 24 * 3600000, POLICE_FAM_EVERY = 6 * 3600000, POLICE_RETRY = 3600000, policeBusy = false;
  function policeCounts(pd) {
    var k = { gangwar: [0, 0, 0], duel: [0, 0, 0], mission: [0, 0, 0], survival: [0, 0, 0], wanted: [0, 0, 0] };
    (pd.checks || []).forEach(function (x) {
      var r = k[x.k === "other" ? "mission" : x.k];
      if (!r || !policeCounted(pd, x)) { return; }
      r[0]++; if (x.e === "police") { r[1]++; } if (x.e === "swat") { r[2]++; }
    });
    var xp = (pd.fights || []).filter(function (f) { return f.won && f.fx === "mission_xp" && f.v > 0; }).length;
    return { k: k, xp: xp };
  }
  function policeShareSet(s, f) { var x = load(); x.policeShare = x.policeShare || {}; f(x.policeShare); save(x); }
  function policeShareTick() {
    if (policeBusy || !ACCT || !window.fetch) { return; }
    var s = load(), sh = s.policeShare || {}, pd = s.police, now = Date.now(), acct = ACCT;
    if (!sh.off && pd && pd.checks && pd.checks.length && now - (sh.sentAt || 0) > POLICE_SEND_EVERY && now > (sh.tryAt || 0) && window.crypto && crypto.subtle) {
      policeBusy = true;
      policeShareSet(s, function (x) { x.tryAt = now + POLICE_RETRY; });
      var c = policeCounts(pd);
      crypto.subtle.digest("SHA-256", new TextEncoder().encode("syn-police:" + acct)).then(function (h) {
        var a = Array.prototype.map.call(new Uint8Array(h).slice(0, 8), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
        // text/plain keeps it a simple request (no preflight), which the sheet's web app accepts.
        return fetch(POLICE_BUCKET, { method: "POST", body: JSON.stringify({ a: a, since: pd.since || now, k: c.k, xp: c.xp }) });
      }).then(function (r) { return r.json(); }).then(function (r) {
        if (r && r.ok && ACCT === acct) { policeShareSet(null, function (x) { x.sentAt = Date.now(); x.famAt = 0; }); }
      }).catch(function () {}).then(function () { policeBusy = false; });
      return;
    }
    if (now - (sh.famAt || 0) > POLICE_FAM_EVERY && now > (sh.famTry || 0)) {
      policeBusy = true;
      policeShareSet(s, function (x) { x.famTry = now + POLICE_RETRY; });
      fetch(POLICE_BUCKET).then(function (r) { return r.json(); }).then(function (t) {
        if (!t || typeof t.accounts !== "number" || !t.k || ACCT !== acct) { return; }
        policeShareSet(null, function (x) { x.fam = { accounts: t.accounts, xp: +t.xp || 0, k: t.k }; x.famAt = Date.now(); });
        redraw();
      }).catch(function () {}).then(function () { policeBusy = false; });
    }
  }
  // Police odds as small cards: one per kind of fight plus all fights, police and SWAT as a percentage of fights.
  // The full lists (with the likely ranges) only show when opened (s.policeOpen, the same for both sections).
  function pctText(hits, n) { if (!n) { return "–"; } var p = hits / n * 100; return (p && p < 10 ? p.toFixed(1) : Math.round(p)) + "%"; }
  function policeCardsHtml(rows) {
    return "<div class='pcards'>" + rows.map(function (r) {
      return "<div class='pcard" + (r.all ? " all" : "") + "' title='" + esc(r.label) + ": police " + r.p + " and SWAT " + r.w + " in " + r.n + " fights'><span class='pl'>" + esc(r.short || r.label) + "</span>"
        + "<div class='pr" + (r.p ? "" : " none") + "'><b>" + pctText(r.p, r.n) + "</b>police</div><div class='pr sw" + (r.w ? "" : " none") + "'><b>" + pctText(r.w, r.n) + "</b>SWAT</div>"
        + "<span class='pn'>" + r.n + " fight" + (r.n === 1 ? "" : "s") + "</span></div>";
    }).join("") + "</div>";
  }
  function policeMoreBtn(s) { return "<button type='button' class='pmore' data-polopen>" + (s.policeOpen ? "Hide lists ▴" : "Show lists ▾") + "</button>"; }
  function policeFamHtml(s) {
    var sh = s.policeShare || {}, t = sh.fam, h = "";
    if (t && t.accounts && t.k) {
      var rows = [["gangwar", "Gang war (wins)", "Gang war"], ["duel", "Duels"], ["mission", "Missions"], ["survival", "Survival"], ["wanted", "Wanted"]], all = [0, 0, 0], cards = [], list = "";
      h += "<div class='mqhead' style='margin-top:12px'><span class='t grow'>👨‍👩‍👦 Family police odds</span><span class='idle'>" + t.accounts + " account" + (t.accounts === 1 ? "" : "s") + "</span>" + (policeHidden(s, "fam") ? "" : policeMoreBtn(s)) + policeSwitch(s, "fam") + "</div>";
      if (policeHidden(s, "fam")) { return h + policeShareHtml(sh); }
      rows.forEach(function (o) {
        var r = Array.isArray(t.k[o[0]]) ? t.k[o[0]] : [0, 0, 0];
        for (var i = 0; i < 3; i++) { all[i] += +r[i] || 0; }
        cards.push({ label: o[1], short: o[2], n: +r[0], p: +r[1], w: +r[2] });
        if (r[0]) list += "<tr><td>" + o[1] + "</td><td>" + (+r[0]) + "</td><td>" + oddsText(+r[1], +r[0]) + "</td><td>" + oddsText(+r[2], +r[0]) + "</td></tr>";
      });
      cards.push({ label: "All fights", n: all[0], p: all[1], w: all[2], all: true });
      h += policeCardsHtml(cards);
      if (s.policeOpen) {
        h += "<table class='mq pol'><thead><tr><th>After</th><th>Fights</th><th>Police</th><th>SWAT</th></tr></thead><tbody>" + list
          + "<tr style='font-weight:700'><td><b>All fights</b></td><td>" + all[0] + "</td><td>" + oddsText(all[1], all[0]) + "</td><td>" + oddsText(all[2], all[0]) + "</td></tr></tbody></table>";
      }
      h += "<div class='mqnote'><b>Mission XP boost</b>: " + (s.policeOpen ? oddsText(+t.xp || 0, all[0]) + " fights" : pctText(+t.xp || 0, all[0]) + " of fights") + "</div>";
    }
    return h + policeShareHtml(sh);
  }
  function policeShareHtml(sh) {
    return "<div class='mqnote'>" + (sh.off ? "You're not sharing your police numbers with the family. <button type='button' class='inv' data-polshare='on'>Share</button>"
      : "Your police numbers go to the family total once a day (only the counts, no names). <button type='button' class='inv' data-polshare='off'>Stop sharing</button>") + "</div>";
  }
  // Show / hide switch for each police odds section (yours: "me", the family's: "fam"). Both are shown unless switched off.
  function policeHidden(s, k) { return !!(s.policeHide && s.policeHide[k]); }
  function policeSwitch(s, k) {
    var on = !policeHidden(s, k);
    return "<button type='button' class='swt" + (on ? " on" : "") + "' data-polshow='" + k + "' role='switch' aria-checked='" + on + "' title='" + (on ? "Hide" : "Show") + " these odds'><i></i></button>";
  }
  // Odds as "1 in N", with a 95% range (Wilson) so a few lucky hits don't look like a sure thing.
  function oddsText(hits, n) {
    if (!n) { return "–"; }
    if (!hits) { return "none yet in " + n; }
    var z = 1.96, p = hits / n, den = 1 + z * z / n, mid = (p + z * z / (2 * n)) / den, half = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den;
    var one = function (x) { return x > 0 ? Math.max(1, Math.round(1 / x)) : "∞"; };
    return "1 in " + one(p) + " <span class='idle'>(" + one(mid + half) + "–" + one(Math.max(0, mid - half)) + ")</span>";
  }
  function policeHtml() {
    var s = load(), pd = s.police;
    var h = "<div class='mqhead' style='margin-top:14px'><span class='t grow'>🚓 Police odds</span>" + policeSwitch(s, "me") + "</div>";
    if (policeHidden(s, "me")) { return h + policeFamHtml(s); }
    if (!pd || !pd.checks.length) {
      return h + "<div class='mqnote'>Counts how often the police and SWAT show up after fights you win (they never come after a lost one), and what they give. It starts counting with your next win; nothing to show yet.</div>" + policeFamHtml(s || {});
    }
    // Only won fights count (older fights, from before wins were noted, are left out: see policeCounted).
    var c = pd.checks.filter(function (x) { return policeCounted(pd, x); });
    var n = c.length, pol = c.filter(function (x) { return x.e === "police"; }).length, swat = c.filter(function (x) { return x.e === "swat"; }).length;
    if (!n) { return h + "<div class='mqnote'>Counts how often the police and SWAT show up after fights you win. Nothing to show yet.</div>" + policeFamHtml(s); }
    h = h.replace("</span><button", "</span>" + policeMoreBtn(s) + "<button");
    var list = "<table class='mq pol'><thead><tr><th>After</th><th>Fights</th><th>Police</th><th>SWAT</th></tr></thead><tbody>", cards = [];
    var rows = {}, order = ["gangwar", "duel", "mission", "survival", "wanted"];
    c.forEach(function (x) {
      var key = x.k === "other" ? "mission" : x.k;
      var r = rows[key] = rows[key] || { n: 0, p: 0, w: 0, label: key === "gangwar" ? "Gang war (wins)" : POLICE_KINDS[key] || key };
      r.n++; if (x.e === "police") { r.p++; } if (x.e === "swat") { r.w++; }
    });
    order.concat(Object.keys(rows).filter(function (k) { return order.indexOf(k) < 0; })).forEach(function (k) {
      var r = rows[k]; if (!r) { return; }
      cards.push({ label: r.label, short: k === "gangwar" ? "Gang war" : r.label, n: r.n, p: r.p, w: r.w });
      list += "<tr><td>" + esc(r.label) + "</td><td>" + r.n + "</td><td>" + oddsText(r.p, r.n) + "</td><td>" + oddsText(r.w, r.n) + "</td></tr>";
    });
    list += "<tr style='font-weight:700'><td><b>All fights</b></td><td>" + n + "</td><td>" + oddsText(pol, n) + "</td><td>" + oddsText(swat, n) + "</td></tr></tbody></table>";
    cards.push({ label: "All fights", n: n, p: pol, w: swat, all: true });
    h += policeCardsHtml(cards);
    if (!s.policeOpen) {
      var xpHits = (pd.fights || []).filter(function (f) { return f.won && f.fx === "mission_xp" && f.v > 0; }).length;
      return h + "<div class='mqnote'><b>Mission XP boost</b>: " + pctText(xpHits, n) + " of fights · counting since " + shortDay(pd.since) + "</div>" + policeFamHtml(s);
    }
    h += list;
    // What the police fights gave.
    var fights = pd.fights || [];
    if (fights.length) {
      var names = { mission_xp: "mission XP", mission_cash: "mission cash", duel_honor: "duel honor" }, out = {};
      fights.forEach(function (f) { var key = (f.t === "swat" ? "SWAT" : "Police") + " " + (f.won ? "won" : "lost") + (f.fx ? ": " + (f.v > 0 ? "+" : "") + f.v + "% " + (names[f.fx] || f.fx) : f.won ? ": badges / XP and cash" : ""); out[key] = (out[key] || 0) + 1; });
      var xp = fights.filter(function (f) { return f.won && f.fx === "mission_xp" && f.v > 0; }).length;
      h += "<div class='mqnote'>" + Object.keys(out).sort().map(function (k) { return esc(k) + " ×" + out[k]; }).join(" · ")
        + "<br><b>Mission XP boost</b>: " + oddsText(xp, n) + " fights</div>";
    }
    return h + "<div class='mqnote'>Counting since " + shortDay(pd.since) + ". 1 in N per won fight, with the likely range in brackets; it gets sharper with every police or SWAT that shows up (20–30 make a solid number).</div>" + policeFamHtml(s);
  }

  // ===== Personal: duel scan =====
  // Walks the player ranking around your place, loads each opponent the way the game's own compare screen does, and plays many
  // simulated fights with the game's fight rules (fightEngine) to get a win chance. Only reads: a fight is only ever started by you, in the game.
  // The real fight's dice are the server's, so this is a chance, not a prediction. Last scan: s.duelScan = {at, myRank, rows}.
  var DUEL_SIMS = 200, DUEL_RANGES = [10, 25, 50], DUEL_FAIL_MAX = 5, duelRange = 50, duelFilter = 70, duelState = null, duelKit = null;
  // The game's fight rules. Since the game update of Nov 2026 the game works fights out on its server, so these are a copy of its own
  // fight code (as it was on Nov 6, with the class balance patch of Dec 2: Bully dodge 9.1% → 7%, and a vest's damage reduction now
  // multiplies with the class's own instead of adding to it) and its dice. Your stats, items and weapon still come from the game's current files (dep), and
  // every real fight the game shows is checked against these rules (fightCheck), so a change on the game's side gets noticed.
  function FightDice(seed) { this.seed = seed; this.state = 0; this.reset(); }
  FightDice.prototype.reset = function () { this.state = typeof this.seed === "string" ? this.hashString(this.seed) : this.seed; return this.state; };
  FightDice.prototype.extend = function (t) { var n = typeof t === "string" ? this.hashString(t) : t; return new FightDice(this.state ^ n); };
  FightDice.prototype.hashString = function (e) { var t = 2166136261; for (var n = 0; n < e.length; n++) { t ^= e.charCodeAt(n); t = Math.imul(t, 16777619); } return t >>> 0; };
  FightDice.prototype.random = function () { var e = this.state += 1831565813; e = Math.imul(e ^ e >>> 15, e | 1); e ^= e + Math.imul(e ^ e >>> 7, e | 61); return ((e ^ e >>> 14) >>> 0) / 4294967296; };
  FightDice.prototype.prob = function (p) { return this.random() < p; };
  FightDice.prototype.draw = function (a) { if (!a.length) { throw new Error("Cannot pick from an empty array."); } return a[this.int(0, a.length - 1)]; };
  FightDice.prototype.shuffle = function (a) { var t = a.slice(); for (var i = t.length - 1; i > 0; i--) { var j = this.int(0, i), x = t[i]; t[i] = t[j]; t[j] = x; } return t; };
  FightDice.prototype.int = function (a, b) { var n = Math.ceil(a), r = Math.floor(b); return Math.floor(this.random() * (r - n + 1)) + n; };
  FightDice.prototype.float = function (a, b) { return this.random() * (b - a) + a; };
  // dep: charStats(character, at) and weapon(character) from the game's getCharacterStats / getCharacterWeapon files, and from its ItemImg
  // file the item table, itemStats(item) and inactive(entry, combat) (an item in the grid the game doesn't count).
  function fightEngine(dep) {
    var DODGE = { bully: 0.07, rogue: 0.101, tactician: 0.071 }, LEVEL_GAP = 50, LIFE = { tactician: 2, rogue: 3.85, bully: 4.4 };
    var THROW = { beforeFight: "fightThrowChance", beforeRound: "roundThrowChance", afterHit: "afterHitThrowChance", afterCrit: "afterCritThrowChance", lowHp: "throwOnLifeBelowPerc" };
    var n0 = function (v) { return v == null ? 0 : v; }, clamp01 = function (v) { return Math.max(0, Math.min(1, v)); };
    var raise = function (v, add, max) { return Math.max(v, Math.min(v + add, max)); };
    var luck = function (e) { return Math.ceil(e.luck * (1 + n0(e.luckBuffPerc))); };
    var critChance = function (e) { return Math.min(0.5, Math.max(0, luck(e) / (40.38 * e.level))) + n0(e.critChanceBuffPerc); };
    var attack = function (e) { return Math.ceil(e.attack * (1 + n0(e.attackBuffPerc))); };
    var power = function (e) { return (1 + n0(e.damageBuffPerc) - n0(e.damageDebuffPerc)) * 0.055 * attack(e); };
    var endurance = function (e) { return Math.ceil(e.endurance * (1 + n0(e.enduranceBuffPerc))); };
    var maxLife = function (e) { return Math.ceil(endurance(e) * (e.level + 1) * LIFE[e.spec]); };
    var classCut = function (spec) { return spec === "tactician" ? 0.1 : spec === "rogue" ? 0.25 : spec === "bully" ? 0.5 : undefined; };
    var toughness = function (e) { return Math.ceil(e.toughness * (1 + n0(e.toughnessBuffPerc))); };
    var resist = function (e) { return Math.min(0.4, Math.max(0, toughness(e) / (44.27 * e.level))) + n0(e.defenseBuffPerc) * (1 + classCut(e.spec)); };
    var miss = function (m, d) { return { damage: 0, isCrit: false, isDodged: !!d, isMiss: !!m }; };
    function TurnLimit() { this.message = "Combat exceeded its turn limit."; }
    TurnLimit.prototype = Object.create(Error.prototype);
    function stats(c) {
      var t = dep.charStats(c.character, c.at);
      if (!c.character.combat.some(function (x) { return x.item.id === c.weapon.id; })) { var w = dep.itemStats(c.weapon); Object.keys(w).forEach(function (k) { t[k] = n0(t[k]) + w[k]; }); }
      c.buffTimers.forEach(function (b) { if (!(b.roundsLeft <= 0)) { Object.keys(b.stats).forEach(function (k) { t[k] = n0(t[k]) + b.stats[k]; }); } });
      return t;
    }
    function damage(o) {
      var d = stats(o.attacker), f = stats(o.defender), s = o.using, rnd = o.rnd;
      if (s.id === "tnt") { var e = dep.itemStats(s); return { damage: Math.ceil(Math.max(0, maxLife(f) * n0(e.damagePerc) * (1 - n0(f.explosionResistancePerc) - n0(f.damageResistancePerc)))), isCrit: false, isDodged: false, isMiss: false }; }
      if (!rnd.prob(clamp01(n0(d.accuracy) + n0(d.accuracyBuffPerc) - n0(d.accuracyDebuffPerc) - n0(f.hitChanceReductionPerc)))) { return miss(true, false); }
      if (rnd.prob(clamp01(DODGE[o.defender.character.spec] + n0(f.dodgeBuffPerc)))) { return miss(false, true); }
      var sd = dep.table[s.id];
      if (!sd || sd.type !== "weapon") { throw new Error("Cannot compute damage with non-weapon item " + s.id); }
      var crit = rnd.prob(critChance(d) * (1 - resist(f))), mult = crit ? 2 + n0(d.critDamageBuffPerc) : 1, roll = rnd.int(s.minDamage, s.maxDamage);
      var vs = { bully: n0(d.damageVsBullyPerc), tactician: n0(d.damageVsTacticianPerc), rogue: n0(d.damageVsRoguePerc) }[f.spec];
      var raw = Math.round(power(d) * roll * mult * (1 + vs)) * ((1 - classCut(f.spec)) * (1 - n0(f.damageResistancePerc)) - n0(f.defenseBuffPerc));
      var gap = Math.max(0, f.level - d.level);
      return { damage: Math.round(Math.max(2, raw * (1 - gap / (gap + LEVEL_GAP)))), isCrit: crit, isDodged: false, isMiss: false };
    }
    function heal(target, st) { if (!st.healPerc) { return 0; } var n = stats(target); return Math.floor(maxLife(n) * (st.healPerc + n0(n.healBuffPerc))); }
    function tick(c, ev) {
      var adren = c.buffTimers.some(function (b) { return b.roundsLeft > 0 && b.stats.defenseBuffPerc; }), smoke = c.buffTimers.some(function (b) { return b.roundsLeft > 0 && b.stats.accuracyDebuffPerc; });
      c.buffTimers = c.buffTimers.map(function (b) { return Object.assign({}, b, { roundsLeft: b.roundsLeft - 1 }); }).filter(function (b) { return b.roundsLeft > 0; });
      if (adren) { ev.push({ type: "effect_update", to: c.character.id, effect: "adrenalin", roundsLeft: Math.max.apply(null, [0].concat(c.buffTimers.filter(function (b) { return b.stats.defenseBuffPerc; }).map(function (b) { return b.roundsLeft; }))) }); }
      if (smoke && !c.buffTimers.some(function (b) { return b.stats.accuracyDebuffPerc; })) { ev.push({ type: "effect_end", to: c.character.id, effect: "smoke" }); }
    }
    function use(from, target, item, rnd) {
      var i = dep.itemStats(item), o = { heal: 0, damage: 0 };
      if (i.healPerc) { var h = heal(target, i); target.life = raise(target.life, h, maxLife(stats(target))); o.heal += h; }
      if (i.damagePerc) { var d = damage({ attacker: from, defender: target, using: item, rnd: rnd }); target.life = Math.max(target.life - d.damage, 0); o.damage += d.damage; }
      var buff = function (k, rounds) { if (i[k]) { var st = {}; st[k] = i[k]; target.buffTimers.push({ stats: st, roundsLeft: rounds == null ? Infinity : rounds }); } };
      buff("accuracyDebuffPerc", i.accuracyDebuffRounds); buff("critChanceBuffPerc"); buff("critDamageBuffPerc"); buff("damageBuffPerc");
      buff("damageDebuffPerc", i.damageDebuffRounds); buff("defenseBuffPerc", i.defenseBuffRounds); buff("explosionResistancePerc");
      if (i.stunRounds) { target.stunnedRounds += i.stunRounds; }
      return o;
    }
    function throwItems(self, enemy, trigger, rnd) {
      var out = [], done = false, key = THROW[trigger];
      if (self.life <= 0) { return out; }
      var grid = self.character.combat;
      for (var k = 0; k < grid.length && !done; k++) {
        var m = grid[k];
        if (dep.inactive(m, grid)) { continue; }
        var def = dep.table[m.item.id];
        if (!def || def.type !== "consumable" || def.kind === "ammo") { continue; }
        var g = dep.itemStats(m.item)[key];
        if (!g || self.thrownItemIds.has(m.item.id) || !(trigger === "lowHp" ? self.life <= maxLife(stats(self)) * g : rnd.prob(g))) { continue; }
        self.thrownItemIds.add(m.item.id); done = true;
        var to = def.target === "self" ? self : enemy, r = use(self, to, m.item, rnd);
        out.push({ type: "consumable", from: self.character.id, to: to.character.id, damage: r.damage, heal: r.heal, thrown: m });
      }
      return out;
    }
    function turn(att, def, rnd, isAggressor, useConsumables) {
      var out = [], c = damage({ attacker: att, defender: def, rnd: rnd, using: att.weapon }), dmg = c.damage, landed = dmg > 0 && !c.isMiss && !c.isDodged;
      att.hasAttacked = true;
      var extra = stats(att).doubleShotChanceBuffPerc || 0, second = landed && def.life > dmg && extra > 0 && rnd.prob(extra) ? Math.max(1, Math.round(dmg * rnd.float(0.1, 0.2))) : 0;
      def.life = Math.max(def.life - dmg - second, 0);
      var stunP = stats(att).stunChancePerc || 0, stun = stunP > 0 && landed && def.life > 0 && rnd.prob(stunP);
      if (stun) { def.stunnedRounds += 1; }
      var st = stats(att), healP = st.healOnAttackChancePerc || 0, healed = healP > 0 && landed && rnd.prob(healP) ? Math.floor(maxLife(st) * n0(st.healOnAttackPerc)) : 0;
      if (healed > 0) { att.life = raise(att.life, healed, maxLife(st)); }
      var ev = { type: "attack", from: att.character.id, to: def.character.id, damage: dmg };
      if (second > 0) { ev.secondDamage = second; }
      ev.isCrit = c.isCrit; ev.isDodged = c.isDodged; ev.isMiss = c.isMiss;
      if (stun) { ev.isStun = stun; }
      if (healed > 0) { ev.heal = healed; }
      out.push(ev);
      if (def.life > 0 && !c.isMiss && !c.isDodged && (!isAggressor(def) || useConsumables)) {
        if (c.isCrit) { out.push.apply(out, throwItems(def, att, "afterCrit", rnd)); }
        out.push.apply(out, throwItems(def, att, "afterHit", rnd));
        out.push.apply(out, throwItems(def, att, "lowHp", rnd));
      }
      return out;
    }
    function round(aggressor, target, rnd, useConsumables, maxTurns) {
      var out = [], isAggressor = function (c) { return c.character.id == aggressor.character.id; };
      if (maxTurns == null) { maxTurns = Infinity; }
      if (useConsumables) { out.push.apply(out, throwItems(aggressor, target, "beforeFight", rnd)); }
      out.push.apply(out, throwItems(target, aggressor, "beforeFight", rnd));
      var a = stats(aggressor), b = stats(target), first = rnd.prob(0.5 + n0(a.firstBlowBuffPerc) - n0(b.firstBlowBuffPerc)), turns = 0;
      while (aggressor.life > 0 && target.life > 0) {
        if (++turns > maxTurns) { throw new TurnLimit(); }
        if (useConsumables) { out.push.apply(out, throwItems(aggressor, target, "beforeRound", rnd)); }
        out.push.apply(out, throwItems(target, aggressor, "beforeRound", rnd));
        if (aggressor.life <= 0 || target.life <= 0) { break; }
        var att = first ? aggressor : target, def = first ? target : aggressor;
        if (att.stunnedRounds > 0) { --att.stunnedRounds; } else { out.push.apply(out, turn(att, def, rnd, isAggressor, useConsumables)); }
        first = !first;
        tick(aggressor, out); tick(target, out);
      }
      out.push({ type: "round_result", winner: aggressor.life > 0 ? aggressor.character.id : target.character.id, loser: aggressor.life > 0 ? target.character.id : aggressor.character.id });
      return out;
    }
    function fighter(character, at) {
      var c = { character: character, at: at || new Date(), life: 0, buffTimers: [], weapon: dep.weapon(character), thrownItemIds: new Set(), stunnedRounds: 0, hasAttacked: false };
      c.life = maxLife(stats(c));
      return c;
    }
    function fight(o) {
      var at = o.at || new Date(), init = o.initialHealth || {}, aggr = o.aggressors.map(function (e) { return fighter(e, at); }), targ = o.targets.map(function (e) { return fighter(e, at); });
      aggr.concat(targ).forEach(function (c) { var h = init[String(c.character.id)]; if (h !== undefined) { c.life = Math.max(1, Math.floor(c.life * Math.max(0, h))); } });
      var ev = [], rounds = 0;
      while (aggr.length && targ.length) {
        var a = aggr[0], t = targ[0], r = round(a, t, o.rnd, o.useConsumables, o.maxTurnsPerRound);
        ev.push.apply(ev, r);
        var won = r.filter(function (x) { return x.type === "round_result"; })[0].winner == a.character.id;
        (won ? targ : aggr).splice(0, 1);
        ev.push({ type: "character_died", id: (won ? t : a).character.id });
        rounds += 1;
      }
      var aIds = o.aggressors.map(function (e) { return e.id; }), tIds = o.targets.map(function (e) { return e.id; }), aWon = targ.length === 0;
      ev.push({ type: "fight_result", winners: aWon ? aIds : tIds, losers: aWon ? tIds : aIds, round: rounds });
      return ev;
    }
    return { fight: fight, damage: damage, fighter: fighter, stats: stats, Rnd: FightDice, itemStats: dep.itemStats, table: dep.table, weaponOf: dep.weapon };
  }
  // A fighter as the game sends one, with the lists the fight rules expect filled in.
  function fighterData(c, id) {
    var f = Object.assign({}, c);
    if (f.id == null) { f.id = id; }
    ["combat", "food", "gang"].forEach(function (k) { if (!Array.isArray(f[k])) { f[k] = []; } });
    if (!f.equipment || typeof f.equipment !== "object") { f.equipment = {}; }
    return f;
  }
  function duelTools() {
    if (duelKit) { return Promise.resolve(duelKit); }
    var idx = gameIndex();
    if (!idx) { return Promise.reject(new Error("the game's files weren't found, reload the game and try again")); }
    return gameText(idx).then(function (t) {
      var urls = [];
      ["getCharacterStats", "getCharacterWeapon", "ItemImg", "duels"].forEach(function (n) { gameChunks(t, n).forEach(function (f) { urls.push(gameDir() + f); }); });
      urls.push(idx);
      return Promise.all(urls.map(gameModule));
    }).then(function (mods) {
      var all = [];
      mods.forEach(function (m) { Object.keys(m).forEach(function (k) { var v = m[k]; all.push({ v: v, src: typeof v === "function" ? String(v) : "" }); }); });
      var pick = function (test) { for (var i = 0; i < all.length; i++) { try { if (test(all[i].v, all[i].src)) { return all[i].v; } } catch (e) {} } return null; };
      var dep = {
        charStats: pick(function (v, s) { return s.length < 3000 && /crit_chance/.test(s) && /equipment/.test(s) && /combat/.test(s); }),
        weapon: pick(function (v, s) { return s.length < 400 && /\.combat\.find\(/.test(s) && /\.item\)&&!/.test(s); }),
        table: pick(function (v) { return v && typeof v === "object" && v.tnt && v.tnt.type; }),
        itemStats: pick(function (v, s) { return s.length < 3000 && /camouflage_suit/.test(s) && /hitChanceReductionPerc/.test(s); }),
        inactive: null
      };
      // The game's weapon pick skips grid items it doesn't count; that same check decides which items get thrown.
      var skip = dep.weapon && (String(dep.weapon).match(/\.item\)&&!([\w$]+)\(/) || [])[1];
      dep.inactive = skip && pick(function (v, s) { return s.indexOf("function " + skip + "(") === 0; }) || pick(function (v, s) { return /^function [\w$]+\(([\w$]+),([\w$]+)\)\{return [\w$]+\(\1,\2\)!==void 0\}$/.test(s); });
      if (!dep.charStats || !dep.weapon || !dep.table || !dep.itemStats || !dep.inactive) { throw new Error("the game's fighter data wasn't recognised (the game may have changed)"); }
      var kit = fightEngine(dep);
      kit.opponent = null; kit.duel = null;
      all.forEach(function (x) {
        if (!kit.duel && x.src.length < 300 && /queryKey:[\w$]+\.duel\(/.test(x.src)) { kit.duel = x.v; }
        // The opponent query's builder hides its key: only builders of that shape get tried, and building a query's options sends nothing.
        if (!kit.opponent && x.src.length < 200 && /^\(\.\.\.([\w$]+)\)=>[\w$]+\(\1\[0\]\?\.data,/.test(x.src)) {
          try { var o = x.v({ data: { id: 1 } }); if (o && o.queryKey && /opponent/i.test(JSON.stringify(o.queryKey))) { kit.opponent = x.v; } } catch (e) {}
        }
      });
      if (!kit.opponent) { throw new Error("the game's duel code wasn't recognised (the game may have changed)"); }
      duelKit = kit;
      return kit;
    });
  }
  function duelMe() {
    var q = client && client.getQueryCache().find({ queryKey: ["getMe"] }), d = q && q.state.data;
    return d && (Array.isArray(d.combat) ? d : d.user && Array.isArray(d.user.combat) ? d.user : null);
  }
  // Every real fight the game shows (your duels, fights from the mail, your last gang war fight) is checked against the fight rules:
  // each landed hit has to be within what the rules allow for that attacker, defender and crit. Only hits before the first thrown item
  // that changes stats count. s.fightCheck = {v, list: [{id, at, n hits checked, bad}]} for the last FIGHT_CHECK_KEEP fights.
  // Duel replays leave out the hired gang, which counts: with 3 or more star members it adds 2% damage (and with 5, crit chance,
  // which doesn't change a hit's size). So your own side gets your gang from your player data, and for anyone else whose gang
  // isn't shown, a hit may be up to 2% above the top of the range (GANG_DAMAGE). FIGHT_RULES_V 2 drops the counts from before that, 3 the ones from before the Dec 2 balance patch (and fights older than RULES_FROM are skipped).
  var FIGHT_RULES_V = 3, RULES_FROM = Date.UTC(2026, 11, 2, 12), FIGHT_CHECK_KEEP = 30, GANG_DAMAGE = 1.02, fightChecked = {}, fightCheckLoading = false;
  function hitRoll(kit, att, def, crit, high) {
    var n = 0;
    return kit.damage({ attacker: att, defender: def, using: att.weapon, rnd: { prob: function () { n++; return n === 1 || n === 3 && crit; }, int: function (a, b) { return high ? b : a; } } }).damage;
  }
  function fightCheck(kit, att, def, events, at) {
    var t = at ? new Date(at).getTime() : 0, when = new Date(t > 0 ? t : Date.now()), side = {}, n = 0, bad = 0, me = client ? duelMe() : null, loose = {};
    [[att, "syn-a"], [def, "syn-d"]].forEach(function (p) {
      var x = p[0];
      if (!Array.isArray(x.gang)) {
        if (me && Array.isArray(me.gang) && String(me.id) === String(x.id)) { x = Object.assign({}, x, { gang: me.gang }); } else { loose[x.id] = true; }
      }
      side[x.id] = kit.fighter(fighterData(x, p[1]), when);
    });
    for (var i = 0; i < events.length; i++) {
      var ev = events[i];
      if (!ev) { continue; }
      if (ev.type === "consumable") {
        var st = ev.thrown && ev.thrown.item ? kit.itemStats(ev.thrown.item) : null;
        if (!st || Object.keys(st).some(function (k) { return /(?:Buff|Debuff|Resistance)Perc$/.test(k); })) { break; }
        continue;
      }
      if (ev.type === "round_result" || ev.type === "character_died") { break; }
      if (ev.type !== "attack" || ev.isMiss || ev.isDodged || typeof ev.damage !== "number") { continue; }
      var a = side[ev.from], d = side[ev.to];
      if (!a || !d || a === d) { continue; }
      n++;
      var hi = hitRoll(kit, a, d, !!ev.isCrit, true);
      if (loose[ev.from]) { hi = Math.floor(hi * GANG_DAMAGE); }
      if (ev.damage < hitRoll(kit, a, d, !!ev.isCrit, false) - 1 || ev.damage > hi + 1) { bad++; }
    }
    return { n: n, bad: bad };
  }
  function noteFight(key, att, def, events, at) {
    if (at && new Date(at).getTime() < RULES_FROM) { return; } // fought under the old rules
    if (fightChecked[key] || !att || !def || att.id == null || def.id == null || !Array.isArray(events) || !events.length) { return; }
    if (!duelKit) { if (!fightCheckLoading) { fightCheckLoading = true; duelTools().catch(function () {}); } return; }
    fightChecked[key] = true;
    var s = load(), fc = s.fightCheck && s.fightCheck.v === FIGHT_RULES_V ? s.fightCheck : { v: FIGHT_RULES_V, list: [] };
    if (fc.list.some(function (x) { return x.id === key; })) { return; }
    var r;
    try { r = fightCheck(duelKit, att, def, events, at); } catch (e) { r = { n: 1, bad: 1 }; } // real fight data the rules can't take counts against them
    if (!r.n) { return; }
    fc.list.push({ id: key, at: Date.now(), n: r.n, bad: r.bad });
    fc.list = fc.list.slice(-FIGHT_CHECK_KEEP);
    s.fightCheck = fc;
    save(s);
  }
  function checkSeenFights() {
    if (!client) { return; }
    var cache = client.getQueryCache();
    cache.findAll({ queryKey: ["getDuelFn"] }).forEach(function (q) {
      var d = q.state && q.state.data, c = d && d.characters;
      if (d && c && d.id != null) { noteFight("duel-" + d.id, c.attacker, c.defender, c.events, d.createdAt); }
    });
    var g = cache.find({ queryKey: ["city", "gangwar"] }), lf = g && g.state.data && g.state.data.lastFight;
    if (lf && (lf.requestId || lf.foughtAt)) { noteFight("gang-" + (lf.requestId || lf.foughtAt), lf.attacker, lf.defender, lf.events, lf.foughtAt); }
  }
  function fightCheckSum(s) {
    var fc = s.fightCheck && s.fightCheck.v === FIGHT_RULES_V ? s.fightCheck : { list: [] }, n = 0, bad = 0;
    fc.list.forEach(function (x) { n += x.n; bad += x.bad; });
    return { n: n, bad: bad, fights: fc.list.length, off: n >= 10 && bad > n * 0.1 };
  }
  function fightCheckNote(s) {
    var c = fightCheckSum(s);
    if (!c.n) { return " The game now works fights out on its server, so these use a copy of its fight rules. It gets checked against your real fights once you've had some."; }
    if (c.off) { return " ⚠ " + c.bad + " of " + c.n + " hits in your recent real fights didn't match the fight rules used here. The game has probably changed them, so treat these numbers as rough until the script is updated."; }
    return " Uses a copy of the game's fight rules, checked against " + c.n + " hits from your last " + c.fights + " real fight" + (c.fights === 1 ? "" : "s") + ": " + (c.bad ? (c.n - c.bad) + " matched." : "all matched.");
  }
  function duelWinChance(kit, me, foe) { return Math.round(duelWinRate(kit, me, foe, Math.floor(Math.random() * 2147483647), DUEL_SIMS) * 100); }
  function duelWinRate(kit, me, foe, seed, sims) {
    var wins = 0, at = new Date();
    for (var i = 0; i < sims; i++) {
      try {
        var ev = kit.fight({ aggressors: [me], targets: [foe], rnd: new kit.Rnd(seed + i), useConsumables: true, at: at, maxTurnsPerRound: 1000 }), end = ev[ev.length - 1];
        if (end && end.winners && end.winners.indexOf(me.id) >= 0) { wins++; }
      } catch (e) {} // a fight past the game's turn limit doesn't count as a win
    }
    return wins / sims;
  }
  // What you deal to each class: the game's own damage code with the dice fixed, so weapon, gear, ammo, crew and food all count.
  // The target is a stand-in at your level with no toughness or armor. Thrown items only count in a fight, so they aren't in here.
  var DMG_CLASSES = [["tactician", 10], ["rogue", 25], ["bully", 50]], dmgLoading = false, dmgError = ""; // the class's damage reduction, in %
  // One attack from fighter att on fighter def, with the game's damage code and the dice fixed: lowest and highest roll, with and
  // without a crit. The dice come in this order: does it hit, do they dodge, is it a crit.
  function hitDice(kit, att, def) {
    var odds, hit = function (crit, high) {
      odds = [];
      var r = kit.damage({ attacker: att, defender: def, using: att.weapon, rnd: { prob: function (p) { odds.push(p); return odds.length === 1 || odds.length === 3 && crit; }, int: function (a, b) { return high ? b : a; } } });
      if (r.isMiss || r.isDodged || r.isCrit !== crit) { throw new Error("the game's damage code wasn't recognised (the game may have changed)"); }
      return r.damage;
    };
    var d = { lo: hit(false, false), hi: hit(false, true), critLo: hit(true, false), critHi: hit(true, true) };
    d.hit = odds[0]; d.dodge = odds[1]; d.crit = odds[2];
    // A landed shot can fire a second one for 10–20% of its damage.
    d.avg = d.hit * (1 - d.dodge) * ((1 - d.crit) * (d.lo + d.hi) / 2 + d.crit * (d.critLo + d.critHi) / 2) * (1 + (kit.stats(att).doubleShotChanceBuffPerc || 0) * 0.15);
    return d;
  }
  function damageRows(kit, me) {
    var at = new Date(), mine = kit.fighter(me, at), st = kit.stats(mine), rows = DMG_CLASSES.map(function (c) {
      var foe = kit.fighter({ id: 0, login: "", spec: c[0], xp: me.xp, attack: 0, endurance: 1, luck: 0, toughness: 0, combat: [], equipment: {}, food: [], gang: [] }, at), d = hitDice(kit, mine, foe);
      var vs = st[{ tactician: "damageVsTacticianPerc", rogue: "damageVsRoguePerc", bully: "damageVsBullyPerc" }[c[0]]] || 0;
      return { spec: c[0], cut: c[1], vs: vs, lo: d.lo, hi: d.hi, critLo: d.critLo, critHi: d.critHi, hit: d.hit, dodge: d.dodge, crit: d.crit, avg: Math.round(d.avg) };
    });
    return { rows: rows, attack: Math.ceil(st.attack * (1 + (st.attackBuffPerc || 0))), min: mine.weapon.minDamage, max: mine.weapon.maxDamage, bonus: st.damageBuffPerc || 0, extra: st.doubleShotChanceBuffPerc || 0 };
  }
  function damageHtml() {
    var me = duelMe(), h = "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Your damage</span></div>", pct = function (v) { return +(v * 100).toFixed(1) + "%"; }, n = function (v) { return v.toLocaleString("en-US"); };
    if (!me) { return h + "<div class='mqnote'>Your fighter hasn't loaded yet.</div>"; }
    if (!duelKit && !dmgError) {
      if (!dmgLoading) { dmgLoading = true; duelTools().then(redraw, function (e) { dmgError = String(e && e.message || e); redraw(); }); }
      return h + "<div class='st wait'>Loading the game's damage code…</div>";
    }
    var d;
    try {
      if (dmgError) { throw new Error(dmgError); }
      if (!duelKit.damage || !duelKit.fighter || !duelKit.stats) { throw new Error("the game's damage code wasn't recognised (the game may have changed)"); }
      d = damageRows(duelKit, me);
    } catch (e) { return h + "<div class='st bad'>Couldn't work it out: " + esc(e.message || e) + ".</div>"; }
    var top = d.rows[0];
    h += "<div class='dqfacts'>Attack <b>" + n(d.attack) + "</b> · Weapon <b>" + n(d.min) + "–" + n(d.max) + "</b> · Crit chance <b>" + pct(top.crit) + "</b> · Crit <b>×" + (top.critHi / top.hi).toFixed(2) + "</b>"
      + (d.bonus ? " · Damage <b>+" + pct(d.bonus) + "</b>" : "") + (d.extra ? " · Extra shot <b>" + pct(d.extra) + "</b>" : "") + "</div>";
    h += "<table class='dq'><thead><tr><th style='text-align:left'>Against</th><th>Normal</th><th>Crit</th><th title='Per attack, counting crits, misses and dodges'>Average</th></tr></thead><tbody>";
    d.rows.forEach(function (r) {
      h += "<tr><td style='text-align:left;white-space:nowrap;color:var(--fg)' title='Takes " + r.cut + "% less damage'>" + specIcon(r.spec) + SPECS[r.spec] + "<div style='font-size:11px'><span class='idle'>−" + r.cut + "%</span>"
        + (r.vs ? " <span style='color:" + (r.vs > 0 ? "#93d36d" : "#ff8a8a") + "' title='Your weapon does " + pct(Math.abs(r.vs)) + (r.vs > 0 ? " more" : " less") + " damage against this class'>" + (r.vs > 0 ? "+" : "−") + pct(Math.abs(r.vs)) + "</span>" : "") + "</div></td>"
        + "<td style='white-space:nowrap'>" + n(r.lo) + "–" + n(r.hi) + "</td><td style='white-space:nowrap'>" + n(r.critLo) + "–" + n(r.critHi) + "</td>"
        + "<td title='You hit " + pct(r.hit) + " of the time, then they dodge " + pct(r.dodge) + "' style='color:var(--fg);font-weight:600'>" + n(r.avg) + "</td></tr>";
    });
    return h + "</tbody></table><div class='mqnote'>" + (d.rows.some(function (r) { return r.vs; }) ? "Next to each class: its damage reduction, then your weapon's bonus against it. " : "") + "With your current gear, against a player at your level with no toughness or armor. Toughness lowers your crit chance, armor lowers your damage, and players above your level take less. Items thrown during a fight aren't counted.</div>";
  }
  function runDuelScan() {
    if (duelState && duelState.running) { return; }
    if (!client) { findClient(); }
    var me = duelMe();
    if (!me) { duelState = { error: "Your fighter hasn't loaded yet. Open a game page and try again." }; redraw(); return; }
    var myRank = me.ranking && +me.ranking.position || 0;
    if (!myRank) { duelState = { error: "Your place in the ranking isn't known yet. Open the game's ranking once and try again." }; redraw(); return; }
    duelState = { running: true, step: "Loading the game's duel code…" }; redraw();
    var foeKeys = "", myHonor = +me.honor || 0, range = duelRange, first = Math.max(1, myRank - range), lastWanted = myRank + Math.ceil(range / 2), found = [], seen = {}, own = {};
    if (last) { members(last.fam).forEach(function (m) { own[m.id] = true; }); }
    duelTools().then(function (kit) {
      return playerRanking().then(function (fn) {
        var start = first, pages = 0;
        function list() {
          if (start > lastWanted || pages >= 20) { return Promise.resolve(); }
          pages++;
          return (pages > 1 ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return fn({ data: { start: start } }); }).then(function (d) {
            var players = d && d.players || [];
            players.forEach(function (x) {
              var rank = +x.rank || 0;
              if (x.id === me.id) { myHonor = +x.honor || myHonor; }
              // Family members are listed too, marked 🎩 (rated like anyone else).
              if (rank < first || rank > lastWanted || seen[x.id] || x.id === me.id) { return; }
              seen[x.id] = true;
              found.push({ id: x.id, name: x.name, rank: rank, level: +x.level || 0, spec: x.spec || "", honor: +x.honor || 0, family: x.family && (x.family.name || x.family) || "", ours: !!own[String(x.id)] });
            });
            var lastRank = d && d.batchLast || players.reduce(function (a, x) { return Math.max(a, x.rank || 0); }, 0);
            if (!players.length || lastRank < start) { return; }
            start = lastRank + 1;
            return list();
          });
        }
        return list();
      }).then(function () {
        found.sort(function (a, b) { return a.rank - b.rank; });
        var rows = [], fails = 0;
        function next(i) {
          if (i >= found.length || fails >= DUEL_FAIL_MAX) { return Promise.resolve(); }
          duelState = { running: true, step: "Checking " + (i + 1) + " of " + found.length + ": " + found[i].name, done: i, total: found.length }; redraw();
          return (i ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return client.fetchQuery(kit.opponent({ data: { id: found[i].id } })); }).then(function (foe) {
            if (!foe) { fails++; return; }
            fails = 0;
            var row = found[i]; row.win = duelWinChance(kit, me, foe); rows.push(row); duelFoes[row.id] = foe; foeKeys = Object.keys(foe).sort().join(",");
          }, function () { fails++; }).then(function () { return next(i + 1); });
        }
        return next(0).then(function () {
          if (!rows.length && found.length) { throw new Error("no opponent could be loaded"); }
          var s = load();
          s.duelKeys = s.duelKeys || {}; s.duelKeys.opponent = foeKeys;
          s.duelScan = { at: Date.now(), myRank: myRank, myHonor: myHonor, rows: rows, partial: rows.length < found.length };
          save(s);
          duelState = null;
        });
      });
    }).catch(function (e) { duelState = { error: String(e && e.message || e) }; }).then(redraw);
  }
  // Honor isn't in the game's files, the server decides it, so it's learned from real fights: your own attacks as they happen, and
  // every attack on you from the mail. Each fight record has both players and both rewards, so what an attacker won or lost counts
  // whoever the attacker was. Fight records don't carry honor at the time, so aHonor and dHonor are their honor when read, and only
  // fights read within a day count for the formula. Found in 121 real fights (2026-11-03): the winner gets W and the loser loses 0.8 W, in
  // both directions, with W = k × loser's honor × (loser's honor ÷ winner's)^p, k 0.058, p 1.07. It predicted a known win of 20-30k
  // it wasn't fitted on (26k beating 96k: 22.7k), and is usually within 1.5×, sometimes 2.4×: same-pair wins vary, for reasons not found.
  // With enough fresh fights k and p are refitted from them.
  // s.duelLog = [{id, gain, ratio, won, at}], newest 300 (entries from before 2.12 have no "won" and are wins).
  // s.duelDefended = {won, lost, honor}: attacks on you and your honor change from them, counted once per fight.
  var HONOR_MIN = 3, HONOR_KEEP = 500, MAIL_PAGES = 10, DUEL_LOG_V = 2, HONOR_K = 0.058, HONOR_P = 1.07, HONOR_LOSER = 0.8, HONOR_REFIT = 20, duelSeen = {}, duelSort = "rank", learnState = null;
  function duelSeenInLog(s, id) { return (s.duelSeenIds || []).indexOf(id) >= 0 || (s.duelLog || []).some(function (l) { return l.id === id; }); }
  // Adds one fight record to s (the caller saves). honors: where honor comes from when the record itself doesn't carry it.
  function learnFight(s, d, attackerHonor, defenderHonor, meId) {
    var c = d.characters, a = d.rewards.attacker || {}, gain = +a.honor || 0;
    s.duelSeenIds = (s.duelSeenIds || []).concat([d.id]).slice(-1000);
    if (c.defender.id === meId) {
      var dd = s.duelDefended = s.duelDefended || { won: 0, lost: 0, honor: 0 };
      if (d.won) { dd.lost++; } else { dd.won++; }
      dd.honor += +(d.rewards.defender || {}).honor || 0;
    }
    // Which fields a fight record has, to tell what honor can be worked out from.
    var keys = s.duelKeys = s.duelKeys || {}, note = function (k, o) { keys[k] = Object.keys(o || {}).sort().join(","); };
    note("duel", d); note("attackerReward", a); note("defenderReward", d.rewards.defender); note("attacker", c.attacker); note("defender", c.defender);
    if (!attackerHonor || !defenderHonor || d.won && gain <= 0) { return; }
    s.duelLog = (s.duelLog || []).concat([{ id: d.id, gain: gain, ratio: defenderHonor / attackerHonor, won: !!d.won, at: Date.now(), when: d.createdAt ? +new Date(d.createdAt) : 0,
      aid: c.attacker.id, did: c.defender.id, axp: +c.attacker.xp || 0, dxp: +c.defender.xp || 0, aspec: c.attacker.spec, dspec: c.defender.spec, dgain: +(d.rewards.defender || {}).honor || 0, aHonor: attackerHonor, dHonor: defenderHonor }]).slice(-HONOR_KEEP);
  }
  // Each player can be attacked 3 times a day, 4 with an active Spy. The game's files have no count, the server just refuses, and no list of
  // your own attacks exists, so they're counted here as each fight appears: s.duelAttacks = [{id, did, when}], kept 3 days.
  // Assumes the day turns over at the game's 00:00 UTC reset. Attacks made before this version, or from another browser, aren't known.
  var DUEL_CAP = 3, DUEL_KEEP = 3 * 864e5;
  function countOwnAttack(d) {
    var s = load(), list = s.duelAttacks || [], now = Date.now();
    if (list.some(function (a) { return a.id === d.id; })) { return; }
    s.duelAttacks = list.filter(function (a) { return now - a.when <= DUEL_KEEP; }).concat([{ id: d.id, did: d.characters.defender.id, when: d.createdAt ? +new Date(d.createdAt) : now }]);
    save(s);
  }
  function duelCap(me) {
    var spy = me && (me.gang || []).some(function (g) { return g && g.id === "spy" && new Date(g.endsAt).getTime() > Date.now(); });
    return DUEL_CAP + (spy ? 1 : 0);
  }
  function attacksToday(s, id) {
    var mid = dayStart(Date.now());
    return (s.duelAttacks || []).filter(function (a) { return String(a.did) === String(id) && a.when >= mid; }).length;
  }
  function learnDuels() {
    var me = client && duelMe();
    if (!me) { return; }
    client.getQueryCache().findAll({ queryKey: ["getDuelFn"] }).forEach(function (q) {
      var d = q.state && q.state.data, c = d && d.characters;
      if (!d || duelSeen[d.id] || !c || !c.attacker || !c.defender || !d.rewards || !d.rewards.attacker) { return; }
      duelSeen[d.id] = true;
      if (c.attacker.id === me.id) { countOwnAttack(d); }
      if (c.attacker.id !== me.id || learnState && learnState.running) { return; } // attacks on you come in through the mail scan, with their honor looked up
      var s = load(), scan = s.duelScan, row = scan && scan.rows.filter(function (r) { return r.id === c.defender.id; })[0];
      if (duelSeenInLog(s, d.id)) { return; }
      learnFight(s, d, +c.attacker.honor || +me.honor || scan && scan.myHonor || 0, +c.defender.honor || row && row.honor || 0, me.id);
      save(s);
    });
  }
  function honorModel(s) {
    var pts = [];
    (s.duelLog || []).forEach(function (l) {
      if (!l.when || !l.aHonor || !l.dHonor || l.at - l.when > DAY) { return; }
      var w = l.won ? l.gain : l.dgain, loser = l.won ? l.dHonor : l.aHonor, winner = l.won ? l.aHonor : l.dHonor;
      if (w > 0) { pts.push({ x: Math.log(loser / winner), y: Math.log(w / loser) }); }
    });
    var base = { k: HONOR_K, p: HONOR_P, n: 0 };
    if (pts.length < HONOR_REFIT) { return base; }
    var mx = pts.reduce(function (a, q) { return a + q.x; }, 0) / pts.length, my = pts.reduce(function (a, q) { return a + q.y; }, 0) / pts.length;
    var xx = pts.reduce(function (a, q) { return a + (q.x - mx) * (q.x - mx); }, 0), xy = pts.reduce(function (a, q) { return a + (q.x - mx) * (q.y - my); }, 0), xs = pts.map(function (q) { return q.x; });
    if (Math.max.apply(null, xs) - Math.min.apply(null, xs) < 0.3 || !xx) { return base; }
    var slope = Math.max(0.5, Math.min(2, xy / xx));
    return { k: Math.exp(my - slope * mx), p: slope, n: pts.length };
  }
  // What the winner gets when `winner` beats `loser`.
  function honorWin(model, winner, loser) { return model.k * loser * Math.pow(loser / winner, model.p); }
  function honorEstimate(model, row, myHonor) { return row.honor && myHonor ? Math.max(1, Math.round(honorWin(model, myHonor, row.honor))) : 0; }
  // What a lost attack costs against this player: the same rule the other way round, and the loser loses 80%.
  function honorLoss(model, row, myHonor) { return row.honor && myHonor ? Math.max(1, Math.round(honorWin(model, row.honor, myHonor) * HONOR_LOSER)) : 0; }
  function honorShort(v) { return v >= 1000 ? (v / 1000).toFixed(v >= 10000 ? 0 : 1) + "k" : String(v); }
  function honorWins(s) { return (s.duelLog || []).filter(function (l) { return l.won !== false; }); }
  function honorLosses(s) { return (s.duelLog || []).filter(function (l) { return l.won === false && l.gain < 0; }); }
  function median(list) { var a = list.slice().sort(function (x, y) { return x - y; }); return a[Math.floor(a.length / 2)]; }

  // The mail's duel tab (attacks on you) isn't exported by the game, so its request is rebuilt like the player ranking's.
  var mailFn = null;
  function mailboxFn() {
    if (mailFn) { return Promise.resolve(mailFn); }
    var re = /([\w$]+)=[\w$]+\(\{method:`POST`\}\)\.handler\([\w$]+\(`[0-9a-f]{64}`\)\),[\w$]+=\([\w$]+,[\w$]+\)=>[\w$]+\(\{queryKey:[\w$]+\.mailbox/;
    return findGameFile(re, ["mail", "notification"], true).then(function (hit) {
      if (!hit) { throw new Error("not found"); }
      return boundFn(hit.src, re.exec(hit.src)[1]);
    }).then(function (fn) { mailFn = fn; return fn; }, lookupFailed("the mail request wasn't found (the game may have changed)"));
  }
  // Goes through the newest pages of the duel mail and learns from each fight it hasn't seen. Only reads, like clicking "view" on each.
  function runDuelLearn() {
    if (learnState && learnState.running) { return; }
    if (!client) { findClient(); }
    var me = duelMe();
    if (!me) { learnState = { error: "Your fighter hasn't loaded yet. Open a game page and try again." }; redraw(); return; }
    var s0 = load();
    if (s0.duelLogV !== DUEL_LOG_V) { s0.duelLogV = DUEL_LOG_V; delete s0.duelLog; delete s0.duelSeenIds; delete s0.duelDefended; save(s0); }
    learnState = { running: true, step: "Reading the duel mail…" }; redraw();
    var added = 0, honorOf = {};
    function lookup(name) { // the fight record may not carry honor: then it's the player's honor now, from the ranking
      if (!name) { return Promise.resolve(0); }
      if (name in honorOf) { return Promise.resolve(honorOf[name]); }
      return playerRanking().then(function (fn) { return wait(SCAN_GAP).then(function () { return fn({ data: { search: name } }); }); }).then(function (d) {
        var hit = (d && d.players || []).filter(function (x) { return x.name === name; })[0];
        honorOf[name] = hit ? +hit.honor || 0 : 0;
        return honorOf[name];
      }, function () { honorOf[name] = 0; return 0; });
    }
    Promise.all([duelTools(), mailboxFn()]).then(function (got) {
      var kit = got[0], mail = got[1];
      if (!kit.duel) { throw new Error("the game's fight records weren't recognised (the game may have changed)"); }
      var ids = [];
      function page(n) {
        if (n >= MAIL_PAGES) { return Promise.resolve(); }
        return (n ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return mail({ data: { tab: "duels", page: n } }); }).then(function (d) {
          var mails = d && d.mails || [], s = load();
          mails.forEach(function (m) { if (m.duelId != null && !duelSeenInLog(s, m.duelId)) { ids.push(m.duelId); } });
          if (mails.length) { return page(n + 1); }
        });
      }
      return page(0).then(function () {
        function next(i) {
          if (i >= ids.length) { return Promise.resolve(); }
          learnState = { running: true, step: "Reading fight " + (i + 1) + " of " + ids.length, done: i, total: ids.length }; redraw();
          return wait(SCAN_GAP).then(function () { return client.fetchQuery(kit.duel({ data: { id: ids[i] } })); }).then(function (d) {
            var c = d && d.characters;
            if (!c || !c.attacker || !c.defender || !d.rewards) { return; }
            return Promise.all([+c.attacker.honor ? +c.attacker.honor : lookup(c.attacker.name), +c.defender.honor ? +c.defender.honor : c.defender.id === me.id && +me.honor ? +me.honor : lookup(c.defender.name)]).then(function (h) {
              var s = load();
              if (duelSeenInLog(s, d.id)) { return; }
              learnFight(s, d, h[0], h[1], me.id);
              save(s);
              added++;
            });
          }, function () {}).then(function () { return next(i + 1); });
        }
        return next(0);
      });
    }).then(function () { learnState = { note: added ? "Learned from " + added + " new fight" + (added === 1 ? "" : "s") + "." : "No new fights in the mail." }; })
      .catch(function (e) { learnState = { error: String(e && e.message || e) }; }).then(redraw);
  }
  // Where to put stat points: plays your fights against players of your class from the last scan, with each stat raised by the same
  // amount in turn. The fights share their dice, so the differences come from the stat and not from luck. Base stats only: gear is in the
  // fights, but not in the "You / Others" comparison. s.duelAdvice = {at, spec, peers, points, base, rows: [{key, mine, others, gain}]}.
  var ADVICE_STATS = [["attack", "Attack power"], ["endurance", "Endurance"], ["luck", "Luck"], ["toughness", "Toughness"]], ADVICE_PEERS = 20, ADVICE_MIN = 5, ADVICE_SIMS = 300, ADVICE_SAME = 0.5;
  var duelFoes = {}, adviceState = null;
  function runDuelAdvice() {
    if (adviceState && adviceState.running) { return; }
    if (!client) { findClient(); }
    var me = duelMe(), scan = load().duelScan;
    if (!me) { adviceState = { error: "Your fighter hasn't loaded yet" }; redraw(); return; }
    var peers = (scan ? scan.rows : []).filter(function (r) { return r.spec === me.spec; }).sort(function (a, b) { return Math.abs(a.rank - scan.myRank) - Math.abs(b.rank - scan.myRank); }).slice(0, ADVICE_PEERS);
    if (peers.length < ADVICE_MIN) { adviceState = { error: "Only " + peers.length + " players of your class in the last scan. Scan a wider range first" }; redraw(); return; }
    adviceState = { running: true, step: "Loading players of your class…" }; redraw();
    duelTools().then(function (kit) {
      var foes = [];
      function load1(i) {
        if (i >= peers.length) { return Promise.resolve(); }
        var known = duelFoes[peers[i].id];
        if (known) { foes.push(known); return load1(i + 1); }
        adviceState = { running: true, step: "Loading " + (i + 1) + " of " + peers.length + ": " + peers[i].name, done: i, total: peers.length }; redraw();
        return wait(SCAN_GAP).then(function () { return client.fetchQuery(kit.opponent({ data: { id: peers[i].id } })); }).then(function (f) { if (f) { duelFoes[peers[i].id] = f; foes.push(f); } }, function () {}).then(function () { return load1(i + 1); });
      }
      return load1(0).then(function () {
        if (foes.length < ADVICE_MIN) { throw new Error("too few of those players could be loaded"); }
        var avg = function (list, f) { return list.reduce(function (a, x) { return a + f(x); }, 0) / list.length; };
        var points = Math.max(10, Math.round(avg(ADVICE_STATS, function (k) { return +me[k[0]] || 0; }) * 0.05 / 5) * 5);
        var seeds = foes.map(function () { return Math.floor(Math.random() * 2147483647); });
        // Runs one fighter against everyone, a player at a time, so the page keeps breathing.
        function versus(who, label) {
          var total = 0;
          function step(i) {
            if (i >= foes.length) { return Promise.resolve(total / foes.length * 100); }
            adviceState = { running: true, step: "Simulating " + label + "…", done: i, total: foes.length }; redraw();
            total += duelWinRate(kit, who, foes[i], seeds[i], ADVICE_SIMS);
            return wait(0).then(function () { return step(i + 1); });
          }
          return step(0);
        }
        return versus(me, "your current stats").then(function (base) {
          var rows = [];
          function each(n) {
            if (n >= ADVICE_STATS.length) { return Promise.resolve(); }
            var k = ADVICE_STATS[n][0], plus = Object.assign({}, me); plus[k] = (+me[k] || 0) + points;
            return versus(plus, "+" + points + " " + ADVICE_STATS[n][1]).then(function (win) {
              rows.push({ key: k, mine: +me[k] || 0, others: Math.round(avg(foes, function (f) { return +f[k] || 0; })), gain: win - base });
              return each(n + 1);
            });
          }
          return each(0).then(function () {
            rows.sort(function (a, b) { return b.gain - a.gain; });
            var st = load();
            st.duelAdvice = { at: Date.now(), spec: me.spec, peers: foes.length, points: points, base: base, rows: rows };
            save(st);
            adviceState = null;
          });
        });
      });
    }).catch(function (e) { adviceState = { error: String(e && e.message || e) }; }).then(redraw);
  }
  function adviceHtml(s) {
    var a = s.duelAdvice, running = adviceState && adviceState.running, now = Date.now(), name = {};
    ADVICE_STATS.forEach(function (k) { name[k[0]] = k[1]; });
    var h = "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Where to put stat points</span><button type='button' data-dueladvice" + (running ? " disabled" : "") + " title='Simulates your fights against players of your class from the last scan. Starts no fights and spends nothing.'>" + (running ? "Working…" : a ? "Check again" : "Check my stats") + "</button></div>";
    if (running) { h += "<div class='st wait'>" + esc(adviceState.step) + "</div>" + (adviceState.total ? "<div class='bar' style='margin:6px 0'><i style='width:" + Math.round(adviceState.done / adviceState.total * 100) + "%'></i></div>" : ""); }
    if (adviceState && adviceState.error) { h += "<div class='st bad'>Couldn't check: " + esc(adviceState.error) + ".</div>"; }
    if (!a) { return running || adviceState ? h : h + "<div class='mqnote'>Compares your stats with players of your class from the last scan, and tries each stat a bit higher to see which wins you the most fights.</div>"; }
    var best = a.rows[0], close = a.rows.length > 1 && best.gain - a.rows[1].gain < ADVICE_SAME, age = Math.max(0, Math.round((now - a.at) / 60000));
    h += "<div class='dqfacts'>" + (best.gain < ADVICE_SAME ? "No stat stands out: <b>+" + a.points + "</b> anywhere barely changes your wins against these players."
      : "Best next: <b>" + name[best.key] + "</b>" + (close ? " or <b>" + name[a.rows[1].key] + "</b>" : "") + ". <b>+" + a.points + "</b> adds about <b>" + best.gain.toFixed(1) + "</b> points to your win chance.") + "</div>";
    h += "<table class='dq'><thead><tr><th style='text-align:left'>Stat</th><th>You</th><th title='Average base stat of those players, without gear'>Others</th><th title='Change in your average win chance with +" + a.points + " in this stat'>+" + a.points + "</th></tr></thead><tbody>";
    a.rows.forEach(function (r) {
      var behind = r.mine < r.others;
      h += "<tr><td style='text-align:left;color:var(--fg);white-space:nowrap'>" + name[r.key] + "</td><td" + (behind ? " style='color:#e8c46a'" : "") + ">" + r.mine.toLocaleString("en-US") + "</td><td>" + r.others.toLocaleString("en-US") + "</td><td class='w " + (r.gain >= ADVICE_SAME ? "hi" : "") + "'>" + (r.gain >= 0 ? "+" : "") + r.gain.toFixed(1) + "</td></tr>";
    });
    return h + "</tbody></table><div class='mqnote'>Against " + a.peers + " " + esc(SPECS[a.spec] || "") + " players near your rank, " + ADVICE_SIMS + " fights each, your average win chance is " + a.base.toFixed(0) + "%. Checked " + (age < 1 ? "just now" : age < 60 ? age + "m ago" : leftText(now - a.at) + " ago") + ". This compares equal points: it doesn't know what each upgrade costs. Other players of your class only, so it won't show how you do against the other classes.</div>";
  }
  function learnHtml(s) {
    var running = learnState && learnState.running, wins = honorWins(s), lost = honorLosses(s), dd = s.duelDefended, h = "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Learned so far</span><button type='button' data-duellearn" + (running ? " disabled" : "") + " title='Reads the newest pages of your duel mail, one fight at a time. Starts no fights.'>" + (running ? "Reading…" : "Learn from mail") + "</button></div><div class='dqfacts'>";
    if (wins.length || lost.length) {
      var most = wins.reduce(function (a, l) { return Math.max(a, l.gain); }, 0);
      h += "<b>" + wins.length + "</b> won and <b>" + lost.length + "</b> lost attacks" + (most ? " · Biggest win seen: <b>+" + most.toLocaleString("en-US") + "</b>" : "");
    } else { h += "No fights read yet."; }
    var mdl = honorModel(s);
    h += "<br>Rule found: a win pays about <b>" + (mdl.k * 100).toFixed(1) + "%</b> of their honor × (their honor ÷ yours)" + (mdl.p.toFixed(1) === "1.0" ? "" : "<sup>" + mdl.p.toFixed(1) + "</sup>") + ". The loser loses 80% of that." + (mdl.n ? " Fitted on " + mdl.n + " fresh fights." : "");
    if (dd && dd.won + dd.lost) { h += "<br>Attacks on you: <b>" + dd.won + "</b> won, <b>" + dd.lost + "</b> lost, honor <b>" + (dd.honor > 0 ? "+" : "") + dd.honor.toLocaleString("en-US") + "</b>"; }
    h += "</div>";
    if (running) { h += "<div class='st wait'>" + esc(learnState.step) + "</div>" + (learnState.total ? "<div class='bar' style='margin:6px 0'><i style='width:" + Math.round(learnState.done / learnState.total * 100) + "%'></i></div>" : ""); }
    if (learnState && learnState.note) { h += "<div class='st ok'>" + esc(learnState.note) + "</div>"; }
    if (learnState && learnState.error) { h += "<div class='st bad'>Couldn't read the mail: " + esc(learnState.error) + ".</div>"; }
    return h;
  }

  // ===== Personal: gang war =====
  // The game's gang war data has each district's next opponent in full, so that one is rated with the same simulated fights.
  // Only opponents you can reach count: unlocked districts in your current city. Bonus opponents aren't rated. s.gangScan = {at, city, rows}.
  var gangState = null, CITY_NAMES = { NEW_YORK: "New York", MIAMI: "Miami", HONG_KONG: "Hong Kong" };
  function gangTools() { return duelTools(); }
  function runGangScan() {
    if (gangState && gangState.running) { return; }
    if (!client) { findClient(); }
    var me = duelMe(), q = client && client.getQueryCache().find({ queryKey: ["city", "gangwar"] });
    if (!me) { gangState = { error: "Your fighter hasn't loaded yet. Open a game page and try again." }; redraw(); return; }
    if (!q) { gangState = { needMap: true }; redraw(); return; }
    gangState = { running: true }; redraw();
    var fresh = typeof q.fetch === "function" && q.options && q.options.queryFn ? q.fetch().catch(function () { return q.state.data; }) : Promise.resolve(q.state.data);
    gangTools().then(function (kit) {
      return fresh.then(function (d) {
        var city = d && d.city || me.city, progress = d && d.progress;
        if (!progress) { throw new Error("the game's gang war progress wasn't found (the game may have changed)"); }
        var rows = [];
        if (!Array.isArray(d.districts)) { throw new Error("the game's gang war districts weren't found (the game may have changed)"); }
        d.districts.forEach(function (dist) {
          var at = progress[dist.id], fam = dist.family;
          if (!fam || !Array.isArray(fam.opponents) || at === undefined || at >= fam.opponents.length) { return; }
          // The next opponent comes in full; the ones after it only count if the game sends them in full too.
          var wins = [];
          for (var i = at; i < fam.opponents.length; i++) {
            var f = i === at && fam.next && Array.isArray(fam.next.combat) ? fam.next : fam.opponents[i] && Array.isArray(fam.opponents[i].combat) ? fam.opponents[i] : null;
            if (!f) { break; }
            wins.push(duelWinChance(kit, me, fighterData(f, "syn-gang-" + dist.id + "-" + i)));
          }
          if (!wins.length) { return; }
          var o = fam.opponents[at];
          rows.push({ district: dist.id, family: fam.name || dist.name || "", level: +o.level || 0, spec: o.spec || "", name: o.name || "", done: at, total: fam.opponents.length, win: wins[0], later: wins.slice(1) });
        });
        rows.sort(function (a, b) { return b.win - a.win; });
        var s = load();
        s.gangScan = { at: Date.now(), city: city, rows: rows };
        save(s);
        gangState = null;
      });
    }).catch(function (e) { gangState = { error: String(e && e.message || e) }; }).then(redraw);
  }
  function gangHtml(s) {
    var scan = s.gangScan, running = gangState && gangState.running, q = client && client.getQueryCache().find({ queryKey: ["city", "gangwar"] }), d = q && q.state.data, cd = d && d.nextFightAt && new Date(d.nextFightAt).getTime(), now = Date.now();
    var h = "<div class='dqhead'><span class='grow'>Who to attack first in this city</span><button type='button' class='go' data-gangscan" + (running ? " disabled" : "") + ">" + (running ? "Rating…" : scan ? "Rate again" : "Rate opponents") + "</button></div>";
    if (cd) { h += "<div class='dqfacts'>" + (cd > now ? "Free attack in <b>" + leftText(cd - now) + "</b>" : "Free attack <b>ready</b>") + "</div>"; }
    if (gangState && gangState.needMap) { h += "<div class='mqnote' style='font-size:13px'><a class='golink' href='" + GANGWAR + "'>Open the gang war map</a> once, then press the button again.</div>"; }
    if (gangState && gangState.error) { h += "<div class='st bad'>Couldn't rate: " + esc(gangState.error) + ".</div>"; }
    if (!scan) { return gangState ? h : h + "<div class='mqnote'>Rates the next opponent in each district you've unlocked, using simulated fights. It starts no fights.</div>"; }
    if (!scan.rows.length) { h += "<div class='nomatch'>No opponents left in the districts you've unlocked in " + esc(CITY_NAMES[scan.city] || scan.city) + ".</div>"; }
    else {
      h += "<table class='dq'><thead><tr><th>Lv</th><th>Next opponent</th><th>Done</th><th>Win</th></tr></thead><tbody>";
      scan.rows.forEach(function (r) {
        var cls = r.win >= 70 ? "hi" : r.win >= 50 ? "md" : "lo", tip = "District " + (r.district + 1) + (r.later.length ? ". Win chance for the ones after: " + r.later.map(function (w) { return w + "%"; }).join(", ") : "");
        h += "<tr title='" + esc(tip) + "'><td>" + r.level + "</td><td class='nm2'>" + specIcon(r.spec) + esc(r.family ? "Family " + r.family : r.name) + "</td><td>" + r.done + "/" + r.total + "</td><td class='w " + cls + "'>" + r.win + "%</td></tr>";
      });
      h += "</tbody></table>";
    }
    var age = Math.max(0, Math.round((now - scan.at) / 60000));
    return h + "<div class='mqnote'>" + esc(CITY_NAMES[scan.city] || scan.city || "") + ", rated " + (age < 1 ? "just now" : age < 60 ? age + "m ago" : leftText(now - scan.at) + " ago") + "." + (scan.rows.some(function (r) { return r.later.length; }) ? " Hover a row for the opponents after that one." : "") + " Win % is " + DUEL_SIMS + " simulated fights, using your consumables. Bonus opponents aren't rated." + fightCheckNote(s) + " <a class='golink' href='" + GANGWAR + "'>Open the map</a></div>";
  }

  // ===== Personal: timers =====
  // Your gang, mission booster and food come from your player data. Shop, wanted and gang war timers only exist for the city you're in,
  // so each is remembered per city when the game has loaded it: s.cityTimers = {city: {weapon, food, wanted, gang, survival}}.
  var GANG_NAMES = { spy: "Spy", pickpocket: "Pickpocket", accountant: "Accountant", coach: "Fitness coach", fence: "Fence" };
  var BOOSTER_NAMES = { 1: "Bike", 2: "Taxi", 3: "Limousine", 4: "Jet" };
  var CITY_TIMERS = [["weapon", "Black market"], ["food", "Corner shop"], ["wanted", "Wanted"], ["gang", "Gang war"], ["survival", "Survival"]];
  function timeOf(v) { var t = v ? new Date(v).getTime() : 0; return t > 0 ? t : 0; }
  function rememberTimers() {
    var me = client && duelMe();
    if (!me || !me.city) { return; }
    var cache = client.getQueryCache(), data = function (k) { var q = cache.find({ queryKey: ["city", k] }); return q && q.state.data; };
    var shops = data("shops"), wanted = data("wanted"), gang = data("gangwar"), survival = data("survival");
    var now = { weapon: timeOf(shops && shops.weapon && shops.weapon.nextRefreshAt), food: timeOf(shops && shops.food && shops.food.nextRefreshAt), wanted: timeOf(wanted && wanted.nextAttackAt), gang: timeOf(gang && gang.nextFightAt), survival: timeOf(survival && survival.nextAt) };
    var s = null, all, cur;
    Object.keys(now).forEach(function (k) {
      if (!now[k]) { return; }
      if (!s) { s = load(); all = s.cityTimers = s.cityTimers || {}; cur = all[me.city] = all[me.city] || {}; }
      cur[k] = now[k];
    });
    if (s && JSON.stringify(cur) !== JSON.stringify(rememberedTimers[me.city] || {})) { rememberedTimers[me.city] = JSON.parse(JSON.stringify(cur)); save(s); }
  }
  var rememberedTimers = {};
  // ===== Today: your own XP, cash and gold gained today =====
  // Each time the game's player data (getMe) changes, its xp (the total, which only grows), cash and gold are compared with the last
  // values seen, and the difference is booked to what you just did. That comes from the game itself: a finished mission (questsCompleted
  // goes up), collected protection money (protectMoneyStartedAt changes), a fight started (its attackSurvivalFn, attackWantedFn and
  // startDuelFn requests), a game area's data changing (gang war, butcher, family...), and otherwise the page you're on.
  // Up is earned; cash or gold going down is spent. Fight rewards are paid when the fight is claimed, after its replay, so a hint
  // counts for 3 minutes and the latest one wins.
  // The last values are kept in localStorage (syn-today), shared by every open game tab, and only newer data than that is used,
  // so two tabs never count anything twice. A change from while the game was closed is booked as "While closed", unless it spans
  // the 00:00 UTC reset: then it can't be split between the days and is left out.
  // syn-today = {id, last: {xp, cash, gold, q, pm, at}, days: {"YYYY-MM-DD": {from, src: {source: {xp, cash, gold}}, spent: {cash, gold}}}}.
  var TODAY_KEY = "syn-today", TODAY_HINT = 3 * 60000, TODAY_WAIT = 1500, TODAY_DAYS = 8;
  var todayHooked = null, todaySession = false, todayHint = { src: "", at: 0 }, todayRefs = {};
  var TODAY_NAMES = { missions: "🎯 Missions", protection: "💰 Protection money", survival: "🛡️ Survival", wanted: "🚨 Wanted", police: "👮 Police",
    duels: "⚔️ Duels", gangwar: "🗺️ Gang war", butcher: "🔪 Butcher", eddy: "🧊 Eddy Frost", law: "💼 Breaking the law", family: "👨‍👩‍👦 Family",
    shops: "🛒 Shops", gang: "🧑‍🤝‍🧑 Gang", character: "💪 Character", achievements: "🏆 Achievements", away: "💤 While closed", other: "❔ Other" };
  var TODAY_PATHS = { "/game/godfather": "missions", "/game/police": "police", "/game/duel": "duels", "/game/gangwar": "gangwar", "/game/shops": "shops",
    "/game/gang": "gang", "/game/family": "family", "/game/character": "character" };
  function todayRaw() { try { var k = acctKey(TODAY_KEY); return k && localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function todayLoad() { var t; try { t = JSON.parse(todayRaw() || "{}"); } catch (e) { t = null; } t = t && typeof t === "object" ? t : {}; t.days = t.days || {}; return t; }
  function todaySave(t) {
    var keep = Object.keys(t.days).sort().slice(-TODAY_DAYS), days = {};
    keep.forEach(function (k) { days[k] = t.days[k]; });
    t.days = days;
    try { var tk = acctKey(TODAY_KEY); if (tk) { localStorage.setItem(tk, JSON.stringify(t)); } } catch (e) {}
  }
  function todayDay(t, k, from) {
    if (!t.days[k]) { t.days[k] = { from: from, src: {}, spent: { cash: 0, gold: 0 } }; }
    return t.days[k];
  }
  function todayMeOf(d) { return d && (typeof d.xp === "number" ? d : d.user && typeof d.user.xp === "number" ? d.user : null); }
  // A request that tells what you're doing: a game area's data that changed (same data again doesn't count) or a fight that started.
  function todayQuerySrc(k) {
    var a = k[0], b = k[1];
    if (a === "getActiveQuest") { return "missions"; }
    if (a === "city") { return b === "gangwar" || b === "cityQuestFight" ? "gangwar" : b === "survivalReplay" ? "survival" : b === "wantedReplay" ? "wanted" : ""; }
    return a === "butcher" ? "butcher" : a === "eddyFrost" ? "eddy" : a === "breakingTheLaw" ? "law" : a === "familyWar" || a === "familyAccount" ? "family" : "";
  }
  function todayMutationSrc(k) {
    var a = String(k[0] || "");
    return /survival/i.test(a) ? "survival" : /wanted/i.test(a) ? "wanted" : /duel/i.test(a) ? "duels" : /breakingthelaw/i.test(a) ? "law" : /eddy/i.test(a) ? "eddy" : /butcher/i.test(a) ? "butcher" : "";
  }
  function hookToday() {
    if (!client) { findClient(); }
    if (!client || todayHooked === client || typeof client.getMutationCache !== "function") { return; }
    todayHooked = client;
    client.getQueryCache().subscribe(function (ev) {
      try {
        if (!ev || ev.type !== "updated" || !ev.action || ev.action.type !== "success" || !ev.query) { return; }
        var q = ev.query, k = q.queryKey || [];
        if (k[0] === "getMe") { todaySeen(q); return; }
        if (k[0] === "questlog" && k[1] === "achievements") { todayAch(q.state.data); return; }
        var src = todayQuerySrc(k);
        if (!src || todayRefs[q.queryHash] === q.state.data) { return; }
        todayRefs[q.queryHash] = q.state.data;
        todayHint = { src: src, at: Date.now() };
      } catch (e) {}
    });
    client.getMutationCache().subscribe(function (ev) {
      try {
        var m = ev && ev.mutation, k = m && m.options && m.options.mutationKey, src = k ? todayMutationSrc(k) : "";
        if (src && ev.type === "updated" && ev.action && (ev.action.type === "pending" || ev.action.type === "success")) { todayHint = { src: src, at: Date.now() }; }
      } catch (e) {}
    });
    var q = client.getQueryCache().find({ queryKey: ["getMe"] });
    if (q) { todaySeen(q); }
  }
  function todaySeen(q) {
    var me = todayMeOf(q.state.data), at = q.state.dataUpdatedAt || Date.now();
    if (!me || me.id == null) { return; }
    var t = todayLoad(), prev = String(t.id) === String(me.id) ? t.last : null, first = !todaySession;
    if (prev && at <= prev.at) { return; } // older data than what's been counted already (another tab got there first)
    todaySession = true;
    var cur = { xp: +me.xp || 0, cash: +me.cash || 0, gold: +me.gold || 0, q: +me.questsCompleted || 0, pm: String(me.protectMoneyStartedAt || ""), at: at };
    var k = dayKey(at);
    t.id = me.id; t.last = cur;
    todayDay(t, k, at);
    var d = prev ? { xp: cur.xp - prev.xp, cash: cur.cash - prev.cash, gold: cur.gold - prev.gold } : null;
    todaySave(t);
    if (!d || !d.xp && !d.cash && !d.gold || dayKey(prev.at) !== k) { return; } // nothing new, or it spans the reset
    var src = first && at - prev.at > 2 * 60000 ? "away" : cur.q > (prev.q || 0) ? "missions" : cur.pm !== (prev.pm || "") && d.cash > 0 ? "protection" : "";
    // The game refreshes the area's data around the same time as the player data, so the hint gets a moment to arrive.
    setTimeout(function () { todayBook(k, d, src || todaySource()); }, src ? 0 : TODAY_WAIT);
  }
  function todaySource() {
    var path = location.pathname.replace(/\/+$/, ""), hint = Date.now() - todayHint.at < TODAY_HINT ? todayHint.src : "";
    if (path === "/game/police" && hint !== "wanted") { return "police"; }
    return hint || TODAY_PATHS[path] || "other";
  }
  // Achievements (honor ranks, duels won, missions, …) pay their gold on the server the moment you reach them, so it arrives with
  // whatever you just did. The game then shows them from its list of unseen ones ({unseen: [{kind, level, gold, allAttributes}]}),
  // and that gold goes to one Achievements row: taken from the gain just booked, or held for a few minutes for the next one.
  // t.ach = {"KIND-level": at} (each counted once), t.achPend = {gold, at}, t.lastBk = {k, src, gold, at}.
  var TODAY_ACH_WAIT = 5 * 60000;
  function todayAch(data) {
    var list = data && Array.isArray(data.unseen) ? data.unseen : [];
    if (!list.length) { return; }
    var t = todayLoad(), now = Date.now(), changed = false;
    t.ach = t.ach || {};
    list.forEach(function (a) {
      var key = a.kind + "-" + a.level, g = +a.gold || 0;
      if (!g || t.ach[key]) { return; }
      t.ach[key] = now; changed = true;
      var lb = t.lastBk, day = lb && t.days[lb.k], from = day && day.src[lb.src];
      if (lb && now - lb.at < TODAY_ACH_WAIT && from && lb.gold > 0) {
        var m = Math.min(g, lb.gold, from.gold || 0);
        from.gold -= m; lb.gold -= m; g -= m;
        var e = day.src.achievements = day.src.achievements || { xp: 0, cash: 0, gold: 0 };
        e.gold += m;
      }
      if (g > 0) { var p = t.achPend && now - t.achPend.at < TODAY_ACH_WAIT ? t.achPend.gold : 0; t.achPend = { gold: p + g, at: now }; }
    });
    Object.keys(t.ach).forEach(function (key) { if (now - t.ach[key] > TODAY_DAYS * 864e5) { delete t.ach[key]; } });
    if (changed) { todaySave(t); }
  }
  function todayBook(k, d, src) {
    var t = todayLoad(), day = todayDay(t, k, Date.now()), now = Date.now();
    var pend = t.achPend && now - t.achPend.at < TODAY_ACH_WAIT ? t.achPend.gold : 0;
    if (pend > 0 && d.gold > 0) {
      var m = Math.min(pend, d.gold), a = day.src.achievements = day.src.achievements || { xp: 0, cash: 0, gold: 0 };
      a.gold += m; d = { xp: d.xp, cash: d.cash, gold: d.gold - m };
      t.achPend = pend - m > 0 ? { gold: pend - m, at: t.achPend.at } : null;
    }
    t.lastBk = { k: k, src: src, gold: Math.max(0, d.gold || 0), at: now };
    var e = day.src[src] = day.src[src] || { xp: 0, cash: 0, gold: 0 };
    ["xp", "cash", "gold"].forEach(function (f) {
      var v = d[f] || 0;
      if (v > 0) { e[f] += v; } else if (v < 0 && f !== "xp") { day.spent[f] += -v; }
    });
    todaySave(t);
  }
  function todaySum(day) {
    var sum = { xp: 0, cash: 0, gold: 0 };
    Object.keys(day && day.src || {}).forEach(function (k) { ["xp", "cash", "gold"].forEach(function (f) { sum[f] += day.src[k][f] || 0; }); });
    return sum;
  }
  function todayNum(v) { return v ? Math.round(v).toLocaleString("en-US") : "<span style='color:var(--muted)'>–</span>"; }
  // Member edition, under Today: your own activity points (from the family list), your streak and your last 14 days.
  function myActivityHtml(s) {
    var h = "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Your activity points</span><span>day resets in " + untilReset() + "</span></div>";
    var mine = last && members(last.fam).filter(isMe)[0];
    if (!mine) { return h + "<div class='mqnote'>Open the game's Family tab once to load your activity.</div>"; }
    var mid = dayStart(Date.now()), left = Math.max(0, FULL - mine.today);
    return h + "<div class='dqfacts'>Today <b class='" + apClass(mine.today) + "'>" + mine.today + "</b> · Yesterday <b>" + mine.yesterday + "</b> · "
      + (left ? "<b>" + left + "</b> more for the full family bonus" : "✅ Full family bonus reached") + "</div>"
      + "<table class='mem'><tbody><tr class='trend'><td>" + trendHtml(s, mine, mid, null) + "</td></tr></tbody></table>"
      + "<div class='mqnote'>The bars fill in as you play: a day is saved when the game is open after the next reset. Yesterday always comes from the game.</div>";
  }
  function todayHtml() {
    var me = duelMe() || todayMeOf(client && client.getQueryData && client.getQueryData(["getMe"]));
    if (!me) { return "<div class='mqnote'>Your player data hasn't loaded yet.</div>"; }
    var t = todayLoad(), now = Date.now(), k = dayKey(now), mine = String(t.id) === String(me.id), day = mine ? t.days[k] : null;
    var start = Date.parse(k + "T00:00:00Z"), y = mine ? t.days[dayKey(now - DAY)] : null, h = "";
    h += "<div class='dqhead'><span class='t grow'>Gained today</span><span>" + (day && day.from > start + 5 * 60000 ? "counting since " + clock(day.from) : "since 00:00 UTC (" + clock(start) + ")") + "</span></div>";
    var keys = Object.keys(day && day.src || {}).filter(function (s2) { var e = day.src[s2]; return e.xp || e.cash || e.gold; });
    if (!keys.length) {
      h += "<div class='nomatch'>Nothing gained yet today. Finish a mission, a survival or a fight and it shows up here.</div>";
    } else {
      keys.sort(function (a, b) { return day.src[b].xp - day.src[a].xp || day.src[b].cash - day.src[a].cash; });
      var sum = todaySum(day);
      h += "<table class='dq'><thead><tr><th style='text-align:left'>From</th><th>XP</th><th>Cash</th><th>Gold</th></tr></thead><tbody>";
      keys.forEach(function (s2) {
        var e = day.src[s2];
        h += "<tr><td class='nm2' style='text-align:left'>" + esc(TODAY_NAMES[s2] || s2) + "</td><td>" + todayNum(e.xp) + "</td><td>" + todayNum(e.cash) + "</td><td>" + todayNum(e.gold) + "</td></tr>";
      });
      h += "<tr style='font-weight:700'><td style='text-align:left'>Total</td><td>" + todayNum(sum.xp) + "</td><td>" + todayNum(sum.cash) + "</td><td>" + todayNum(sum.gold) + "</td></tr></tbody></table>";
    }
    if (day && (day.spent.cash || day.spent.gold)) {
      h += "<div class='mqnote'>Spent today: " + [day.spent.cash ? day.spent.cash.toLocaleString("en-US") + " cash" : "", day.spent.gold ? day.spent.gold.toLocaleString("en-US") + " gold" : ""].filter(Boolean).join(" · ") + "</div>";
    }
    if (y) {
      var ys = todaySum(y);
      h += "<div class='mqnote'>Yesterday: " + ys.xp.toLocaleString("en-US") + " XP · " + ys.cash.toLocaleString("en-US") + " cash · " + ys.gold.toLocaleString("en-US") + " gold" + (y.from > Date.parse(dayKey(now - DAY) + "T00:00:00Z") + 5 * 60000 ? " (from " + clock(y.from) + ")" : "") + "</div>";
    }
    h += "<div class='mqnote'>Counted on this PC while the game is open. If the game was closed, what came in meanwhile shows as While closed. Starts again at 00:00 UTC.</div>";
    return h;
  }

  // Timers: an icon for each kind of thing running out (the kind's name is its tooltip).
  var TIMER_ICONS = { Gang: "🕴️", "Mission booster": "🚗", Food: "🍔" };
  function timersHtml(s) {
    var me = duelMe(), now = Date.now(), h = "";
    if (!me) { return "<div class='mqnote'>Your player data hasn't loaded yet.</div>"; }
    var rows = [];
    (me.gang || []).forEach(function (g) { if (g) { rows.push({ kind: "Gang", name: GANG_NAMES[g.id] || mqNice(g.id), at: timeOf(g.endsAt), href: "/game/gang" }); } });
    var b = me.missionBooster;
    if (b && b.id && timeOf(b.endsAt)) { rows.push({ kind: "Mission booster", name: BOOSTER_NAMES[b.id] || mqNice(String(b.id)), at: timeOf(b.endsAt), href: "/game/shops" }); }
    (me.food || []).forEach(function (f) {
      var it = f && f.item;
      if (it && it.usedAt && it.durationDays) {
        var end = timeOf(it.usedAt) + it.durationDays * DAY;
        if (end > now) { rows.push({ kind: "Food", name: mqItemInfo({ id: String(it.id), tier: it.tier || "" }).name, at: end, href: "/game/shops" }); }
      }
    });
    if ((me.food || []).length) { loadMqItems(); }
    rows.sort(function (x, y) { return x.at - y.at; });
    // The same thing running out at the same minute is one row with a count (four Pickpockets hired together: "Pickpocket ×4").
    rows = rows.filter(function (r, i) { var m = rows.slice(0, i).filter(function (x) { return x.kind === r.kind && x.name === r.name && Math.abs(x.at - r.at) < 60000; })[0]; if (m) { m.n = (m.n || 1) + 1; } return !m; });
    h += "<div class='dqhead'><span class='t grow'>Running out</span></div>";
    if (!rows.length) { h += "<div class='nomatch'>No gang members, booster or food running.</div>"; }
    else {
      h += "<table class='dq'><tbody>";
      rows.forEach(function (r) {
        var left = r.at - now, cls = left <= 0 ? "lo" : left <= DAY ? "md" : "";
        h += "<tr><td class='ki' title='" + esc(r.kind) + "'>" + (TIMER_ICONS[r.kind] || "•") + "</td><td class='nm2'><a class='who' href='" + r.href + "'>" + esc(r.name) + "</a>" + (r.n > 1 ? "<span class='cnt'>×" + r.n + "</span>" : r.kind === "Mission booster" ? "<span class='cnt'>mission booster</span>" : "") + "</td><td class='w " + cls + "' style='white-space:nowrap;font-weight:600'>" + (left > 0 ? leftText(left) : "ended") + "</td></tr>";
      });
      h += "</tbody></table>";
    }
    var cd = duelCooldown(), cell = function (t) { return !t ? "–" : t > now ? leftText(t - now) : "<span style='color:#93d36d'>ready</span>"; };
    // Each district has one bonus opponent, so the timer only matters while one is left to fight. The map's data says, for the current city.
    // Since the reset update the free-fight time is in the map's data too (it used to be on the player).
    var gq = client && client.getQueryCache().find({ queryKey: ["city", "gangwar"] }), gd = gq && gq.state.data, quests = gd && gd.cityQuests, bossText = "";
    var bossAt = timeOf(gd && gd.nextBossFightAt || me.nextBossFightAt);
    if (Array.isArray(quests)) {
      var bossIn = function (st) { return quests.filter(function (q) { return q.status === st; }).map(function (q) { return q.district + 1; }); }, wonBoss = bossIn("FIGHT_WON"), openBoss = bossIn("FIGHT_AVAILABLE");
      bossText = wonBoss.length ? "reward waiting, district " + wonBoss.join(", ") : openBoss.length ? "district " + openBoss.join(", ") + " · " + cell(bossAt || 1) : "none to fight";
    }
    h += "<div class='dqhead' style='margin-top:12px'><span class='t grow'>Free again in</span></div><table class='dq'><thead><tr><th></th>" + Object.keys(CITY_NAMES).map(function (c) { return "<th class='" + (c === me.city ? "here" : "") + "' style='text-align:right'" + (c === me.city ? " title='You are here'" : "") + ">" + CITY_NAMES[c] + "</th>"; }).join("") + "</tr></thead><tbody>";
    var all = s.cityTimers || {};
    CITY_TIMERS.forEach(function (t) {
      h += "<tr><td style='color:var(--fg);white-space:nowrap'>" + t[1] + "</td>" + Object.keys(CITY_NAMES).map(function (c) { return "<td class='" + (c === me.city ? "here" : "") + "' style='text-align:right;white-space:nowrap'>" + cell(all[c] && all[c][t[0]]) + "</td>"; }).join("") + "</tr>";
    });
    h += "</tbody></table><div class='dqfacts' style='margin-top:8px'>" + (cd ? "Duel: <b>" + cell(cd) + "</b>" : "") + (bossText ? (cd ? " · " : "") + "Bonus opponent: <b>" + bossText + "</b>" : "") + "</div>";
    return h + "<div class='mqnote'>The city table fills in as you visit each shop, wanted and gang war page in that city. – means not seen yet.</div>";
  }

  function duelCooldown() {
    if (!client) { return null; }
    var at = 0;
    client.getQueryCache().findAll().forEach(function (q) { var d = q.state && q.state.data; if (d && d.nextDuelAttackAt) { at = new Date(d.nextDuelAttackAt).getTime() || 0; } });
    return at;
  }
  function duelHtml(s) {
    var scan = s.duelScan, me = duelMe(), running = duelState && duelState.running, myRank = me && me.ranking && +me.ranking.position || scan && scan.myRank || 0, cd = duelCooldown(), now = Date.now();
    var h = "<div class='dqhead'><span class='grow'>Scan the players around you</span><span class='seg'>" + DUEL_RANGES.map(function (n) {
      return "<button type='button' data-duelrange='" + n + "'" + (n === duelRange ? " class='on'" : "") + " title='" + n + " places above you and " + Math.ceil(n / 2) + " below'>" + n + "</button>";
    }).join("") + "</span><button type='button' class='go' data-duelscan" + (running ? " disabled" : "") + ">" + (scan ? "Scan again" : "Scan") + "</button></div>";
    h += "<div class='dqfacts'>" + (myRank ? "Your rank <b>#" + myRank + "</b>" : "") + (me && me.xp != null && last ? "" : "")
      + (cd ? (myRank ? " · " : "") + (cd > now ? "Free attack in <b>" + leftText(cd - now) + "</b>" : "Free attack <b>ready</b>") : "") + "</div>";
    if (running) { h += "<div class='st wait'>" + esc(duelState.step) + "</div>" + (duelState.total ? "<div class='bar' style='margin:6px 0'><i style='width:" + Math.round(duelState.done / duelState.total * 100) + "%'></i></div>" : ""); }
    if (duelState && duelState.error) { h += "<div class='st bad'>Couldn't scan: " + esc(duelState.error) + ".</div>"; }
    if (!scan) { return h + (running ? "" : "<div class='mqnote'>Press Scan to rate the players around your rank. It loads them one by one, about a second each, and starts no fights.</div>") + damageHtml() + (MEMBER ? "" : learnHtml(s)); }
    var cap = duelCap(me), used = {};
    scan.rows.forEach(function (r) { used[r.id] = attacksToday(s, r.id); });
    var count = function (min) { return scan.rows.filter(function (r) { return r.win >= min && (!min || used[r.id] < cap); }).length; }, capped = scan.rows.filter(function (r) { return used[r.id] >= cap; }).length;
    h += "<div class='mfilters'>" + [[70, "Beatable 70%+"], [50, "50%+"], [0, "All"]].map(function (o) {
      return "<button type='button' data-duelfilter='" + o[0] + "'" + (duelFilter === o[0] ? " class='on'" : "") + ">" + o[1] + " " + count(o[0]) + "</button>";
    }).join("") + "</div>";
    // Players above you first, best rank on top; those below you after them, faded.
    var rows = scan.rows.filter(function (r) { return r.win >= duelFilter && (!duelFilter || used[r.id] < cap); }), est = {};
    var model = honorModel(s), myH = me && +me.honor || scan.myHonor;
    scan.rows.forEach(function (r) { est[r.id] = honorEstimate(model, r, myH); });
    // What a fight is worth on average: the win weighed by the win chance, less the loss weighed by the chance of losing.
    var worth = function (r) { return (est[r.id] || 0) * r.win / 100 - honorLoss(model, r, myH) * (100 - r.win) / 100; };
    if (duelSort === "honor") { rows = rows.slice().sort(function (a, b) { return (used[a.id] >= cap) - (used[b.id] >= cap) || worth(b) - worth(a); }); }
    var honorTip = "An estimate from the rule found in real fights: usually within 1.5×, sometimes 2.4×.";
    h += "<div class='dqhead' style='margin-top:0'><span class='grow'>Sort</span><span class='seg'>" + [["rank", "Best rank"], ["honor", "Best honor"]].map(function (o) {
      return "<button type='button' data-duelsort='" + o[0] + "'" + (duelSort === o[0] ? " class='on'" : "") + (o[0] === "honor" ? " title='Honor if you win, weighed by your win chance'" : "") + ">" + o[1] + "</button>";
    }).join("") + "</span></div>";
    if (!rows.length) { h += "<div class='nomatch'>Nobody in this range at " + duelFilter + "%+. Try a wider scan or a lower filter.</div>"; }
    else {
      h += "<table class='dq'><thead><tr><th>Rank</th><th>Player</th><th>Lv</th><th>Win</th><th title='" + esc(honorTip + " First number: if you win. Second: if you lose.") + "'>Honor</th><th></th></tr></thead><tbody>";
      rows.forEach(function (r) {
        var cls = r.win >= 70 ? "hi" : r.win >= 50 ? "md" : "lo";
        var full = used[r.id] >= cap;
        h += "<tr" + (r.rank > scan.myRank || full ? " class='below'" : "") + "><td>#" + r.rank + "</td><td class='nm2'>" + specIcon(r.spec)
          + "<a class='who' href='/game/player/" + esc(r.id) + "' title='" + esc((r.family ? r.family + ". " : "") + "Open profile") + "'>" + esc(r.name) + "</a>" + (r.ours ? " <span class='idle' title='In our family'>🎩</span>" : "") + "</td><td>" + r.level + "</td><td class='w " + cls + "'>" + r.win + "%</td><td style='white-space:nowrap' title='" + esc(honorTip + " Win about +" + (est[r.id] || 0).toLocaleString("en-US") + ", lose about −" + honorLoss(model, r, myH).toLocaleString("en-US") + ". Worth about " + Math.round(worth(r)).toLocaleString("en-US") + " a fight at this win chance.") + "'>" + (est[r.id] ? "+" + honorShort(est[r.id]) + " <span class='idle'>−" + honorShort(honorLoss(model, r, myH)) + "</span>" : "?") + "</td>"
          + "<td style='white-space:nowrap'>" + (full ? "<span class='idle' title='You attacked them " + used[r.id] + " times today, the daily limit. Resets at 00:00 UTC.'>" + used[r.id] + "/" + cap + " today</span>"
            : "<a class='fight' href='/game/duel/compare/" + esc(r.id) + "' title='Open the game&#39;s fight screen. Nothing starts until you press its button." + (used[r.id] ? " Attacked " + used[r.id] + " of " + cap + " times today." : "") + "'>" + (used[r.id] ? used[r.id] + "/" + cap + " " : "") + "Fight ›</a>") + "</td></tr>";
      });
      h += "</tbody></table>";
    }
    var age = Math.max(0, Math.round((now - scan.at) / 60000));
    if (capped && duelFilter) { h += "<div class='mqnote'>" + capped + " player" + (capped === 1 ? "" : "s") + " hidden: already attacked " + cap + " times today. See All.</div>"; }
    return h + damageHtml() + adviceHtml(s) + (MEMBER ? "" : learnHtml(s)) + "<div class='mqnote'>Scanned " + (age < 1 ? "just now" : age < 60 ? age + "m ago" : leftText(now - scan.at) + " ago") + (scan.partial ? ", some players couldn't be loaded" : "") + ". Win % is " + DUEL_SIMS + " simulated fights, using your consumables. A real fight can still go either way." + fightCheckNote(s) + "</div>";
  }

  // ----- Player card: on a player's profile (or the game's fight screen for them) a small card shows your win chance against them,
  // the honor, today's attacks on them and your past fights with them. Same opponent request and simulated fights as the Duels scan,
  // one request per player, kept 10 minutes. Information only: no fight button, it never starts anything.
  var PCARD_KEEP = 600000, pcardData = {}, pcardShut = "", pcardLastId = "", pcardEl = null, pcardShown = "";
  var PCARD_CSS = "#syn-pcard{--bg:#1d1015;--fg:#f4e7ea;--muted:#b2939b;--line:#2d1820;--accent:#ff4b5c;position:fixed;z-index:2147483645;width:340px;background:var(--bg);color:var(--fg);"
    + "font:13px/1.4 system-ui,sans-serif;border:2px solid var(--accent);border-radius:10px;padding:8px 10px 10px;box-shadow:0 10px 30px rgba(0,0,0,.5);text-align:left}"
    + "#syn-pcard.miami{--bg:linear-gradient(180deg,#0e2430,#0a1820);--fg:#e4f5f6;--muted:#86aeb6;--line:#15333f;--accent:#22d3c5}"
    + "#syn-pcard.hk{--bg:linear-gradient(180deg,#121637,#0b0e24);--fg:#e8eaff;--muted:#9097c6;--line:#1d2348;--accent:#4db2ff}"
    + "#syn-pcard *{box-sizing:border-box}#syn-pcard .ph{display:flex;align-items:center;gap:6px;cursor:move;user-select:none;font-weight:700;margin-bottom:4px}"
    + "#syn-pcard .ph span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#syn-pcard .ph button{all:unset;cursor:pointer;color:var(--muted);font-size:16px;padding:0 4px}"
    + "#syn-pcard .ph button:hover{color:var(--fg)}#syn-pcard .pg{display:grid;grid-template-columns:1fr 1fr;gap:5px}"
    + "#syn-pcard .pc{background:rgba(255,255,255,.05);border:1px solid var(--line);border-radius:7px;padding:4px 8px;font-size:12px;line-height:1.35;min-width:0}"
    + "#syn-pcard .pc>i{display:block;font-style:normal;font-size:10px;text-transform:uppercase;letter-spacing:.05em;color:var(--muted)}#syn-pcard .pc b.big{font-size:22px;line-height:1.1}"
    + "#syn-pcard .hi{color:#93d36d}#syn-pcard .md{color:#e8c46a}#syn-pcard .lo{color:#ff8a8a}#syn-pcard .mu{color:var(--muted);font-size:11.5px}"
    + "#syn-pcard.xmas{border-color:var(--rim);box-shadow:0 10px 30px rgba(0,0,0,.5),0 0 0 1px rgba(255,210,90,.3),0 0 22px rgba(255,60,70,.25);padding-top:20px;overflow:hidden;--xh:420px}"
    + "#syn-pcard .xsnow{position:absolute;inset:0;z-index:0;pointer-events:none}#syn-pcard .xsnow i{position:absolute;top:-8px;border-radius:50%;background:var(--flake);opacity:.4;animation:xfall linear infinite}"
    + "#syn-pcard>:not(.xsnow){position:relative;z-index:1}#syn-pcard.xmas .pc{border-color:rgba(255,210,90,.18)}"
    + "@keyframes xfall{to{transform:translate(18px,var(--xh,600px))}}@keyframes xtw{from{opacity:.55}to{opacity:1}}"
    + "@media (prefers-reduced-motion:reduce){#syn-pcard.xmas::before,#syn-pcard.xmas::after{animation:none}#syn-pcard .xsnow{display:none}}"
    + "#syn-pcard.wide{width:760px;max-width:calc(100vw - 16px)}#syn-pcard.wide.g7{width:880px}#syn-pcard.wide.g7 .pg{grid-template-columns:1.4fr repeat(6,minmax(0,1fr))}"
    + "#syn-pcard button.fg{font:600 10.5px system-ui,sans-serif;padding:1px 7px;margin:1px 0;border-radius:5px;border:1px solid var(--accent);background:transparent;color:var(--fg);cursor:pointer}#syn-pcard button.fg:hover{background:var(--accent);color:#fff}#syn-pcard button.fg:disabled{opacity:.45;cursor:default}#syn-pcard .gbar{display:block;height:4px;margin-top:4px;border-radius:2px;background:rgba(255,255,255,.1);overflow:hidden}#syn-pcard .gbar i{display:block;height:100%;background:var(--accent);transition:width .3s}#syn-pcard.wide .pg{grid-template-columns:1.4fr repeat(5,minmax(0,1fr))}#syn-pcard.wide .pc{padding:3px 8px}#syn-pcard.wide .pc .mu,#syn-pcard.wide .pc .nm{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#syn-pcard.wide b.big{font-size:19px}"
    + "#syn-pcard .pc .nm{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#syn-pcard button.fx{all:unset;position:absolute;right:6px;top:3px;cursor:pointer;color:var(--muted);font-size:15px;line-height:1;z-index:2}"
    + "#syn-pcard.xmas button.fx{top:20px}#syn-pcard button.fx:hover{color:var(--fg)}#syn-pcard.wide{padding-right:22px}#syn-pcard.wide [data-pdrag]{cursor:move}"
    + "#syn-pcard img.cico{width:14px;height:14px;vertical-align:-2px;margin-right:3px}#syn-pcard .cdot{display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:4px}";
  // In the Christmas season the card wears the panel's Christmas look: its colours and fairy lights are taken from the panel's own rules.
  function pcardCss() {
    var out = PCARD_CSS;
    ["#ID.xmas.ny{", "#ID.xmas.miami{", "#ID.xmas.hk{", "#ID.xmas::before,#ID.xmas::after{", "#ID.xmas::before{", "#ID.xmas::after{"].forEach(function (head) {
      var i = css.indexOf(head);
      if (i >= 0) { out += css.slice(i, css.indexOf("}", i) + 1).replace(/#ID/g, "#syn-pcard"); }
    });
    return out;
  }
  function pcardId(path) { var m = path.match(/^\/game\/(?:player|duel\/compare)\/(\d+)$/); return m ? m[1] : ""; }
  // Which card the page wants: "f<id>" on another family's page, the player id on a profile, else "".
  function pcardKey(path) { var f = fcardId(path); return f ? "f" + f : pcardId(path); }
  function pcardTick(path) {
    var key = pcardKey(path);
    if (key !== pcardLastId) { pcardLastId = key; pcardShut = ""; }
    if (key.charAt(0) === "f") { fcardTick(key.slice(1)); return; }
    var id = key;
    if (id && !client) { findClient(); }
    var me = id && client && duelMe();
    if (!id || pcardShut === id || !me || String(me.id) === id) { pcardShow(""); return; }
    var d = pcardData[id];
    if (!d || !d.busy && Date.now() - d.at > PCARD_KEEP) { pcardLoad(id, me); d = pcardData[id]; }
    pcardShow(pcardBody(id, me, d));
  }
  function pcardLoad(id, me) {
    pcardData[id] = { busy: true, at: Date.now() };
    duelTools().then(function (kit) {
      return client.fetchQuery(kit.opponent({ data: { id: +id } })).then(function (foe) {
        if (!foe) { throw new Error("this player couldn't be loaded"); }
        duelFoes[id] = foe;
        pcardData[id] = { at: Date.now(), foe: foe, win: duelWinChance(kit, duelMe() || me, foe) };
      });
    }).catch(function (e) { pcardData[id] = { at: Date.now(), error: String(e && e.message || e) }; }).then(function () { pcardTick(location.pathname.replace(/\/+$/, "")); });
  }
  function pcardBody(id, me, d) {
    var s = load(), scan = s.duelScan, row = scan && scan.rows.filter(function (r) { return String(r.id) === id; })[0], foe = d.foe || {};
    var name = foe.login || foe.name || row && row.name || "this player", ours = last && members(last.fam).some(function (m) { return String(m.id) === id; });
    var h = "<div class='ph' data-pdrag><span>⚔️ You vs " + specIcon(foe.spec || row && row.spec) + esc(name) + (ours ? " <span title='In our family'>🎩</span>" : "") + "</span><button type='button' data-pclose title='Close for this player'>×</button></div>";
    if (d.busy) { return h + "<div class='mu'>Working out your win chance…</div>"; }
    if (d.error) { return h + "<div class='mu'>Couldn't work it out: " + esc(d.error) + ".</div>"; }
    var cls = d.win >= 70 ? "hi" : d.win >= 50 ? "md" : "lo", n = function (v) { return v.toLocaleString("en-US"); }, cell = function (label, body, tip) { return "<div class='pc'" + (tip ? " title='" + esc(tip) + "'" : "") + "><i>" + label + "</i>" + body + "</div>"; };
    var model = honorModel(s), myH = +me.honor || scan && scan.myHonor || 0, foeH = +foe.honor || row && row.honor || 0, x = { honor: foeH };
    var win = honorEstimate(model, x, myH), loss = honorLoss(model, x, myH);
    var cap = duelCap(me), used = attacksToday(s, id), cd = duelCooldown(), now = Date.now();
    var past = (s.duelLog || []).filter(function (l) { return String(l.did) === id && String(l.aid) === String(me.id) || String(l.aid) === id && String(l.did) === String(me.id); }).map(function (l) {
      var mine = String(l.aid) === String(me.id);
      return { won: mine ? l.won !== false : !l.won, honor: mine ? l.gain : l.dgain, when: l.when || l.at, mine: mine };
    }).sort(function (a, b) { return b.when - a.when; }), w = past.filter(function (p) { return p.won; }).length, p0 = past[0];
    h += "<div class='pg'>" + cell("Win chance", "<b class='big " + cls + "'>" + d.win + "%</b>", DUEL_SIMS + " simulated fights with your gear and consumables. A real fight can still go either way.")
      + cell("Honor", win ? "<b class='hi'>+" + n(win) + "</b> win<br><span class='lo'>−" + n(loss) + "</span> lose" : "<span class='mu'>Not known yet</span>", win ? "An estimate from the rule found in real fights: usually within 1.5×, sometimes 2.4×." : "Run a Duels scan that includes them.")
      + cell("Today", (used >= cap ? "<b class='lo'>" + used + "/" + cap + "</b> attacks, limit" : used + "/" + cap + " attacks") + (cd ? "<br>Free attack " + (cd > now ? "in <b>" + leftText(cd - now) + "</b>" : "<b class='hi'>ready</b>") : ""), "The daily limit resets at 00:00 UTC.")
      + cell("Your fights", past.length ? "<span class='hi'>" + w + " won</span> · <span class='lo'>" + (past.length - w) + " lost</span><br><span class='mu'>Last " + (p0.won ? "won" : "lost") + ", " + leftText(Math.max(60000, now - p0.when)) + " ago</span>" : "<span class='mu'>None yet</span>",
        p0 ? "Last fight: " + (p0.won ? "won" : "lost") + (p0.mine ? "" : " (they attacked you)") + (p0.honor ? ", " + (p0.honor > 0 ? "+" : "−") + n(Math.abs(p0.honor)) + " honor" : "") + "." : "")
      + "</div>";
    return h;
  }
  // ----- Family card (leader panel first): on another family's page, the war win chance against them (the War tab's estimate),
  // both sides' strength and levels, whether they can be attacked now, and our past wars with them. Reads the family the game
  // already loaded for that page; one request only when it isn't there. Information only: no declare button.
  var fcardData = {};
  function fcardId(path) {
    if (path !== PAGE) { return ""; }
    var f = new URLSearchParams(location.search).get("familyId");
    return f && /^\d+$/.test(f) && !(last && String(last.fam.id) === f) ? f : "";
  }
  function fcardCached(fid) {
    var best = null;
    if (!client) { findClient(); }
    if (!client) { return null; }
    client.getQueryCache().findAll({ queryKey: ["family"] }).forEach(function (q) {
      var k = q.queryKey[1], d = q.state.data, fam = d && (Array.isArray(d.members) ? d : d.family);
      if (k && typeof k === "object" && String(k.familyId) === fid && fam && Array.isArray(fam.members) && (!best || q.state.dataUpdatedAt > best.at)) { best = { fam: fam, at: q.state.dataUpdatedAt }; }
    });
    return best;
  }
  function fcardTick(fid) {
    if (!last || pcardShut === "f" + fid) { pcardShow(""); return; }
    var d = fcardCached(fid) || fcardData[fid];
    if (!d && !fcardData[fid]) {
      fcardData[fid] = { busy: true, at: Date.now() };
      familyById(fid).then(function (fam) { fcardData[fid] = fam && Array.isArray(fam.members) ? { fam: fam, at: Date.now() } : { error: "this family couldn't be loaded", at: Date.now() }; },
        function (e) { fcardData[fid] = { error: String(e && e.message || e), at: Date.now() }; }).then(function () { pcardTick(location.pathname.replace(/\/+$/, "")); });
      d = fcardData[fid];
    }
    pcardShow(fcardBody(fid, d), MEMBER && !warTabOk() ? "wide" : "wide g7");
  }
  function fcardBody(fid, d) {
    var cell = function (label, body, tip) { return "<div class='pc'" + (tip ? " title='" + esc(tip) + "'" : "") + "><i>" + label + "</i>" + body + "</div>"; }, n = function (v) { return (+v || 0).toLocaleString("en-US"); };
    var x = "<button type='button' class='fx' data-pclose title='Close for this family'>×</button>";
    if (!d.fam) { return x + "<div class='pg' data-pdrag>" + cell("🏴 Family", "<span class='mu'>" + (d.busy ? "Loading this family…" : "Couldn't load it: " + esc(d.error) + ".") + "</span>") + "</div>"; }
    var fam = d.fam, s = load(), us = summary(last.fam), them = summary(fam), ratio = them.strength ? us.strength / them.strength : 9, c = chance(s, ratio), now = Date.now();
    var row = s.scan && s.scan.list.filter(function (t) { return String(t.id) === fid; })[0], rank = fam.rank || row && row.rank, honor = fam.honor || row && row.honor, lv = typeof fam.level === "number" ? fam.level : row && row.level;
    var cls = c >= 65 ? "hi" : c >= 40 ? "md" : "lo";
    // Can we attack them now: our own 24-hour rule, their current wars, then the game's own reason, if it gave one.
    var sw = Array.isArray(fam.scheduledWars) ? fam.scheduledWars : [], by = sw.filter(function (w) { return String(w.defenderId) === fid && startOf(w) > now; }), on = sw.filter(function (w) { return String(w.attackerId) === fid && startOf(w) > now; });
    var cool = coolUntil(fid), blocked = fam.warDeclaration ? String(fam.warDeclaration.blocked || "") : "", st;
    var stTip = "";
    if (cool > now) { st = "<b class='lo'>Not yet</b><span class='mu'>again in " + leftText(cool - now) + "</span>"; stTip = "We attacked them in the last 24 hours. Again " + inTime(cool) + "."; }
    else if (by.length) { var free = Math.max.apply(null, by.map(startOf)); st = "<b class='md'>Under attack</b><span class='mu'>free in " + leftText(free - now) + "</span>"; stTip = "Attacked by " + by.map(function (w) { return nameOf(w.attacker); }).join(", ") + ". They can be attacked again once that battle is fought, " + inTime(free) + "."; }
    else if (blocked && !/prepar/i.test(blocked)) { st = "<b class='lo'>Can't attack</b><span class='mu'>" + esc(blocked) + "</span>"; stTip = blocked; }
    else { st = "<b class='hi'>Free to attack</b>" + (on.length ? "<span class='mu'>attacking " + esc(nameOf(on[0].defender)) + "</span>" : ""); }
    var past = warsOf(last.fam).filter(function (w) { return w.status === "finished" && (String(w.attackerId) === fid || String(w.defenderId) === fid); }), won = past.filter(function (w) { return w.winnerId === last.fam.id; }).length;
    return x + "<div class='pg' data-pdrag>"
      + cell("🏴 Us vs", "<span class='nm'>" + esc(fam.name || row && row.name || "this family") + "</span><span class='mu'>" + (rank ? "#" + rank + " · " : "") + them.members + " members" + (lv != null ? " · lv " + lv : "") + "</span>", honor ? "Honor " + n(honor) : "")
      + cell("War chance", "<b class='big " + cls + "'>~" + c + "%</b>" + (learned(s) ? "" : " <span class='mu' style='display:inline'>guess</span>"), learned(s) ? "Learned from " + lessonsNote(s) + "." : "A rough guess from strength until " + LEARN_MIN + " of our wars are logged. Who registers on the day changes it.")
      + cell("Strength", "<b>" + ratio.toFixed(2) + "×</b><span class='mu'>us " + n(us.strength) + " · them " + n(them.strength) + "</span>", "Every member counts, weighed by level². Over 1× means we're stronger on paper.")
      + cell("Levels", "avg <b>" + them.avg + "</b> · top 5 <b>" + them.top5 + "</b><span class='mu'>us " + us.avg + " · " + us.top5 + "</span>", "Their average and top-5 level, ours below.")
      + cell("Status", st, stTip)
      + (MEMBER && !warTabOk() ? "" : fcardGear(s, fid, cell)) // the gear check: leader panel, and Counselors in the member panel
      + cell("Our wars", past.length ? "<span class='hi'>" + won + " won</span> · <span class='lo'>" + (past.length - won) + " lost</span>" : "<span class='mu'>None yet</span>", "Our finished wars against them that the game still lists.")
      + "</div>";
  }
  // Leader panel and Counselors: the War tab's gear check against this family, on a click. Everyone in both families with their
  // real gear, one fighter at a time (about a second each), then the war played out GEAR_SIMS times. Kept as s.gear["fam-ID"].
  function fcardGear(s, fid, cell) {
    var key = "fam-" + fid, g = s.gear && s.gear[key], run = gearRun && gearRun.key === key, tip = "Loads every fighter of both families with their gear (about a second each) and plays the war out " + GEAR_SIMS + " times, the way the game fights it. Everyone on both sides counts, since nobody has registered yet.";
    if (run) {
      // Short progress for the small box (the full step is in the tooltip): fighters loaded, then the war played out, with a bar.
      var st = gearRun.step || "", m = st.match(/fighter (\d+) of (\d+)/), pl = st.match(/(\d+)%/), done = m ? +m[1] / +m[2] * 0.85 : pl ? 0.85 + +pl[1] / 100 * 0.15 : 0;
      var short = m ? m[1] + " / " + m[2] + " fighters" : pl ? "Playing " + pl[1] + "%" : /^Waiting/.test(st) ? "Waiting…" : "Starting…";
      return cell("With gear", "<span class='mu'>" + short + "</span><span class='gbar'><i style='width:" + Math.round(done * 100) + "%'></i></span>", st);
    }
    var btn = "<button type='button' class='fg' data-fgear" + (gearRun ? " disabled title='Another gear check is running'" : g ? " title='Check again'" : "") + ">" + (g ? "🔄" : "🔍 Check") + "</button>";
    if (gearErr[key]) { return cell("With gear", btn + "<span class='mu lo'>" + esc(gearErr[key]) + "</span>", "Couldn't check: " + gearErr[key]); }
    if (!g) { return cell("With gear", btn, tip); }
    var cls = g.pct >= 65 ? "hi" : g.pct >= 40 ? "md" : "lo", age = Math.round((Date.now() - g.at) / 60000);
    return cell("With gear", "<b class='big " + cls + "'>" + g.pct + "%</b> " + btn + "<span class='mu'>lose ~" + g.lost[1] + " · " + (age < 1 ? "now" : age < 60 ? age + "m ago" : clock(g.at)) + "</span>",
      g.ours + " vs " + g.theirs + " fighters, everyone counted. We'd lose about " + g.lost[1] + " (" + g.lost[0] + "–" + g.lost[2] + ")." + (g.danger ? " Their danger: " + g.danger.name + " (~" + g.danger.wins + " duels won)." : "") + (g.missing && g.missing.length ? " Couldn't be loaded: " + g.missing.join(", ") + "." : ""));
  }
  function pcardShow(html, wide) {
    if (!html) { if (pcardEl) { pcardEl.remove(); pcardEl = null; } pcardShown = ""; return; }
    var look = city() + (xmasOn() ? " xmas" : "") + (wide ? " " + wide : ""), s = load();
    if (pcardEl && document.body.contains(pcardEl) && html + look + s.xmasSnow === pcardShown) { return; }
    pcardShown = html + look + s.xmasSnow;
    if (!pcardEl || !document.body.contains(pcardEl)) {
      if (!document.getElementById("syn-pcard-css")) { var st = document.createElement("style"); st.id = "syn-pcard-css"; st.textContent = pcardCss(); document.head.appendChild(st); }
      pcardEl = document.createElement("div"); pcardEl.id = "syn-pcard";
      pcardEl.addEventListener("click", function (e) {
        if (e.target.closest("[data-pclose]")) { pcardShut = pcardLastId; pcardShow(""); }
        if ((!MEMBER || warTabOk()) && e.target.closest("[data-fgear]") && pcardLastId.charAt(0) === "f") { runGear("fam", pcardLastId.slice(1)); }
      });
      pcardEl.addEventListener("mousedown", function (e) {
        if (!e.target.closest("[data-pdrag]") || e.target.closest("button")) { return; }
        var r = pcardEl.getBoundingClientRect(), dx = e.clientX - r.left, dy = e.clientY - r.top;
        var move = function (ev) { pcardEl.style.left = Math.max(0, Math.min(innerWidth - 60, ev.clientX - dx)) + "px"; pcardEl.style.top = Math.max(0, Math.min(innerHeight - 40, ev.clientY - dy)) + "px"; };
        var up = function () { removeEventListener("mousemove", move); removeEventListener("mouseup", up); try { localStorage.setItem(pcardPosKey(), JSON.stringify({ x: parseInt(pcardEl.style.left, 10), y: parseInt(pcardEl.style.top, 10) })); } catch (e2) {} };
        addEventListener("mousemove", move); addEventListener("mouseup", up); e.preventDefault();
      });
      document.body.appendChild(pcardEl);
    }
    pcardEl.className = look;
    pcardEl.innerHTML = xmasSnowHtml(s) + html; // the snow follows the panel's ❄️ switch
    pcardPlace();
  }
  // Where the card goes: where it was dragged to last, else in the open space above the profile, just left of the game's
  // Equipment box (found by its heading), else the bottom left corner.
  function pcardPosKey() { return pcardEl && /\bwide\b/.test(pcardEl.className) ? "syn-fcard-pos" : "syn-pcard-pos2"; }
  // The family card: in the open space above the game's Members box (found by its heading), as wide as that box.
  function headingRect(text) {
    var it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (it.nextNode()) {
      var el = it.currentNode.parentElement;
      if (it.currentNode.nodeValue.trim() === text && !pcardEl.contains(el) && !(box && box.contains(el))) { var r = el.getBoundingClientRect(); if (r.width && r.height) { return r; } }
    }
    return null;
  }
  function pcardPlace() {
    var pos = null, x, y, wide = /\bwide\b/.test(pcardEl.className);
    try { pos = JSON.parse(localStorage.getItem(pcardPosKey()) || "null"); } catch (e) {}
    if (wide) {
      var mh = headingRect("Members");
      if (pos) { x = pos.x; y = pos.y; } else { x = mh ? mh.left - 8 : (innerWidth - pcardEl.offsetWidth) / 2; y = mh ? mh.top - 78 - pcardEl.offsetHeight : 8; }
    }
    else if (pos) { x = pos.x; y = pos.y; }
    else {
      var eq = null, it = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      while (!eq && it.nextNode()) {
        var el = it.currentNode.parentElement;
        if (it.currentNode.nodeValue.trim() === "Equipment" && !pcardEl.contains(el) && !(box && box.contains(el))) { var r = el.getBoundingClientRect(); if (r.width && r.height) { eq = r; } }
      }
      x = eq ? eq.left - pcardEl.offsetWidth - 12 : 16;
      y = eq ? eq.top - 92 : innerHeight - pcardEl.offsetHeight - 110;
    }
    pcardEl.style.left = Math.max(4, Math.min(innerWidth - pcardEl.offsetWidth - 4, x)) + "px";
    pcardEl.style.top = Math.max(4, Math.min(innerHeight - 40, y)) + "px";
  }

  // Away (vacation): s.away = {id: start of the last away game day}. Set per PC from the 🏖️ button; expired entries are ignored.
  function awayUntil(s, id) { var u = s.away && s.away[id]; return u && u >= dayStart(Date.now()) ? u : 0; }
  function setAway(id) {
    var s = load(), m = last && members(last.fam).filter(function (x) { return x.id === id; })[0], cur = awayUntil(s, id);
    var ans = prompt((m ? m.name : "Member") + " is away for how many days, today included? (e.g. 7)\nLeave empty or 0 to clear." + (cur ? "\nNow: away until " + shortDay(cur) + "." : ""), cur ? "" : "7");
    if (ans === null) { return; }
    var n = parseInt(ans, 10);
    s.away = s.away || {};
    Object.keys(s.away).forEach(function (k) { if (!awayUntil(s, k)) { delete s.away[k]; } });
    if (n > 0) { s.away[id] = dayStart(Date.now()) + (Math.min(n, 365) - 1) * DAY; } else { delete s.away[id]; }
    save(s); redraw();
  }
  // Member search and quick filter on the Activity tab (kept until the Family tab is left). Rows carry their filter flags:
  // u = under 100 today, r = can fight but isn't registered for a planned war, o = online, a = away, d = not linked to Discord.
  var memberQuery = "", memberFilter = "", trendId = "";
  function nameMatch(lower) { var q = memberQuery.trim().toLowerCase(); return !q || lower.indexOf(q) >= 0; }
  function rowShown(lower, flags) { return nameMatch(lower) && (!memberFilter || flags.indexOf(memberFilter) >= 0); }
  function memberFlags(s, m, su) {
    var miss = ["attack", "defense"].some(function (k) { return su[k] && unregistered(s, [m], su[k]).length; });
    return (m.today < FULL ? "u" : "") + (miss ? "r" : "") + (m.online ? "o" : "") + (awayUntil(s, m.id) ? "a" : "") + (s.links && !s.links[m.id] ? "d" : "");
  }
  function filterHtml(s, list, flags, su) {
    var count = function (f) { return list.filter(function (m) { return flags[m.id].indexOf(f) >= 0; }).length; };
    return "<div class='mfilters'>" + [["", "All", list.length], ["u", "Under 100", count("u")], ["r", "Not registered", count("r")], ["o", "Online", count("o")], ["a", "Away", count("a")]].concat(s.links && Object.keys(s.links).length ? [["d", "No Discord", count("d")]] : []).map(function (o) {
      var off = o[0] === "r" && !su.attack && !su.defense;
      return "<button type='button' data-mfilter='" + o[0] + "'" + (memberFilter === o[0] ? " class='on'" : "") + (off ? " disabled title='No war planned'" : "") + ">" + o[1] + " " + o[2] + "</button>";
    }).join("") + "</div>";
  }
  function applyMemberFilter() {
    var shown = 0;
    [].forEach.call(box.querySelectorAll("tr[data-name]"), function (tr) {
      var on = rowShown(tr.getAttribute("data-name"), tr.getAttribute("data-f") || "");
      tr.style.display = on ? "" : "none";
      if (on) { shown++; }
    });
    var none = box.querySelector(".nomatch");
    if (none) { none.style.display = shown ? "none" : ""; }
  }

  // A member's last 14 finished days plus today, opened by clicking their row. One bar per day, coloured like the table
  // (100+, 50–99, under 50, 0), on a linear scale with a line at 100. Days without data stay empty.
  var TREND_DAYS = 14;
  function trendHtml(s, m, mid, att) {
    var days = [], top = FULL, known = 0, sum = 0, full = 0, rec = s.records || {}, best = rec.best && rec.best[m.id], rank = rec.rank && rec.rank[m.id], a = att && att[m.id];
    for (var i = TREND_DAYS; i >= 1; i--) {
      var t = mid - i * DAY, r = s.hist && s.hist[dayKey(t)], ap = r && r[m.id] ? r[m.id].ap : i === 1 ? m.yesterday : null;
      if (m.joinedAt && m.joinedAt > t + DAY) { ap = null; }
      days.push({ t: t, ap: ap });
      if (ap != null) { known++; sum += ap; if (ap >= FULL) { full++; } top = Math.max(top, ap); }
    }
    top = Math.max(top, m.today);
    days.push({ t: mid, ap: m.today, today: true });
    var bars = days.map(function (d) {
      var tip = shortDay(d.t) + (d.today ? " (today so far)" : "") + ": " + (d.ap == null ? "no data" : d.ap.toLocaleString("en-US") + " points");
      return "<span class='bc" + (d.today ? " today" : "") + "' title='" + tip + "'>" + (d.ap == null ? "" : "<i class='b " + apClass(d.ap) + "' style='height:" + Math.max(d.ap ? 6 : 3, Math.round(d.ap / top * 100)) + "%'></i>") + "</span>";
    }).join("");
    var fact = function (label, val) { return "<span>" + label + " <b>" + val + "</b></span>"; }, streak = fullStreak(s, m.id, mid);
    return "<div class='chart'>" + bars + "<div class='ref' style='bottom:" + Math.round(FULL / top * 100) + "%'><span>100</span></div></div>"
      + "<div class='ax'><span>" + shortDay(days[0].t).replace(/^\w+ /, "") + "</span><span>today</span></div><div class='tfacts'>"
      + (known ? fact("At 100+", full + "/" + known + " days") + fact("Average", Math.round(sum / known).toLocaleString("en-US")) : "")
      + (streak ? fact("Streak", streak + "d") : "")
      + (best ? fact("Best day", best.ap.toLocaleString("en-US") + " (" + shortDay(+new Date(best.day)).replace(/^\w+ /, "") + ")") : "")
      + (a && a.wars ? fact("Wars", a.fought + "/" + a.wars) : "")
      + (m.pos ? fact("Honor rank", "#" + m.pos + (rank && rank.pos < m.pos ? " (best #" + rank.pos + ")" : "")) : "")
      + (m.joinedAt ? fact("Joined", shortDay(m.joinedAt).replace(/^\w+ /, "")) : "")
      + (m.backAt ? fact("Came back", shortDay(m.backAt).replace(/^\w+ /, "")) : "")
      + "</div>";
  }

  // The XP and cash boosts at a glance: time left of the 7 days, renewal and the treasury. A boost that has run
  // out can be bought from here at +25% (the Family tab's buy command, Godfathers and Counselors only, after a confirmation).
  var buyBusy = false;
  function leftText(ms) {
    var m = Math.max(0, Math.ceil(ms / 60000));
    return m >= 1440 ? Math.floor(m / 1440) + "d " + Math.floor(m % 1440 / 60) + "h" : m >= 60 ? Math.floor(m / 60) + "h " + (m % 60) + "m" : m + "m";
  }
  function boostHtml(s) {
    var p = last && last.fam.private, now = Date.now();
    if (!p || !("xpBoost" in p || "xpBoostUntil" in p || p.boostPrices)) { return ""; }
    var price = p.boostPrices && +p.boostPrices.high, can = !p.rank || p.rank === "godfather" || p.rank === "counselor", gold = p.treasury == null ? null : +p.treasury || 0, soon = 0;
    var rows = Object.keys(BOOSTS).map(function (k) {
      var until = boostEnd(p, k), left = until - now, on = left > 0, pct = +p[k + "Boost"] || 0;
      if (!on || left <= DAY) { soon++; }
      return "<div class='bo" + (!on ? " out" : left <= DAY ? " warn" : "") + "'><b>" + BOOSTS[k] + (on && pct ? " +" + pct + "%" : "") + "</b>"
        + "<span class='bar' title='" + (on ? "Ends " + new Date(until).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "Not active") + "'><i style='width:" + (on ? Math.max(2, Math.min(100, Math.round(left / (7 * DAY) * 100))) : 0) + "%'></i></span>"
        + "<span class='left'>" + (on ? leftText(left) : "ended") + "</span>"
        + "<span>" + (!on && can && price ? "<button type='button' class='go' data-buyboost='" + k + "'" + (buyBusy || gold != null && gold < price ? " disabled" : "") + " title='Buy +" + AUTO_PCT + "% for 7 days: " + price.toLocaleString("en-US") + " family gold'>Buy</button> " : "") + "</span></div>";
    }).join("");
    var trez = "";
    if (gold != null) {
      var missing = price ? price * soon - gold : 0;
      var runway = price ? goldRunway(p, gold, price, now) : null;
      trez = "<div class='trez" + (missing > 0 ? " bad" : "") + "'>🪙 Treasury <b>" + gold.toLocaleString("en-US") + "</b>"
        + (runway && runway.until > now ? " · <span title='At today&#39;s price, with both boosts kept running: " + runway.buys + " more renewal" + (runway.buys === 1 ? "" : "s") + ", " + runway.left.toLocaleString("en-US") + " gold left over. Both boosts are paid for until " + shortDay(runway.until) + ". Donations and price changes move this date.'>lasts <b>" + spanText(runway.until - now) + "</b> (to " + shortDay(runway.until).replace(/^\w+ /, "") + ")</span>" : "")
        + (price ? "<br>+" + AUTO_PCT + "% costs <b>" + price.toLocaleString("en-US") + "</b> each · <b>" + (price * 2).toLocaleString("en-US") + "</b> for both" : "")
        + (price && soon && missing > 0 ? " · ⚠️ " + missing.toLocaleString("en-US") + " missing for " + (soon > 1 ? "both boosts" : "the renewal") : price && soon ? " · ✅ renewal covered" : "") + "</div>";
    }
    return "<div class='boosts'>" + rows + trez + "</div>";
  }
  // How long the treasury keeps both boosts running: each boost is renewed for 7 days when it ends, whichever ends first
  // being paid first, until the gold can't pay the next one. Paid until = the moment the first boost would run out.
  function goldRunway(p, gold, price, now) {
    var ends = Object.keys(BOOSTS).map(function (k) { return Math.max(now, boostEnd(p, k)); }), buys = 0;
    while (gold >= price && buys < 1000) {
      var first = ends[0] <= ends[1] ? 0 : 1;
      ends[first] += 7 * DAY; gold -= price; buys++;
    }
    return { until: Math.min(ends[0], ends[1]), buys: buys, left: gold };
  }
  function spanText(ms) {
    var d = Math.floor(ms / DAY);
    return d >= 14 ? Math.floor(d / 7) + "w " + (d % 7) + "d" : leftText(ms);
  }
  function buyBoost(kind) {
    var p = last && last.fam.private, price = p && p.boostPrices && +p.boostPrices.high;
    if (!price || buyBusy) { return; }
    if (!confirm("Buy the +" + AUTO_PCT + "% " + BOOSTS[kind] + " boost for 7 days?\n\nCosts " + price.toLocaleString("en-US") + " family gold. The treasury has " + (+p.treasury || 0).toLocaleString("en-US") + ".")) { return; }
    buyBusy = true; redraw();
    var famId = last.fam.id;
    familyCommand().then(function (fn) {
      return fn({ data: { requestId: crypto.randomUUID(), command: { action: "boost", familyId: famId, kind: kind, percent: AUTO_PCT, price: price } } });
    }).then(function () { refreshFamily(); }, function (e) { alert("The game said: " + (e && e.message || e)); }).then(function () { buyBusy = false; redraw(); });
  }

  // The minimized bar: at-100 count, next battle with who's registered, time to reset, and a boost that needs attention.
  var DRAG_TIP = "Drag to float. Drop on the right edge or double-click to dock beside the game.";
  function minChips(s, list, full) {
    if (!last) { return "<span class='mc'>Loading…</span>"; }
    var h = "<span class='mc' title='Members at 100 points today'><b>" + full + "/" + list.length + "</b></span>", nw = nextWar();
    var runNow = missionRunning();
    if (runNow) { h = "<span class='mc" + (runNow.left ? "" : " warn") + "' title='" + esc(runNow.name || "Your mission") + "'>🎯 <b class='mrunchip'>" + (runNow.left ? clockText(runNow.left) : "ready") + "</b></span>" + h; }
    else if (lastPath === BAR && missions.length) { var mode = mqMode(); h = "<span class='mc' title='" + MQ_MODES[mode].title + "'>🎯 <b>" + esc(mqRank(mode).bs.name) + "</b></span>" + h; }
    if (nw) {
      var side = warSignups(last.fam)[nw.side.attack ? "attack" : "defense"], n = list.filter(function (m) { return side && side.ids[m.id]; }).length;
      h += "<span class='mc' title='" + (nw.side.attack ? "Our attack on " : "Defence against ") + esc(warFoe(last.fam, nw.w)) + ": " + n + " of " + list.length + " registered'><i>" + (nw.side.attack ? ATK_ICON : DEF_ICON) + "</i><b>" + leftText(startOf(nw.w) - Date.now()) + "</b> " + n + "/" + list.length + "</span>";
    }
    h += "<span class='mc' title='Until the daily reset'>⏳ <b>" + untilReset() + "</b></span>";
    var p = last.fam.private, now = Date.now();
    if (p) {
      Object.keys(BOOSTS).forEach(function (k) {
        var left = boostEnd(p, k) - now;
        if (((k + "BoostUntil") in p || (k + "Boost") in p) && left <= DAY) { h += "<span class='mc warn' title='" + BOOSTS[k] + " boost " + (left > 0 ? "ends soon" : "has ended") + "'>🚀 <b>" + BOOSTS[k] + " " + (left > 0 ? leftText(left) : "off") + "</b></span>"; }
      });
    }
    return h;
  }

  // War sign-up reminder, by button only: pings (in the family chat) the members who could fight in a planned war but
  // haven't registered. Members who joined too late for that war or are away are left out.
  var remindBusy = false;
  function unregistered(s, list, side) {
    return list.filter(function (m) {
      return !side.ids[m.id] && !awayUntil(s, m.id) && side.wars.some(function (w) { return couldFight(s, m, declaredAt(w)); });
    });
  }
  function remindHtml(s, list, su) {
    if (!s.lvHook || !(su.attack || su.defense)) { return ""; }
    var miss = {};
    ["attack", "defense"].forEach(function (k) { if (su[k]) { unregistered(s, list, su[k]).forEach(function (m) { miss[m.id] = 1; }); } });
    var n = Object.keys(miss).length, ago = s.remindAt ? Math.round((Date.now() - s.remindAt) / 60000) : -1;
    return "<div class='remind'><button type='button' data-remind" + (n && !remindBusy ? "" : " disabled") + " title='Pings the members who can fight but are not registered yet, in the family chat'>📣 Remind unregistered (" + n + ")</button>"
      + (remindBusy ? "<span>Sending…</span>" : ago >= 0 && ago < 24 * 60 ? "<span>last sent " + (ago < 60 ? ago + "m" : Math.floor(ago / 60) + "h " + (ago % 60) + "m") + " ago</span>" : "") + "</div>";
  }
  function sendRemind() {
    var s = load(), list = members(last.fam), su = warSignups(last.fam), users = [], lines = [], total = 0;
    [["attack", "⚔️ Attack on"], ["defense", "🛡️ Defence against"]].forEach(function (k) {
      var side = su[k[0]];
      if (!side) { return; }
      var miss = unregistered(s, list, side), first = side.wars.map(startOf).sort()[0];
      total += miss.length;
      lines.push(k[1] + " **" + md(side.foes.join(", ")) + "** · battle <t:" + Math.round(first / 1000) + ":R>");
      lines.push(miss.length ? "Not registered yet: " + miss.map(function (m) { return who(s, m, users); }).join(", ") : "Everyone who can fight is registered! ✅");
    });
    if (!total || !confirm("Ping " + users.length + " linked member" + (users.length === 1 ? "" : "s") + " in the family chat (" + total + " not registered)?")) { return; }
    remindBusy = true; redraw();
    var msg = dress("Family", say("signHead") + "\n" + lines.join("\n") + "\n" + say("signTail"), users);
    post(s.lvHook, msg, null, true).then(function () { var n = load(); n.remindAt = Date.now(); save(n); }, function (e) { alert("Couldn't send: " + (e && e.message || e)); })
      .then(function () { remindBusy = false; redraw(); });
  }

  function untilReset() {
    var m = Math.max(0, Math.ceil((dayStart(Date.now()) + 864e5 - Date.now()) / 60000));
    return Math.floor(m / 60) + "h " + (m % 60) + "m";
  }

  // One line about the Discord report. Leaders who don't post reports just see the panel.
  function status(s) {
    var mid = dayStart(Date.now()), day = dayKey(mid - 1);
    if (!s.webhook) { return ["", "Discord reports are off on this PC."]; }
    if (sending) { return ["wait", "Sending yesterday's report to Discord…"]; }
    if (error) { return ["bad", "Couldn't post to Discord: " + esc(error) + ". Trying again in a few minutes."]; }
    if (s.sentDay === day) { return ["ok", "✓ Report for " + dayLabel(mid - 1) + " is in Discord (" + clock(s.sentAt) + "). " + esc(note)]; }
    if (last && last.at < mid + GRACE) { return ["wait", "Waiting for fresh numbers after the daily reset…"]; }
    return ["wait", "The report for " + dayLabel(mid - 1) + " goes out in a moment."];
  }

  var SORTS = { today: "Today", yesterday: "Yesterday", levels: "Levels" };
  function draw() {
    if (!box || !document.body.contains(box)) {
      box = document.createElement("div");
      box.id = ID;
      if (!MEMBER) { showPlanner = showRecruits = showRanks = showFams = false; memberQuery = memberFilter = trendId = ""; } // a freshly opened panel starts on Activity
      box.addEventListener("click", onClick);
      box.addEventListener("pointerdown", onDown);
      box.addEventListener("pointermove", onMove);
      box.addEventListener("pointerup", onUp);
      box.addEventListener("pointercancel", onUp);
      box.addEventListener("dblclick", onDbl);
      box.addEventListener("change", onChange);
      box.addEventListener("input", onInput);
      box.addEventListener("keydown", function (e) { if (e.key === "Escape" && e.target.hasAttribute("data-msearch")) { e.target.value = ""; onInput(e); e.target.blur(); } });
      box.addEventListener("mousemove", function (e) { tipX = e.clientX; tipY = e.clientY; showTip(); });
      box.addEventListener("mouseleave", function () { tipX = -1; showTip(); });
      box.addEventListener("scroll", function () { showTip(); });
      document.body.appendChild(box);
    }
    loadSpecIcons();
    var s = load(), html = "<style>" + css.replace(/#ID/g, "#" + ID) + "</style>";
    var close = "<button type='button' class='icon' data-close title='Close'>&times;</button>";
    box.className = city() + (xmasOn() ? " xmas" : "") + (s.min ? " min" : "") + (MEMBER ? (alertNow(s) ? " redalert" : "") : fxClasses(s));
    fxStyle();
    var list = last ? members(last.fam) : [], full = list.filter(function (m) { return m.today >= FULL; }).length;

    if (s.min) {
      box.innerHTML = html + "<div class='top' title='" + DRAG_TIP + "'>" + minChips(s, list, full) + "<span class='minbtn'>" + "<button type='button' class='icon' data-min title='Expand'>&#9662;</button>" + close + "</span></div>";
      place(); tipTitles();
      return;
    }
    if (MEMBER) { area = "personal"; }
    html += "<div class='top' title='" + DRAG_TIP + "'>" + (MEMBER ? "<span class='mtitle'>" + (xmasOn() ? "<span class='xhat'>🎩<em></em></span>" : "🎩") + " " + esc(last && last.fam.name || "Family") + (myRank() ? "" : " panel") + "</span>" : "<span class='seg area'>" + [["personal", "👤 Personal"], ["family", "👨‍👩‍👦 Family"]].map(function (o) {
      return "<button type='button' data-area='" + o[0] + "'" + (area === o[0] ? " class='on'" : "") + ">" + o[1] + "</button>";
    }).join("") + "</span>") + (ACCT_NAME ? "<span class='acct' title='The account logged in. Each account keeps its own panel data in this browser.'>👤 " + esc(ACCT_NAME) + (myRank() ? " <small>· " + RANKS[myRank()] + "</small>" : "") + "</span>" : "") + "<span class='grow'></span>"
      + (xmasOn() ? "<button type='button' class='icon" + (s.xmasSnow === false ? " xoff" : "") + "' data-xsnow title='" + (city() === "miami" ? "Sparkles" : "Snow") + " on/off'>" + (city() === "miami" ? "✨" : "❄️") + "</button>" : "")
      + "<button type='button' class='icon vol' data-vol title='Game sound volume (this PC)'>" + (volume === 0 ? "🔇" : volume < 50 ? "🔉" : "🔊") + " " + volume + "%</button>"
      + "<button type='button' class='icon' data-min title='Minimize'>&ndash;</button>" + close + "</div>";
    if (showVol) {
      // While the slider has focus the panel doesn't redraw (see tick), so dragging isn't interrupted.
      html += "<div class='volrow'><span>Game sound</span><input type='range' min='0' max='100' step='1' value='" + volume + "' data-volslider>"
        + "<b class='vv'>" + (volume ? volume + "%" : "Off") + "</b></div>";
    }
    html = html.replace("</style>", "</style>" + xmasSnowHtml(s));
    html += alertHtml(s) + missionBarHtml();
    if (MEMBER || area === "personal") {
      html += "<div class='tabs'>" + (MEMBER ? [["missions", "🎯 Missions"], ["gang", "🗺️ Gang war"], ["timers", "⏱ Timers"], ["today", "📈 Today"], ["duels", "⚔️ Duels"]].concat(warTabOk() ? [["war", "🏴 War"]] : [])
        : [["missions", "🎯 Missions"], ["duels", "⚔️ Duels"], ["gang", "🗺️ Gang war"], ["timers", "⏱ Timers"], ["today", "📈 Today"]]).map(function (o) {
        return "<button type='button' data-ptab='" + o[0] + "'" + (personalTab === o[0] ? " class='on'" : "") + ">" + o[1] + "</button>";
      }).join("") + "</div>";
      var pt = personalTab;
      if (MEMBER && pt === "war" && !warTabOk()) { pt = "missions"; }
      box.innerHTML = html + (MEMBER
        ? (pt === "war" ? (last ? attackStatus() + plannerHtml(s) : "<div class='st'>Open the Family tab in the game once so the panel knows the family.</div>") : pt === "duels" || pt === "damage" ? duelHtml(s) : pt === "gang" ? gangHtml(s) : pt === "timers" ? timersHtml(s) : pt === "today" ? (last ? famEtaHtml(s, last.fam) : "") + todayHtml() + myActivityHtml(s) : xmasCardHtml(s) + missionHtml() + policeHtml())
        : (pt === "duels" ? duelHtml(s) : pt === "gang" ? gangHtml(s) : pt === "timers" ? timersHtml(s) : pt === "today" ? todayHtml() : xmasCardHtml(s) + missionHtml() + policeHtml()))
        + "<div class='ver'>" + (xmasOn() ? (city() === "miami" ? "🌴" : "🎄") + " Merry Christmas from " + esc(last && last.fam.name || "the family") + " · " : "") + (MEMBER ? "Family panel" : "Activity") + " v" + VERSION + "</div>";
      place(); tipTitles();
      return;
    }
    var st = status(s), sortBy = SORTS[s.sort] ? s.sort : "today", start = gainsToday(s);
    list.forEach(function (m) { m.levels = start && m.id in start ? m.level - start[m.id] : null; });
    var total = list.reduce(function (a, m) { return a + m.today; }, 0);
    var gained = list.reduce(function (a, m) { return a + Math.max(0, m.levels || 0); }, 0);
    var view = last && showRecruits ? "recruits" : last && showPlanner ? "planner" : last && showRanks ? "ranks" : last && showFams ? "fams" : "activity";
    if (view !== "activity") { box.className += " wide"; }
    // The views as tabs right under the title, so switching never needs scrolling.
    if (last) {
      html += "<div class='tabs'>" + [["activity", "data-home", "📊 Activity"], ["planner", "data-planner", "⚔️ War planner"], ["fams", "data-fams", "🏆 Families"], ["recruits", "data-recruits", "🧲 Recruits"], ["ranks", "data-ranks", "👑 Ranks"]].map(function (o) {
        return "<button type='button' " + o[1] + (view === o[0] ? " class='on'" : "") + ">" + o[2] + "</button>";
      }).join("") + "</div>" + attackStatus(); // the result of Attack now shows on every tab
    }
    if (view === "recruits") {
      html += recruitHtml(s);
    } else if (view === "ranks") {
      html += ranksHtml(s);
    } else if (view === "planner") {
      html += plannerHtml(s);
    } else if (view === "fams") {
      html += famRankHtml(s);
    } else if (!last) {
      html += "<p>Waiting for the family list to load…</p>" + (diag ? "<p style='font-size:11px;color:var(--muted);word-break:break-all'>" + esc(diag) + "</p>" : "");
    } else {
      var su = warSignups(last.fam), signed = function (k) { var side = su[k]; return side ? list.filter(function (m) { return side.ids[m.id]; }).length : null; };
      var nA = signed("attack"), nD = signed("defense");
      var warTip = [["attack", nA, "Attack on"], ["defense", nD, "Defence against"]].map(function (k) {
        return su[k[0]] ? k[2] + " " + su[k[0]].foes.join(", ") + ": " + k[1] + " of " + list.length + " registered" : "No " + (k[0] === "attack" ? "attack" : "defence") + " planned";
      }).join("\n");
      html += "<div class='stats five'>"
        + "<div class='stat'><b>" + full + "/" + list.length + "</b><span>at 100 today</span></div>"
        + "<div class='stat'><b>" + total.toLocaleString("en-US") + "</b><span>points today</span></div>"
        + "<div class='stat'><b>" + (start ? "+" + gained : "–") + "</b><span>levels today</span></div>"
        + "<div class='stat' title='" + esc(warTip) + "'><b class='wk'><i>" + ATK_ICON + "</i>" + (nA == null ? "–" : nA) + " <i>" + DEF_ICON + "</i>" + (nD == null ? "–" : nD) + "</b><span>war sign-ups</span></div>"
        + "<div class='stat'><b>" + untilReset() + "</b><span>until reset</span></div></div>";
      html += famEtaHtml(s, last.fam) + boostHtml(s) + remindHtml(s, list, su);
      html += "<div class='msrow'><input type='search' class='msearch' data-msearch placeholder='Search members…' value='" + esc(memberQuery) + "' autocomplete='off'><span class='seg'>"
        + Object.keys(SORTS).map(function (k) { return "<button type='button' data-sort='" + k + "' class='" + (k === sortBy ? "on" : "") + "'>" + SORTS[k] + "</button>"; }).join("") + "</span></div>";
      var flags = {};
      list.forEach(function (m) { flags[m.id] = memberFlags(s, m, su); });
      html += filterHtml(s, list, flags, su);
      if (memberFilter === "d" && s.links && Object.keys(s.links).length) {
        html += "<div class='row filters' style='align-items:center'><span style='font-size:12px;color:var(--muted);flex:1'>Ask them to join the Discord through the game's mail, one click per member, once a week.</span>"
          + "<button type='button' data-dmsgopen>" + (dmsgOpen ? "Close message" : "Edit message") + "</button></div>" + (dmsgOpen ? dcMsgHtml(s) : "");
      }
      var key = sortBy === "levels" ? function (m) { return m.levels || 0; } : function (m) { return m[sortBy]; };
      list.sort(function (a, b) { return key(b) - key(a) || b.today - a.today || b.level - a.level; });
      var th = function (k, label, tip) { return "<th" + (k === sortBy ? " class='on'" : "") + (tip ? " title='" + tip + "'" : "") + ">" + label + "</th>"; };
      html += "<table class='mem'><thead><tr><th>#</th><th>Member</th><th></th>" + th("today", "Today") + th("yesterday", "Yday") + "<th>Level</th>"
        + th("levels", "+Lv", "Levels gained today") + "</tr></thead><tbody>";
      var mid = dayStart(Date.now()), att = trendId ? attendance(s, list) : null, shown = 0;
      list.forEach(function (m, i) {
        var nm = esc(m.name.toLowerCase()), attrs = "data-name='" + nm + "' data-f='" + flags[m.id] + "'" + (rowShown(m.name.toLowerCase(), flags[m.id]) ? "" : " style='display:none'"), open = trendId === m.id;
        if (rowShown(m.name.toLowerCase(), flags[m.id])) { shown++; }
        html += "<tr data-mid='" + esc(m.id) + "' " + attrs + (open ? " class='open'" : "") + " title='Click for the 14-day trend'><td>" + (i + 1) + "</td><td class='nm'><span class='dot" + (m.online ? " on" : "") + "' title='" + (m.online ? "Online" : "Offline") + "'></span>" + specIcon(m.spec)
          + (/^\d+$/.test(m.id) ? "<a class='who' href='/game/player/" + m.id + "' title='Open profile'>" + esc(m.name) + "</a>" : esc(m.name))
          + "</td><td class='tg'>" + memberTags(s, m, mid, su) + "</td>"
          + "<td class='" + apClass(m.today) + "'>" + m.today + "</td><td class='" + apClass(m.yesterday) + "'>" + m.yesterday + "</td><td>" + m.level + "</td>"
          + "<td class='" + (m.levels > 0 ? "up" : "") + "'>" + (m.levels == null ? "" : m.levels > 0 ? "+" + m.levels : "–") + "</td></tr>";
        if (open) { html += "<tr class='trend' " + attrs + "><td colspan='7'>" + trendHtml(s, m, mid, att) + "</td></tr>"; }
      });
      html += "</tbody></table><div class='nomatch'" + (shown ? " style='display:none'" : "") + ">No members match.</div>";
      // Say where "+Lv" starts counting when it isn't the reset itself (times shown in local time, like the reset).
      if (start && s.day.from < mid - 30 * 60000) { html += "<div class='st'>+Lv counts from " + clock(s.day.from) + ", the last time the family list was seen before the " + clock(mid) + " reset.</div>"; }
      else if (start && s.day.from > mid + 30 * 60000) { html += "<div class='st'>+Lv counts from " + clock(s.day.from) + ", when the family list was first opened after the " + clock(mid) + " reset.</div>"; }
    }
    var ws = warStatus(s);
    html += "<div class='st " + st[0] + "'>" + st[1] + "</div><div class='st " + ws[0] + "'>" + ws[1] + "</div>"
      + (lvError ? "<div class='st bad'>Couldn't post a level milestone: " + esc(lvError) + ". Trying again in a few minutes.</div>" : "")
      + (apError ? "<div class='st bad'>Couldn't post an activity shout-out: " + esc(apError) + ". Trying again in a few minutes.</div>" : "")
      + Object.keys(fails).map(function (k) {
        return "<div class='st bad'>Couldn't post " + ({ streak: "a streak shout-out", famlv: "the family level-up", month: "the monthly awards", alerts: "a family alert", planner: "the war planner", recruits: "the recruit list", boost: "a boost reminder", boostfam: "the boost news", debrief: "the war debrief", attendance: "the war attendance", evening: "the evening reminder", newday: "the new day post", welcome: "a welcome", anniv: "an anniversary shout-out", almost: "the almost-there post", recruitalert: "the new-recruit alert", ranks: "the rank suggestions", record: "the new-record shout-out", version: "the update notes", autoattack: "an auto-attack note", gamecheck: "the game update alarm", overtake: "an honor rank post", rush: "the level-rush shout-out", donation: "a donation shout-out", autoboost: "an auto-renew note" }[k] || k)
          + ": " + esc(fails[k]) + ". Trying again in a few minutes.</div>";
      }).join("")
      + (s.webhook && s.gameCheck && Object.keys(s.gameCheck.broken || {}).length ? "<div class='st bad'>🚨 Not working since a game update: " + esc(Object.keys(s.gameCheck.broken).join(", ")) + ".</div>" : "")
      + (s.boardHook ? "<div class='st " + (boardError ? "bad" : "ok") + "'>" + (boardError ? "Couldn't update the leaderboard: " + esc(boardError) + "."
        : "🏆 Leaderboard " + (s.boardAt ? "updated " + clock(s.boardAt) : "goes up in a moment") + ".") + "</div>" : "")
      + "<div class='row'>"
      + (s.webhook && last ? "<button type='button' data-send" + (sending ? " disabled" : "") + ">" + (s.sentDay === dayKey(dayStart(Date.now()) - 1) ? "Send report again" : "Send report now") + "</button>" : "")
      + "<button type='button' data-setup>" + (showSetup ? "Hide Discord settings" : "Discord settings") + "</button>"
      + "<button type='button' data-extras>" + (showExtras ? "Hide extras" : "✨ Extras") + "</button></div>"
      + (showExtras ? extrasHtml(s) : "");
    if (showSetup) {
      html += "<div class='setup'>Only one leader needs these. Each Discord channel gets its own webhook: open the channel's settings (gear icon) → <b>Integrations</b> → <b>Webhooks</b> → <b>New Webhook</b> → <b>Copy Webhook URL</b>, and paste it below."
        + "<div class='row'><button type='button' data-backup>Download backup</button><button type='button' data-restore>Restore backup</button></div>"
        + backupHtml(s)
        + (s.webhook && s.gameCheck ? "<div style='font-size:11.5px;color:var(--muted);margin-top:4px'>🔧 Game update check, " + clock(s.gameCheck.at) + ": " + (Object.keys(s.gameCheck.broken || {}).length ? "some tools aren't working, see above." : "all tools found.") + "</div>" : "")
        + "<div style='font-size:11.5px;color:var(--muted);margin-top:4px'>The backup holds the webhooks, Discord links and history. Keep it private: anyone with it can post in your channels.</div>"
        + hookBlock("report", "Leadership chat: daily report, weekly summary (Mondays), join / leave / inactive alerts", s.webhook, s.webhook ? "<button type='button' data-weekly" + (sending ? " disabled" : "") + ">Send weekly summary</button>" : "")
        + hookBlock("board", "Leaderboard (one message, kept up to date, with family level)", s.boardHook, "")
        + hookBlock("level", "Family chat: level milestones, 500 / 1,000 shout-outs, 100+ streaks, donations of 500+ gold, family level-ups, monthly awards", s.lvHook,
          (last ? "<button type='button' data-links>Link members to Discord (" + members(last.fam).filter(function (m) { return s.links && s.links[m.id]; }).length + "/" + last.fam.members.length + ")</button>" : "")
          + (s.lvHook && last ? "<button type='button' data-awards>Send awards so far</button>" : "")
          + (s.lvHook ? "<button type='button' data-overtoggle title='A new family #1, someone passing 3 or more members at once, or a first time in the top 100, 50, 25, 10 or 3 of the whole game. Without pings, and besides a new #1 at most 3 a day.'>Honor rank posts: " + (s.overtakes === false ? "off" : "on") + "</button>" : ""))
        + (showLinks && last ? linkBlock(s) : "")
        + hookBlock("panel", "Family Panel channel: the members' panel change notes, with a picture (pings the role below, if set)", s.panelHook, "")
        + hookBlock("war", "War alerts", s.warHook, "")
        + (s.warHook ? "<div style='margin-top:10px'><b>Role to ping</b> on new wars and reminders (leave empty for no ping)"
          + "<div style='font-size:11.5px;color:var(--muted)'>In Discord, type <b>\\@family</b> in any channel and send it. It shows as &lt;@&amp;123…&gt;; copy that and paste it here.</div>"
          + "<input type='text' data-role placeholder='&lt;@&amp;123456789012345678&gt;' value='" + esc(s.warRole ? "<@&" + s.warRole + ">" : "") + "' spellcheck='false' autocomplete='off'>"
          + "<div class='row' style='margin-top:0'><button type='button' class='go' data-saverole>Save role</button>"
          + (s.warRole ? "<button type='button' data-testrole>Send test ping</button>" : "") + "</div></div>" : "")
        + "</div>";
    }
    if (backupState === "prompt" && folder) { html += "<div class='st wait'>💾 Today's backup is waiting: the browser wants your OK for the backup folder. <button type='button' data-allowfolder>Allow</button></div>"; }
    html += "<div class='ver'>Activity v" + VERSION + " · day resets 00:00 UTC</div>";
    box.innerHTML = html;
    place(); tipTitles();
  }
  function redraw() { lastKey = ""; tick(); }

  // The panel redraws whenever a number changes (every few seconds in a busy family), and that cancels the browser's own
  // tooltips before they appear. So titles become data-tip and show in our own tooltip, which outlives the redraws.
  var tipBox = null, tipX = -1, tipY = -1, tipEl = null, tipTimer = 0, TIP_DELAY = 350;
  function tipTitles() {
    [].forEach.call(box.querySelectorAll("[title]"), function (el) { el.setAttribute("data-tip", el.getAttribute("title")); el.removeAttribute("title"); });
    showTip();
  }
  function showTip() {
    var hit = tipX < 0 || drag ? null : document.elementFromPoint(tipX, tipY), el = hit && hit.closest ? hit.closest("[data-tip]") : null;
    if (el && !(box && box.contains(el))) { el = null; }
    var text = el && el.getAttribute("data-tip");
    if (!text) { tipEl = null; clearTimeout(tipTimer); if (tipBox) { tipBox.style.display = "none"; } return; }
    var same = tipEl === text; // same tooltip after a redraw: keep it up without waiting again
    tipEl = text;
    if (!same || !tipBox || tipBox.style.display === "none") {
      clearTimeout(tipTimer);
      if (!same && tipBox) { tipBox.style.display = "none"; }
      tipTimer = setTimeout(function () { if (tipEl === text) { placeTip(text); } }, same ? 0 : TIP_DELAY);
      return;
    }
    placeTip(text);
  }
  function placeTip(text) {
    if (!tipBox || !document.body.contains(tipBox)) {
      tipBox = document.createElement("div");
      tipBox.setAttribute("data-syn-tip", "");
      tipBox.style.cssText = "position:fixed;z-index:2147483647;pointer-events:none;max-width:280px;padding:6px 9px;border-radius:6px;background:rgba(12,8,10,.95);color:#f4e7ea;"
        + "border:1px solid rgba(255,255,255,.18);font:12px/1.4 system-ui,sans-serif;white-space:pre-line;box-shadow:0 6px 18px rgba(0,0,0,.5)";
      document.body.appendChild(tipBox);
    }
    tipBox.textContent = text;
    tipBox.style.display = "block";
    var w = tipBox.offsetWidth, h = tipBox.offsetHeight;
    var x = Math.max(8, Math.min(tipX + 12, window.innerWidth - w - 8)), y = tipY + 20 + h > window.innerHeight - 8 ? tipY - h - 10 : tipY + 20;
    tipBox.style.left = x + "px"; tipBox.style.top = Math.max(8, y) + "px";
  }
  // War planner view: our strength, then every family within ±10 ranks, best targets first; families under attack at the bottom.
  // While an attack is planned: queue this family as the next one. Shows when that would be if it's later than the end of our battle.
  // ===== War with gear =====
  // Plays a war out with every fighter's real stats and gear, the way the game fights it (checked against our first war's
  // replay on 28 Nov 2026: it predicted the win and our 8 lost fighters): each side goes weakest first (by XP), two fighters
  // duel at a time and the winner keeps the health they have left, both sides throw their items, and every hired fitness
  // coach adds 2% starting health. For a scheduled war the fighters are the ones registered on each side (read fresh from
  // both families); for a family we might attack, everyone in both families. Fighters come one at a time from the game's
  // duel opponent request, like the duel scan; one it won't give (our own members) comes from our last war's replay.
  // The opponent request leaves out hired gang, so the other side's coaches and gang damage only count from a replay.
  // s.gear = {"war-ID" or "fam-ID": {at, pct, lost: [low, middle, high], ours, theirs, danger: {name, wins}, missing: [names], guess, foe}}.
  var GEAR_SIMS = 300, GEAR_STEP = 25, GEAR_KEEP = 10 * 60000, GEAR_COACH = 0.02, gearFighters = {}, gearSpareP = null, gearRun = null, gearErr = {};
  function warHealth(f, at) {
    var t = +at, n = (Array.isArray(f.gang) ? f.gang : []).filter(function (g) { return g && g.id === "coach" && Date.parse(g.endsAt) > t; }).length;
    return 1 + n * GEAR_COACH;
  }
  // The fighters of our last finished war, by id: they have their gang, and they stand in for members the game won't send.
  function gearSpare() {
    if (gearSpareP) { return gearSpareP; }
    var done = last ? warsOf(last.fam).filter(function (w) { return w.status === "finished"; }).sort(function (a, b) { return startOf(b) - startOf(a); })[0] : null;
    gearSpareP = (done ? warDetail(done.id) : Promise.resolve(null)).then(function (d) {
      var o = {}, rp = d && d.replay;
      if (rp) { (rp.attackers || []).concat(rp.defenders || []).forEach(function (f) { if (f && f.id != null) { o[String(f.id)] = f; } }); }
      return o;
    }, function () { gearSpareP = null; return {}; });
    return gearSpareP;
  }
  function gearFighter(kit, id, spare) {
    id = String(id);
    var c = gearFighters[id], me = duelMe(), old = spare[id];
    if (c && Date.now() - c.at < GEAR_KEEP) { return Promise.resolve(c.f); }
    if (me && String(me.id) === id) { gearFighters[id] = { f: me, at: Date.now() }; return Promise.resolve(me); }
    return client.fetchQuery(kit.opponent({ data: { id: +id } })).then(function (f) { return f && Array.isArray(f.combat) ? f : null; }, function () { return null; }).then(function (f) {
      if (f && !Array.isArray(f.gang) && old && Array.isArray(old.gang)) { f = Object.assign({}, f, { gang: old.gang }); }
      f = f || old || null;
      if (f) { gearFighters[id] = { f: f, at: Date.now() }; }
      return f;
    });
  }
  // A family's page, read fresh (who registered can change until the battle).
  function freshFamily(id) {
    if (/^\d+$/.test(String(id))) { id = +id; } // the game only takes a number (a button gives text)
    return familyOptions().then(function (fo) {
      if (!fo || !client) { throw new Error("open the Family tab once, then try again"); }
      return client.fetchQuery(Object.assign({}, fo({ view: "home", familyId: id, search: "", page: 0 }), { staleTime: 30000 }));
    }).then(function (d) { return d && (d.family || d); });
  }
  // Who fights on each side: {attack, ours: [ids], theirs: [ids], names: {id: name}, foe, at, guess (everyone counted, not sign-ups)}.
  // everyone: for a war just declared, before people register: all of ours who may fight in it (12 hours in the family when it
  // was declared) and all of theirs.
  function gearSides(kind, id, everyone) {
    var fam = last.fam, names = {}, s = load();
    members(fam).forEach(function (m) { names[m.id] = m.name; });
    var w = kind === "war" ? warsOf(fam).filter(function (x) { return String(x.id) === String(id); })[0] : null;
    if (kind === "war" && !w) { return Promise.reject(new Error("that war isn't in the family's list any more")); }
    var attack = !w || w.attackerId === fam.id, foeId = w ? (attack ? w.defenderId : w.attackerId) : id;
    return freshFamily(foeId).then(function (foe) {
      if (!foe || !Array.isArray(foe.members)) { throw new Error("their family page couldn't be loaded"); }
      var all = foe.members.map(function (m) { names[String(m.userId)] = m.name; return String(m.userId); });
      var sw = w && !everyone && (foe.scheduledWars || []).filter(function (x) { return String(x.id) === String(w.id); })[0];
      return {
        attack: attack, foe: foe.name || (w ? nameOf(attack ? w.defender : w.attacker) : "?"), names: names, guess: !sw,
        ours: w && !everyone ? (w.registeredUsers || []).map(String)
          : members(fam).filter(function (m) { return !w || couldFight(s, m, declaredAt(w)); }).map(function (m) { return m.id; }),
        theirs: sw && Array.isArray(sw.registeredUsers) ? sw.registeredUsers.map(String) : all,
        at: w ? Math.max(Date.now(), startOf(w)) : Date.now() + WAR_PREP_HOURS * HOUR
      };
    });
  }
  // Plays the war out n times from game number `from`, adding to acc: {n, wins, lost: [our fighters lost per war], foeWins: {id: rounds won}}.
  function gearPlay(kit, ours, theirs, attack, at, from, n, acc) {
    var byXp = function (a) { return a.map(function (f) { return fighterData(f); }).sort(function (x, y) { return (+x.xp || 0) - (+y.xp || 0); }); };
    var us = byXp(ours), them = byXp(theirs), hp = {}, mine = {}, when = new Date(at);
    us.concat(them).forEach(function (f) { var h = warHealth(f, at); if (h !== 1) { hp[String(f.id)] = h; } });
    us.forEach(function (f) { mine[String(f.id)] = true; });
    acc = acc || { n: 0, wins: 0, lost: [], foeWins: {} };
    for (var i = from; i < from + n; i++) {
      var ev, lost = 0, won = false;
      try { ev = kit.fight({ aggressors: attack ? us : them, targets: attack ? them : us, rnd: new kit.Rnd(i * 7919 + 17), useConsumables: true, at: when, initialHealth: hp, maxTurnsPerRound: 1000 }); }
      catch (e) { acc.n++; acc.lost.push(us.length); continue; } // past the game's turn limit: counted as lost
      ev.forEach(function (e) {
        if (e.type === "character_died" && mine[String(e.id)]) { lost++; }
        else if (e.type === "round_result" && !mine[String(e.winner)]) { acc.foeWins[e.winner] = (acc.foeWins[e.winner] || 0) + 1; }
        else if (e.type === "fight_result") { won = (e.winners || []).some(function (x) { return mine[String(x)]; }); }
      });
      acc.n++; acc.lost.push(lost); if (won) { acc.wins++; }
    }
    return acc;
  }
  function gearSummary(acc, names) {
    var l = acc.lost.slice().sort(function (a, b) { return a - b; }), q = function (p) { return l[Math.min(l.length - 1, Math.floor(l.length * p))]; };
    var top = Object.keys(acc.foeWins).sort(function (a, b) { return acc.foeWins[b] - acc.foeWins[a]; })[0];
    return { pct: Math.round(acc.wins / acc.n * 100), lost: [q(0.1), q(0.5), q(0.9)], danger: top ? { name: names[String(top)] || "#" + top, wins: Math.round(acc.foeWins[top] / acc.n * 10) / 10 } : null };
  }
  // Works a war out with gear and saves it as s.gear[key]; resolves with that record, or rejects with why it couldn't.
  // Checks run one after another (gearQueue), whether from a button or a war alert. step(text) tells how far it is.
  var gearQueue = Promise.resolve();
  function gearCheck(kind, id, everyone, step) {
    var run = gearQueue.then(function () { return gearWork(kind, id, everyone, step || function () {}); });
    gearQueue = run.catch(function () {});
    return run;
  }
  function gearWork(kind, id, everyone, step) {
    var key = kind + "-" + id + (everyone ? "-all" : ""), kit, sides;
    if (!last || !client) { return Promise.reject(new Error("the game's data isn't loaded")); }
    step("Loading the game's fight code…");
    return duelTools().then(function (k) { kit = k; step("Reading who fights…"); return gearSides(kind, id, everyone); }).then(function (x) {
      sides = x;
      return gearSpare();
    }).then(function (spare) {
      var ids = sides.ours.concat(sides.theirs), got = {}, i = 0;
      function next() {
        if (i >= ids.length) { return Promise.resolve(got); }
        var one = ids[i++], cached = gearFighters[one] && Date.now() - gearFighters[one].at < GEAR_KEEP;
        step("Loading fighter " + i + " of " + ids.length + ": " + (sides.names[one] || "#" + one));
        return (i > 1 && !cached ? wait(SCAN_GAP) : Promise.resolve()).then(function () { return gearFighter(kit, one, spare); })
          .then(function (f) { if (f) { got[one] = f; } }).then(next);
      }
      return next();
    }).then(function (got) {
      var pick = function (a) { return a.filter(function (x) { return got[x]; }).map(function (x) { return got[x]; }); };
      var ours = pick(sides.ours), theirs = pick(sides.theirs), missing = sides.ours.concat(sides.theirs).filter(function (x) { return !got[x]; }).map(function (x) { return sides.names[x] || "#" + x; });
      if (!ours.length || !theirs.length) { throw new Error(!sides.ours.length ? "nobody of ours is registered yet" : !sides.theirs.length ? "nobody of theirs is registered yet" : "the fighters couldn't be loaded"); }
      return new Promise(function (done) {
        var acc = null, from = 0;
        (function more() {
          acc = gearPlay(kit, ours, theirs, sides.attack, sides.at, from, GEAR_STEP, acc); from += GEAR_STEP;
          step("Playing the war out… " + Math.round(Math.min(1, from / GEAR_SIMS) * 100) + "%");
          if (from < GEAR_SIMS) { setTimeout(more, 0); } else { done(acc); }
        })();
      }).then(function (acc) {
        var s = load(), r = gearSummary(acc, sides.names), now = Date.now();
        s.gear = s.gear || {};
        Object.keys(s.gear).forEach(function (k) { if (now - s.gear[k].at > 3 * DAY) { delete s.gear[k]; } });
        s.gear[key] = { at: now, pct: r.pct, lost: r.lost, danger: r.danger, ours: ours.length, theirs: theirs.length, missing: missing, guess: sides.guess, foe: sides.foe };
        save(s);
        return s.gear[key];
      });
    });
  }
  function runGear(kind, id) {
    var key = kind + "-" + id;
    if (gearRun) { return; }
    gearRun = { key: key, step: "Waiting…" }; delete gearErr[key]; redraw();
    gearCheck(kind, id, false, function (t) { gearRun.step = t; redraw(); })
      .catch(function (e) { gearErr[key] = String(e && e.message || e); }).then(function () { gearRun = null; redraw(); });
  }
  // The gear check as a line for a war alert in Discord.
  function gearWords(g) {
    return rating(1, g.pct)[0] + " **" + g.pct + "% win chance with gear** · " + g.ours + " vs " + g.theirs + (g.guess ? " (if everyone registers)" : " registered")
      + " · we'd lose about " + g.lost[1] + (g.danger ? " · their danger: **" + md(g.danger.name) + "**" : "")
      + (g.missing && g.missing.length ? " · " + g.missing.length + " left out (no data)" : "");
  }
  // For a war alert: the gear check with a time limit. Resolves with {g} or {why}, never fails, so the alert always goes out.
  var GEAR_ALERT_WAIT = 4 * 60000;
  function gearForAlert(w, everyone) {
    return new Promise(function (done) {
      var t = setTimeout(function () { done({ why: "took too long" }); }, GEAR_ALERT_WAIT);
      gearCheck("war", w.id, everyone).then(function (g) { clearTimeout(t); done({ g: g }); }, function (e) { clearTimeout(t); done({ why: String(e && e.message || e) }); });
    });
  }
  // A war's result with gear, or the button to work it out.
  function gearHtml(s, kind, id, label) {
    var key = kind + "-" + id, g = s.gear && (s.gear[key] || s.gear[key + "-all"]), run = gearRun && gearRun.key === key; // -all: the new-war alert's check
    var btn = "<button type='button' class='inv' data-gear='" + esc(key) + "'" + (gearRun ? " disabled" : "") + " title='Loads every fighter with their gear and plays the war out " + GEAR_SIMS + " times, the way the game fights it'>" + (g ? "🔄 Again" : "🔍 " + label) + "</button>";
    if (run) { return " <span class='idle'>" + esc(gearRun.step) + "</span>"; }
    if (gearErr[key]) { return " " + btn + " <span class='bad'>Couldn't check: " + esc(gearErr[key]) + "</span>"; }
    if (!g) { return " " + btn; }
    var r = rating(1, g.pct), age = Math.round((Date.now() - g.at) / 60000);
    return "<div class='gear'>" + r[0] + " <b>" + g.pct + "%</b> with gear · " + g.ours + " vs " + g.theirs + (g.guess ? " (all of theirs)" : "")
      + " · we'd lose about <b>" + g.lost[1] + "</b>" + (g.lost[0] !== g.lost[2] ? " (" + g.lost[0] + "–" + g.lost[2] + ")" : "")
      + (g.danger ? " · their danger: <b>" + esc(g.danger.name) + "</b> (~" + g.danger.wins + " duels won)" : "")
      + " · <span class='idle'>" + (age < 1 ? "just now" : age < 60 ? age + "m ago" : clock(g.at)) + "</span>"
      + (g.missing && g.missing.length ? " · <span class='idle' title='" + esc(g.missing.join(", ")) + "'>" + g.missing.length + " couldn't be loaded</span>" : "") + " " + btn + "</div>";
  }
  function plannerHtml(s) {
    var sc = s.scan, us = summary(last.fam), h = "";
    h += "<div class='stats' style='grid-template-columns:repeat(3,1fr)'>"
      + "<div class='stat'><b>" + us.strength.toLocaleString("en-US") + "</b><span>our strength</span></div>"
      + "<div class='stat'><b>" + us.avg + "</b><span>avg member level</span></div>"
      + "<div class='stat'><b>" + (sc ? "#" + sc.own : "–") + "</b><span>our rank" + (sc ? " (can attack " + Math.max(1, sc.own - WINDOW) + "–" + (sc.own + WINDOW) + ")" : "") + "</span></div></div>";
    var ours = warsOf(last.fam).filter(function (w) { return w.status === "preparing" && w.attackerId === last.fam.id; });
    if (ours.length) { h += "<div class='st wait'>We already have an attack planned on " + esc(nameOf(ours[0].defender)) + (startOf(ours[0]) > Date.now() ? ": battle " + inTime(startOf(ours[0])) : "") + ". The game allows one attack at a time.</div>"; }
    var planned = warsOf(last.fam).filter(function (w) { return w.status === "preparing"; }).sort(function (a, b) { return startOf(a) - startOf(b); });
    if (planned.length) {
      h += "<div class='gearbox'><b>Our wars</b>" + planned.map(function (w) {
        var attack = w.attackerId === last.fam.id;
        return "<div class='gw'>" + (attack ? "⚔️ Attack on " : "🛡️ Defence against ") + "<b>" + esc(nameOf(attack ? w.defender : w.attacker)) + "</b> · battle " + inTime(startOf(w))
          + " · " + (w.registeredUsers || []).length + " of ours registered" + gearHtml(s, "war", w.id, "Check with gear") + "</div>";
      }).join("") + "</div>";
    }
    var mayDeclare = canDeclare(last.fam.private);
    if (scanning && scanning.running) { h += "<div class='st wait'>" + esc(scanning.step) + "</div>"; }
    else if (scanning && scanning.error) { h += "<div class='st bad'>Scan failed: " + esc(scanning.error) + ".</div>"; }
    // Buttons above the list, so nothing needs scrolling down.
    h += "<div class='row'><button type='button' class='go' data-scan" + (scanning && scanning.running ? " disabled" : "") + ">" + (sc ? "Scan again" : "Scan targets") + "</button>"
      + (sc && s.webhook && !MEMBER ? "<button type='button' data-postplan>Post to leadership chat</button>" : "")
      + (sc ? "<span class='idle'>Scanned " + clock(sc.at) + (Date.now() - sc.at > 3600000 ? " (over an hour ago, scan again before deciding)" : "") + "</span>" : "") + "</div>";
    if (sc) {
      var v = planView(s), every = targets(s), all = every.filter(function (t) { return !t.locked; }), ready = all.filter(function (t) { return !t.busy; }).length, rows = plannerRows(s);
      h += "<div class='row filters'><span class='seg'>" + [["all", "All", all.length], ["ready", "Ready", ready], ["busy", "Not ready", all.length - ready]].map(function (o) {
        return "<button type='button' data-pshow='" + o[0] + "' class='" + (v.show === o[0] ? "on" : "") + "'>" + o[1] + " (" + o[2] + ")</button>";
      }).join("") + "</span><span class='seg'>" + [["best", "Best target"], ["win", "Win %"], ["free", "Free soonest"]].map(function (o) {
        return "<button type='button' data-psort='" + o[0] + "' class='" + (v.sort === o[0] ? "on" : "") + "'>" + o[1] + "</button>";
      }).join("") + "</span></div>";
      h += "<table><thead><tr><th>#</th><th>Family</th><th>Lv</th><th title='Members'>Mem</th><th title='Average member level'>Avg</th><th title='Average level of their top 5'>Top 5</th><th>Honor</th>"
        + "<th title='Win chance. A rough guess from levels until " + LEARN_MIN + " of our wars are logged, then learned from our results.'>Win %</th></tr></thead><tbody>";
      if (!rows.length) { h += "<tr><td colspan='8' style='text-align:center'>No families " + (v.show === "ready" ? "ready to attack right now." : v.show === "busy" ? "under attack right now." : "found in our window.") + "</td></tr>"; }
      rows.forEach(function (t) {
        var c = t.ratio ? chance(s, t.ratio) : null, r = t.ratio ? rating(t.ratio, c) : ["⚪", "?"];
        var by = (t.attackedBy || []).join(", "), on = (t.attackingOn || []).join(", ");
        var byText = by && by !== "?" ? " by " + esc(by) : "";
        h += "<tr" + (t.busy ? " class='off'" : "") + "><td>" + t.rank + "</td><td><span>" + esc(t.name) + "</span>"
          + (t.busy ? " <span class='idle' title='Already under attack" + byText + ": it can&#39;t be attacked until that battle is fought'>under attack" + byText + "</span>"
            + (t.freeAt ? " <span class='free'>⏳ free " + inTime(t.freeAt) + "</span>" : "")
            : t.attacked ? " <span class='free now'>✅ free since " + clock(t.freeAt) + "</span>"
            : t.attacking ? " <span class='idle'>attacking" + (on && on !== "?" ? " " + esc(on) : "") + "</span>" : "")          + (!mayDeclare || ours.length || t.busy ? "" : " <button type='button' class='inv' data-attacknow='" + esc(t.id) + "'" + (attackBusy ? " disabled" : "") + ">⚔️ Attack now</button>")
          + gearHtml(s, "fam", t.id, "Gear") + "</td>"
          + "<td>" + (t.level || "?") + "</td><td>" + (t.members || "?") + "</td><td>" + (t.sum ? t.sum.avg : "?") + "</td><td>" + (t.sum ? t.sum.top5 : "?") + "</td>"
          + "<td>" + (t.honor || 0).toLocaleString("en-US") + "</td><td title='Their strength " + (t.sum ? t.sum.strength.toLocaleString("en-US") : "?") + (t.ratio ? ", we are " + t.ratio.toFixed(2) + "× as strong" : "") + "'>" + r[0] + " "
          + (c != null ? (learned(s) ? "" : "~") + c + "%" : "?") + "</td></tr>";
      });
      h += "</tbody></table>" + lockedHtml(every) + "<div class='st'>"
        + "🟢 65%+ · 🟡 40–65% · 🔴 under 40%. "
        + "Strength counts every member by level, since who registers isn't known. 🔍 Gear plays the war out with everyone's real gear instead, weakest fighters first like the game. "
        + (learned(s) ? "Percentages are learned from " + lessonsNote(s) + "." : "~ = rough guess from levels (1.3× stronger ≈ 63%, 2× ≈ 80%) until " + LEARN_MIN + " of our wars are logged (" + (s.warLog || []).length + " so far), then learned from our results.") + "</div>";
    } else if (!scanning) {
      h += "<div class='st'>Scan the families ranked up to " + WINDOW + " places above and below us to see who we can attack and how strong they are. It loads about 20 family pages, one after another (takes ~20 seconds).</div>";
    }
    return h;
  }
  // One field per member for their Discord account, so milestone posts can ping them.
  function linkBlock(s) {
    var list = members(last.fam).sort(function (a, b) { return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1; });
    return "<div class='links'><div style='font-size:11.5px;color:var(--muted);margin-bottom:6px'>For each member, in Discord type <b>\\@</b> and their Discord name, then send it."
      + " Discord shows it as &lt;@123…&gt;. Copy that and paste it next to their game name. Leave empty for no ping.</div>"
      + list.map(function (m) {
        var uid = s.links && s.links[m.id];
        return "<div class='lk'><span>" + esc(m.name) + "</span><input type='text' data-link='" + esc(m.id) + "' data-name='" + esc(m.name) + "' placeholder='&lt;@123456789012345678&gt;' value='"
          + (uid ? "&lt;@" + uid + "&gt;" : "") + "' spellcheck='false' autocomplete='off'>"
          + (uid ? "<button type='button' data-testlink='" + esc(m.id) + "' title='Post a test milestone that pings this person'>Test</button>" : "<span></span>") + "</div>";
      }).join("")
      + "<div class='row'><button type='button' class='go' data-savelinks>Save links</button><button type='button' data-links>Cancel</button></div></div>";
  }
  function hookBlock(kind, title, url, extra) {
    return "<div style='margin-top:10px'><b>" + title + "</b>"
      + "<input type='text' data-hook='" + kind + "' placeholder='https://discord.com/api/webhooks/…' value='" + esc(url || "") + "' spellcheck='false' autocomplete='off'>"
      + "<div class='row' style='margin-top:0'><button type='button' class='go' data-save='" + kind + "'>Save</button>"
      + (url ? "<button type='button' data-test='" + kind + "'>Send test</button><button type='button' data-forget='" + kind + "'>Disconnect</button>" : "") + extra + "</div></div>";
  }
  function span(ms) {
    var m = Math.max(0, Math.round(ms / 60000));
    return (m >= 60 ? Math.floor(m / 60) + "h " : "") + (m % 60) + "m";
  }
  function warStatus(s) {
    if (!s.warHook) { return ["", "War alerts are off on this PC."]; }
    if (warError) { return ["bad", "Couldn't post a war alert: " + esc(warError) + ". Trying again in a few minutes."]; }
    var n = nextWar();
    if (!n) { return ["ok", "⚔️ War alerts on · no battle scheduled."]; }
    return ["ok", "⚔️ War alerts on · next battle: " + (n.side.attack ? "our attack on " : "defense against ") + esc(nameOf(n.side.attack ? n.w.defender : n.w.attacker))
      + " in " + span(startOf(n.w) - Date.now()) + "."];
  }

  // Drag the panel by its top row. The spot is remembered; double-click the top row to send it back to the corner.
  var drag = null, pos = load().pos || null, SNAP = 40, DRAG_MIN = 5, posChecked = false;
  // Docking: every part of the game is sized in vh and centred, with a stage of 132.8vh wide. When the side space fits the
  // panel, it fills the right edge at full height and the game's root gets narrower, so the game re-centres beside it.
  // The transform makes the game's own fixed elements (and its toasts) follow its narrower root. Too little room: the panel floats.
  var STAGE_VH = 1.328, DOCK_MIN = 380, DOCK_MAX = 520, COMPACT = 420, MIN_BAR = 190, dockStyle = null, dockNow = 0;
  // Only the game's own root is narrowed, marked here: other things added to the page (the Mission Reader, extensions) keep their
  // size. It's the tallest top-level block without an id.
  function markGameRoot() {
    var cur = document.querySelector("body > [data-syn-root]");
    if (cur) { return; }
    var all = [].slice.call(document.querySelectorAll("body > div:not([id]):not([data-portal]):not([data-syn-tip])"));
    all.sort(function (a, b) { return b.offsetHeight - a.offsetHeight; });
    if (all[0]) { all[0].setAttribute("data-syn-root", ""); }
  }
  var readerStyle = null;
  function setDock(w) {
    if (w) { markGameRoot(); }
    // The Mission Reader bookmark's own panel would only cover the game: Personal shows the same thing while this panel is open.
    if (!readerStyle) { readerStyle = document.createElement("style"); document.head.appendChild(readerStyle); }
    var hide = box ? "#mr-reader-panel{display:none!important}" : "";
    if (readerStyle.textContent !== hide) { readerStyle.textContent = hide; }
    if (w === dockNow) { return; }
    dockNow = w;
    if (!dockStyle) { dockStyle = document.createElement("style"); document.head.appendChild(dockStyle); }
    // The transform also makes the game's fixed bits (like its contact line at the bottom) count as page content, so the page
    // could scroll a little: the mouse wheel moved the whole game, and the scrollbar coming and going when a dialog locks
    // scrolling (equipping a stack of TNT) made the game jump sideways. The page itself never scrolls while docked.
    // --screen-w is the game's own "visible width" (100vw by default). Since its 30 Nov 2026 update the gang war map's
    // navigation (the small map that switches regions) is pinned to the visible right edge with it, so the docked game
    // gets its narrower width; the game's dialogs size themselves by it too.
    dockStyle.textContent = !w ? "" : "body > [data-syn-root]{width:calc(100% - " + w + "px)!important;transform:translateX(0);--screen-w:calc(100vw - " + w + "px)!important}"
      + "html,body{overflow:hidden!important}"
      + ".mantine-Modal-inner{width:calc(100% - " + w + "px)!important;padding-inline:0!important}" // its side padding is 5% of the whole window, which pushed wide dialogs under the panel
      // Since the 16:9 update (29 Nov 2026) the game keeps a full-height column at its right edge for the "Play on" and Discord
      // buttons, made for the extra side space of a wide screen. In the narrower docked game it lies over the right part of the
      // stage: its empty middle swallowed clicks there (the member list's arrows) and its buttons covered game parts (the gang war
      // map's down arrow). While docked it's hidden; the HUD keeps its own Discord button, and closing the panel brings it back.
      // Matched by the column's own spot (top right, 1.66vh from the edge), so other fixed parts of the game are left alone.
      + "body > [data-syn-root] .mantine-Stack-root:is([style*='position:fixed'],[style*='position: fixed']):is([style*='right:1.66vh'],[style*='right: 1.66vh']){display:none!important}";
    if (w) { unscroll(); }
    slideGangMap();
  }
  // The gang war map (zoomed in) is drawn 16:9 wide and centred, and the game only lets it scroll as far as a 16:9 screen needs,
  // so in the narrower docked game its outer left and right edges could never be reached. The map's camera is the game's
  // <g data-map-camera transform="translate(x y)">, kept within [-400 + C, -C] (C: the extra width each side, from the viewBox).
  // While docked, a CSS transform (which wins over the attribute) stretches that range to what the visible part needs: the map
  // keeps its size, the left/right arrows land on its edges, dragging moves it a bit faster. Zoomed out ("Fit map") is left alone.
  var mapObs = null;
  function slideGangMap() {
    var cam = document.querySelector("body > [data-syn-root] g[data-map-camera]"), root = document.querySelector("body > [data-syn-root]");
    if (!cam) { return; }
    var m = /^translate\(\s*(-?[\d.]+)[\s,]+(-?[\d.]+)\s*\)$/.exec(cam.getAttribute("transform") || ""), svg = cam.ownerSVGElement;
    var vb = svg && svg.viewBox && svg.viewBox.baseVal, C = vb ? -vb.x : 0, t = "";
    if (dockNow && m && root && vb && C > 1 && vb.width > 0) {
      var r = svg.getBoundingClientRect(), rr = root.getBoundingClientRect(), unit = r.width / vb.width;
      var half = (Math.min(r.right, rr.right) - Math.max(r.left, rr.left)) / 2 / unit; // half the visible width, in map units, around x = 400
      var lo = -400 + C, hi = -C, x = +m[1];
      var effHi = Math.min(0, Math.max(hi, 400 - half)), effLo = Math.max(-400, Math.min(lo, half - 800));
      if (hi > lo && unit > 0 && x >= lo - 0.5 && x <= hi + 0.5) {
        var ex = effLo + (Math.min(hi, Math.max(lo, x)) - lo) / (hi - lo) * (effHi - effLo);
        if (Math.abs(ex - x) > 0.5) { t = "translate(" + ex.toFixed(2) + "px, " + m[2] + "px)"; }
      }
    }
    if (cam.style.transform !== t) { cam.style.transform = t; }
  }
  function watchGangMap() {
    if (mapObs || !document.body) { return; }
    mapObs = new MutationObserver(slideGangMap); // runs right after the game's change, before the screen is drawn: no jump
    mapObs.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["transform", "viewBox"] });
  }
  watchGangMap();
  function unscroll() { if (dockNow && (window.scrollX || window.scrollY)) { window.scrollTo(0, 0); } }
  window.addEventListener("scroll", unscroll, { passive: true });
  function wouldDock() { return !pos && window.innerWidth - window.innerHeight * STAGE_VH >= DOCK_MIN; }
  function place() {
    if (!box) { setDock(0); return; }
    if (box.classList.contains("xmas")) { box.style.setProperty("--xh", box.clientHeight + 20 + "px"); } // how far the snow falls
    var W = window.innerWidth, free = W - window.innerHeight * STAGE_VH, min = box.classList.contains("min");
    // A spot saved at the right edge (older versions also saved one on a plain click) counts as docked.
    if (pos && !posChecked && !min && !drag) {
      posChecked = true; box.style.width = "";
      if (pos.x + box.offsetWidth >= W - SNAP) { pos = null; savePos(); }
    }
    var dock = !pos && !min && free >= DOCK_MIN ? Math.min(Math.floor(free), DOCK_MAX) : 0;
    setDock(dock);
    box.classList.toggle("dock", !!dock);
    box.style.width = dock ? dock + "px" : "";
    box.style.maxWidth = min && !pos && free / 2 - 18 >= MIN_BAR ? Math.floor(free / 2) - 18 + "px" : ""; // in the game's side space when it fits
    box.classList.toggle("compact", !min && box.offsetWidth < COMPACT);
    if (!pos) { box.style.left = ""; box.style.top = ""; box.style.right = ""; return; }
    var x = Math.min(Math.max(0, pos.x), Math.max(0, window.innerWidth - box.offsetWidth));
    var y = Math.min(Math.max(0, pos.y), Math.max(0, window.innerHeight - box.offsetHeight));
    box.style.left = x + "px"; box.style.top = y + "px"; box.style.right = "auto";
  }
  function savePos() { var s = load(); s.pos = pos; save(s); }
  function onDown(ev) {
    if (ev.button !== 0 || !ev.target.closest(".top") || ev.target.closest("button")) { return; }
    var rect = box.getBoundingClientRect();
    drag = { dx: ev.clientX - rect.left, dy: ev.clientY - rect.top, sx: ev.clientX, sy: ev.clientY, moved: false };
    box.setPointerCapture(ev.pointerId);
    box.classList.add("dragging");
    ev.preventDefault();
  }
  function onMove(ev) {
    if (!drag) { return; }
    if (!drag.moved && Math.abs(ev.clientX - drag.sx) + Math.abs(ev.clientY - drag.sy) < DRAG_MIN) { return; } // a plain click on the top row is not a drag
    drag.moved = true;
    pos = { x: ev.clientX - drag.dx, y: ev.clientY - drag.dy };
    place();
  }
  function onUp() {
    if (!drag) { return; }
    var moved = drag.moved;
    drag = null;
    box.classList.remove("dragging");
    if (!moved) { return; }
    var rect = box.getBoundingClientRect();
    // Dropped on the right edge: snap back to the dock.
    pos = rect.right >= window.innerWidth - SNAP ? null : { x: Math.round(rect.left), y: Math.round(rect.top) };
    savePos(); place();
  }
  function onDbl(ev) {
    if (!ev.target.closest(".top") || ev.target.closest("button")) { return; }
    pos = null; savePos(); place();
  }

  // The recruit level filters are number fields; they're saved when the field changes (Enter, or clicking elsewhere).
  // Live updates that mustn't wait for a redraw: the volume while dragging, the member search while typing.
  function onInput(ev) {
    var t = ev.target;
    if (t.hasAttribute("data-volslider")) {
      setVolume(+t.value);
      var vv = box.querySelector(".vv"); if (vv) { vv.textContent = volume ? volume + "%" : "Off"; }
      return;
    }
    if (MEMBER) { return; }
    if (t.hasAttribute("data-fxvol")) { if (fxMaster) { fxMaster.gain.value = fxGain(+t.value); } return; }
    if (t.hasAttribute("data-msearch")) { memberQuery = t.value; applyMemberFilter(); }
  }
  function onChange(ev) {
    var t = ev.target, k = t && t.getAttribute && t.getAttribute("data-rf");
    if (t && t.hasAttribute && t.hasAttribute("data-volslider")) { var sv = load(); sv.volume = +t.value; save(sv); setVolume(sv.volume); t.blur(); redraw(); return; }
    if (MEMBER) { return; }
    if (t && t.hasAttribute && t.hasAttribute("data-fxvol")) { var sf = load(); sf.fxVol = +t.value; save(sf); if (fxMaster) { fxMaster.gain.value = fxGain(sf.fxVol); } t.blur(); fxSound("ping", true); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-voicecall")) { var sc = load(); sc.voiceCall = t.value.trim(); save(sc); t.blur(); speakNice(say("vGreet", { part: "evening", name: spokenName(fxMe().name) }), true); redraw(); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-voicepick")) { var sp = load(); sp.voiceName = t.value; save(sp); speak(say("vGreet", { part: "evening", name: spokenName(fxMe().name) }), true); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-voicevol")) { var sq = load(); sq.voiceVol = +t.value; save(sq); t.blur(); speakNice("Volume set.", true); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-elkey")) { var se = load(), pasted = t.value.trim(); t.value = ""; t.blur(); if (pasted) { se.elKey = pasted; save(se); elPausedUntil = 0; elListNote = ""; elListTried = true; elSetNote(""); elLoadVoices(); redraw(); } return; }
    if (t && t.hasAttribute && t.hasAttribute("data-elvoice")) { var sw = load(); sw.elVoice = t.value; save(sw); elPausedUntil = 0; elSetNote(""); elPreview(t.value); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-elcap")) { var sl = load(); sl.elCap = Math.max(0, parseInt(t.value, 10) || 0); save(sl); t.blur(); redraw(); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-ra")) { var s0 = load(); s0.recruitAlertMin = Math.max(0, parseInt(t.value, 10) || 0); save(s0); t.blur(); redraw(); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-rmsg")) { var sm = load(), txt = t.value.trim(); if (txt && txt !== RMSG_DEFAULT) { sm.recruitMsg = txt; } else { delete sm.recruitMsg; } save(sm); t.blur(); redraw(); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-dmsg")) { var sq = load(), dt = t.value.trim(); if (dt && dt !== DMSG_DEFAULT) { sq.dcMsg = dt; } else { delete sq.dcMsg; } save(sq); t.blur(); redraw(); return; }
    if (t && t.hasAttribute && t.hasAttribute("data-rdisc")) { var sd = load(), link = t.value.trim(); if (link) { sd.recruitDiscord = link; } else { delete sd.recruitDiscord; } save(sd); t.blur(); redraw(); return; }
    if (!k) { return; }
    var s = load(), rf = recruitFilter(s);
    rf[k] = Math.max(0, parseInt(t.value, 10) || 0);
    s.recruitFilter = rf; save(s); t.blur(); redraw();
  }
  function onClick(ev) {
    var a = ev.target.closest("a[href^='/game/']");
    if (a && !ev.ctrlKey && !ev.metaKey && !ev.shiftKey && ev.button === 0) { ev.preventDefault(); gameNavigate(a.getAttribute("href")); return; }
    var t = ev.target.closest("button"), s = load();
    if (!t) {
      var row = !a && ev.target.closest("tr[data-mid]");
      if (row) { var mid = row.getAttribute("data-mid"); trendId = trendId === mid ? "" : mid; redraw(); }
      return;
    }
    if (t.hasAttribute("data-close")) { closed = true; if (box) { box.remove(); box = null; } setDock(0); tipX = -1; showTip(); return; }
    if (t.hasAttribute("data-min")) { s.min = !s.min; save(s); redraw(); return; }
    if (t.hasAttribute("data-polshare")) { var on = t.getAttribute("data-polshare") === "on"; policeShareSet(null, function (x) { x.off = !on; if (on) { x.sentAt = 0; x.tryAt = 0; } }); redraw(); return; }
    if (t.hasAttribute("data-polshow")) { var pk = t.getAttribute("data-polshow"); s.policeHide = s.policeHide || {}; s.policeHide[pk] = !s.policeHide[pk]; save(s); redraw(); return; }
    if (t.hasAttribute("data-polopen")) { s.policeOpen = !s.policeOpen; save(s); redraw(); return; }
    if (t.hasAttribute("data-xsnow")) { s.xmasSnow = s.xmasSnow === false; save(s); redraw(); return; }
    if (t.hasAttribute("data-xcard")) { s.xmasCard = new Date().toDateString(); save(s); redraw(); return; }
    if (t.hasAttribute("data-vol")) { showVol = !showVol; redraw(); return; }
    if (t.hasAttribute("data-mqmode")) { setMqMode(t.getAttribute("data-mqmode")); redraw(); return; }
    if (t.hasAttribute("data-ptab")) { personalTab = t.getAttribute("data-ptab"); redraw(); return; }
    if (t.hasAttribute("data-gangscan")) { runGangScan(); return; }
    if (t.hasAttribute("data-duelrange")) { duelRange = +t.getAttribute("data-duelrange"); redraw(); return; }
    if (t.hasAttribute("data-duelscan")) { runDuelScan(); return; }
    if (t.hasAttribute("data-duelfilter")) { duelFilter = +t.getAttribute("data-duelfilter"); redraw(); return; }
    if (t.hasAttribute("data-duelsort")) { duelSort = t.getAttribute("data-duelsort"); redraw(); return; }
    if (t.hasAttribute("data-dueladvice")) { runDuelAdvice(); return; }
    if (!MEMBER || warTabOk()) { // the war planner: the leader's panel, and Counselors in the Family Panel
      if (t.hasAttribute("data-scan")) { runScan(); return; }
      if (t.hasAttribute("data-attacknow")) { attackNow(t.getAttribute("data-attacknow")); return; }
      if (t.hasAttribute("data-gear")) { var gk = t.getAttribute("data-gear").split("-"); runGear(gk[0], gk.slice(1).join("-")); return; }
      if (t.hasAttribute("data-pshow") || t.hasAttribute("data-psort")) {
        var pv = planView(s);
        if (t.hasAttribute("data-pshow")) { pv.show = t.getAttribute("data-pshow"); } else { pv.sort = t.getAttribute("data-psort"); }
        s.planView = pv; save(s); redraw(); return;
      }
    }
    if (MEMBER) { return; } // the member edition has no other buttons
    if (t.hasAttribute("data-area")) { area = t.getAttribute("data-area"); redraw(); return; }
    if (t.hasAttribute("data-mfilter")) { memberFilter = t.getAttribute("data-mfilter"); redraw(); return; }
    if (t.hasAttribute("data-buyboost")) { buyBoost(t.getAttribute("data-buyboost")); return; }
    if (t.hasAttribute("data-duellearn")) { runDuelLearn(); return; }
    if (t.hasAttribute("data-away")) { setAway(t.getAttribute("data-away")); return; }
    if (t.hasAttribute("data-remind")) { sendRemind(); return; }
    if (t.hasAttribute("data-sort")) { s.sort = t.getAttribute("data-sort"); save(s); redraw(); return; }
    if (t.hasAttribute("data-setup")) { showSetup = !showSetup; redraw(); return; }
    if (t.hasAttribute("data-send")) { send(true); return; }
    // Settings buttons name which webhook they're for: "report" (s.webhook) or "war" (s.warHook).
    var kind = t.getAttribute("data-save") || t.getAttribute("data-test") || t.getAttribute("data-forget");
    var field = kind === "war" ? "warHook" : kind === "board" ? "boardHook" : kind === "level" ? "lvHook" : kind === "panel" ? "panelHook" : "webhook";
    if (t.hasAttribute("data-weekly")) { sendWeekly(true); return; }
    if (t.hasAttribute("data-awards")) { sendAwards(true); return; }
    if (t.hasAttribute("data-backup")) { downloadBackup(); return; }
    if (t.hasAttribute("data-pickfolder")) { chooseFolder(); return; }
    if (t.hasAttribute("data-allowfolder")) { allowFolder(); return; }
    if (t.hasAttribute("data-backupnow")) {
      if (backupState === "granted") { writeBackup().then(function () { redraw(); if (backupState === "granted") { alert("Backup saved."); } }); } else { allowFolder(); }
      return;
    }
    if (t.hasAttribute("data-restore")) { restoreBackup(); return; }
    if (t.hasAttribute("data-links")) { showLinks = !showLinks; redraw(); return; }
    if (t.hasAttribute("data-home")) { showPlanner = showRecruits = showRanks = showFams = false; redraw(); return; }
    if (t.hasAttribute("data-planner")) { showPlanner = true; showRecruits = showRanks = showFams = false; redraw(); return; }
    if (t.hasAttribute("data-fams")) { showFams = true; showPlanner = showRecruits = showRanks = false; redraw(); return; }
    if (t.hasAttribute("data-recruits")) { showRecruits = true; showPlanner = showRanks = showFams = false; redraw(); return; }
    if (t.hasAttribute("data-ranks")) { showRanks = true; showPlanner = showRecruits = showFams = false; redraw(); return; }
    if (t.hasAttribute("data-frload")) { runFamRank(s.famRankTop === 25 ? 25 : 10); return; }
    if (t.hasAttribute("data-frtop")) { s.famRankTop = +t.getAttribute("data-frtop") === 25 ? 25 : 10; save(s); redraw(); return; }
    if (t.hasAttribute("data-frsort")) { s.famRankSort = t.getAttribute("data-frsort"); save(s); redraw(); return; }
    if (t.hasAttribute("data-weakall")) { weakAll = !weakAll; redraw(); return; }
    if (t.hasAttribute("data-postranks")) { postRanks().then(function () { if (!fails.ranks) { alert("Posted to the leadership chat."); } }); return; }
    if (t.hasAttribute("data-rinv")) { var ri = recruitFilter(s); ri.inv = t.getAttribute("data-rinv"); s.recruitFilter = ri; save(s); redraw(); return; }
    if (t.hasAttribute("data-rsort")) { var rs = recruitFilter(s); rs.sort = t.getAttribute("data-rsort"); s.recruitFilter = rs; save(s); redraw(); return; }
    if (t.hasAttribute("data-introtoggle")) { s.intro = s.intro === false; save(s); redraw(); return; }
    if (t.hasAttribute("data-extras")) { showExtras = !showExtras; redraw(); return; }
    if (t.hasAttribute("data-fx")) {
      var fk = t.getAttribute("data-fx"), flip = function () { var n = load(); n.fx = n.fx || {}; n.fx[fk] = !fxOn(n, fk); save(n); redraw(); };
      if (/^pop/.test(fk) && !fxOn(s, fk)) { askPopups(flip); } else { flip(); }
      return;
    }
    if (t.hasAttribute("data-fxtest")) { fxTest(t.getAttribute("data-fxtest")); return; }
    if (t.hasAttribute("data-elremove")) { delete s.elKey; delete s.elVoices; delete s.elVoice; save(s); elPausedUntil = 0; elListNote = ""; elListTried = false; elSetNote(""); redraw(); return; }
    if (t.hasAttribute("data-overtoggle")) { s.overtakes = s.overtakes === false; save(s); redraw(); return; }
    if (t.hasAttribute("data-ratoggle")) { s.recruitAlert = s.recruitAlert === false; save(s); redraw(); return; }
    if (t.hasAttribute("data-rscan")) { runRecruitScan(); return; }
    if (t.hasAttribute("data-spec")) {
      var rf = recruitFilter(s), k = t.getAttribute("data-spec"), on = rf.specs.indexOf(k) >= 0;
      rf.specs = on ? rf.specs.filter(function (x) { return x !== k; }) : rf.specs.concat([k]);
      if (!rf.specs.length) { rf.specs = Object.keys(SPECS); } // never filter everyone out
      s.recruitFilter = rf; save(s); redraw(); return;
    }
    if (t.hasAttribute("data-copy")) { var nm = t.getAttribute("data-copy"); copyText(nm); copied = nm; redraw(); setTimeout(function () { if (copied === nm) { copied = ""; redraw(); } }, 2000); return; }
    if (t.hasAttribute("data-invite")) { inviteOne(t.getAttribute("data-invite")); return; }
    if (t.hasAttribute("data-rmsgsend")) { messageOne(t.getAttribute("data-rmsgsend")); return; }
    if (t.hasAttribute("data-rmsgopen")) { rmsgOpen = !rmsgOpen; redraw(); return; }
    if (t.hasAttribute("data-rmsgtest")) { var to = box && box.querySelector("[data-rmsgto]"); messageTest(to && to.value, false); return; }
    if (t.hasAttribute("data-rmsgreset")) { delete s.recruitMsg; save(s); redraw(); return; }
    if (t.hasAttribute("data-dmsgsend")) { askDiscord(t.getAttribute("data-dmsgsend")); return; }
    if (t.hasAttribute("data-dmsgopen")) { dmsgOpen = !dmsgOpen; redraw(); return; }
    if (t.hasAttribute("data-dmsgtest")) { var dto = box && box.querySelector("[data-dmsgto]"); messageTest(dto && dto.value, true); return; }
    if (t.hasAttribute("data-dmsgreset")) { delete s.dcMsg; save(s); redraw(); return; }
    if (t.hasAttribute("data-copyall")) { copyText(recruitList(s).map(function (p) { return p.name; }).join("\n")); alert("Copied " + recruitList(s).length + " names, one per line."); return; }
    if (t.hasAttribute("data-postrecruits")) { postRecruits().then(function () { if (!fails.recruits) { alert("Posted to the leadership chat."); } }); return; }
    if (t.hasAttribute("data-postplan")) {
      postPlanner().then(function () { if (!fails.planner) { alert("Posted to the leadership chat."); } });
      return;
    }
    if (t.hasAttribute("data-testlink")) {
      var member = last && members(last.fam).filter(function (m) { return m.id === t.getAttribute("data-testlink"); })[0];
      if (!member || !s.lvHook) { return; }
      var pinged = [], line = milestoneLine(s, member, Math.max(STEP, Math.floor(member.level / STEP) * STEP), pinged);
      sendNow(s.lvHook, { username: say("asFamily"), allowed_mentions: { parse: [], users: pinged },
        content: "🧪 **Test** (not real, just showing what the posts look like):\n" + line + "\n\n" + activityLine(s, member, 500, pinged) + "\n\n" + activityLine(s, member, 1000, pinged) + "\n\n" + say("rush3", { who: who(s, member, pinged), n: 3 }) })
        .then(function () { alert("Test sent. Check the family chat."); }, function (e) { alert("Couldn't send: " + (e && e.message || e)); });
      return;
    }
    if (t.hasAttribute("data-savelinks")) {
      var links = {}, bad = [];
      Array.prototype.forEach.call(box.querySelectorAll("[data-link]"), function (inp) {
        var raw = inp.value.trim(), id = (raw.match(/\d{15,22}/) || [])[0];
        if (id) { links[inp.getAttribute("data-link")] = id; } else if (raw) { bad.push(inp.getAttribute("data-name")); }
      });
      if (bad.length) { alert("These don't look like Discord users: " + bad.join(", ") + ". Paste what Discord shows after sending \\@theirname, like <@123456789012345678>."); return; }
      // Keep links of members who aren't in the list right now (they may come back).
      Object.keys(s.links || {}).forEach(function (k) { if (!box.querySelector("[data-link='" + k + "']")) { links[k] = s.links[k]; } });
      s.links = links; save(s); showLinks = false; redraw(); return;
    }
    if (t.hasAttribute("data-save")) {
      var url = box.querySelector("[data-hook='" + kind + "']").value.trim();
      if (!WEBHOOK.test(url)) { alert("That doesn't look like a Discord webhook URL. It starts with https://discord.com/api/webhooks/"); return; }
      s[field] = url; save(s);
      if (kind === "war") { warError = ""; warRetryAt = 0; } else { error = ""; retryAt = 0; }
      redraw(); return;
    }
    if (t.hasAttribute("data-test")) {
      sendNow(s[field], kind === "war"
        ? { username: "Syndicate Wars", content: "✅ War alerts connected. New wars, reminders and results will be posted in this channel." }
        : kind === "board" ? { username: "Syndicate Leaderboard", content: "✅ Leaderboard connected. It will appear in this channel and update itself." }
        : kind === "panel" ? { username: "Syndicate Family Panel", content: "✅ Family Panel channel connected. When the members' panel gets an update, its change notes are posted here with the family role and a picture." }
        : kind === "level" ? { username: "Syndicate Activity", content: "✅ Family chat connected. Level milestones (10, 20, 30, …), +3 levels in a day, 500 / 1,000 activity days and donations of 500+ gold will be celebrated here." }
        : { username: "Syndicate Activity", content: "✅ Activity reporter connected. The daily family activity report will be posted in this channel." })
        .then(function () { alert("Test message sent. Check your Discord channel."); }, function (e) { alert("Couldn't send: " + (e && e.message || e)); });
      return;
    }
    if (t.hasAttribute("data-forget")) {
      if (confirm("Disconnect this Discord channel? Its posts stop until you paste a webhook URL again.")) {
        delete s[field];
        if (kind === "board") { delete s.boardMsg; delete s.boardSig; delete s.boardAt; }
        if (kind === "level") { delete s.lvSeen; delete s.apHit; delete s.lvRush; }
        save(s); redraw();
      }
      return;
    }
    if (t.hasAttribute("data-saverole")) {
      var raw = box.querySelector("[data-role]").value.trim(), id = (raw.match(/\d{15,22}/) || [])[0];
      if (raw && !id) { alert("That doesn't look like a role. Paste what Discord shows after sending \\@family, like <@&123456789012345678>."); return; }
      if (id) { s.warRole = id; } else { delete s.warRole; }
      save(s); redraw(); return;
    }
    if (t.hasAttribute("data-testrole")) {
      sendNow(s.warHook, { username: "Syndicate Wars", content: "<@&" + s.warRole + "> 🔔 Test: war alerts will ping this role.", allowed_mentions: { parse: [], roles: [s.warRole] } })
        .then(function () { alert("Test ping sent. Check your Discord channel."); }, function (e) { alert("Couldn't send: " + (e && e.message || e)); });
    }
  }

  // ===== Extras: effects, sounds and the voice =====
  // Just for fun, each with a switch per PC in the panel's Extras (s.fx = {name: true or false}). The voice starts switched off, since a
  // talking panel shouldn't surprise anyone; the rest starts on. Nothing here posts to Discord.
  var FX_ON = { popMission: false, popGang: false, sound: true, voice: false, voiceRemind: true, alert: true, warfx: true, fireworks: true, ticker: true };
  var showExtras = false, fxQueue = [], fxActive = null, fxStyleEl = null;
  function fxOn(s, k) { return s.fx && typeof s.fx[k] === "boolean" ? s.fx[k] : FX_ON[k]; }
  function fxStyle() {
    if (fxStyleEl) { return; }
    fxStyleEl = document.createElement("style"); fxStyleEl.textContent = FX_CSS; document.head.appendChild(fxStyleEl);
  }
  var FX_CSS = "#syn-fx{position:fixed;z-index:2147483647;overflow:hidden;cursor:pointer;color:#f2ede2;font:13px/1.4 system-ui,sans-serif;text-align:center;user-select:none;animation:synfIn .3s ease-out both}"
    + "#syn-fx *{box-sizing:border-box}#syn-fx.out{pointer-events:none;animation:synfOut .55s ease-in both}"
    + "#syn-fx .fcv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}"
    + "#syn-fx .fin{position:absolute;inset:0;padding:18px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px}"
    + "#syn-fx .fhint{position:absolute;left:0;right:0;bottom:8px;font:9.5px ui-monospace,Consolas,monospace;letter-spacing:.18em;color:rgba(255,255,255,.34)}"
    + "#syn-fx .fstamp{font:400 min(19vw,74px)/1 Impact,'Arial Black',sans-serif;letter-spacing:.03em;will-change:transform,opacity}"
    + "#syn-fx .fcrest{height:150px;will-change:transform,opacity}"
    + "#syn-fx .ffoe{font:600 13px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.2em;text-transform:uppercase;animation:synfUp .5s ease-out .95s both}"
    + "#syn-fx .fquip{font:italic 14px/1.35 Georgia,serif;opacity:.86;animation:synfUp .5s ease-out 1.15s both}"
    + "#syn-fx .fnums{display:flex;gap:8px;width:100%;margin-top:4px;animation:synfUp .5s ease-out 1.35s both}"
    + "#syn-fx .fnum{flex:1;padding:8px 2px;border:1px solid rgba(255,255,255,.14);border-radius:6px;background:rgba(0,0,0,.28)}#syn-fx .fnum b{display:block;font:700 19px/1.15 ui-monospace,Consolas,monospace}#syn-fx .fnum span{font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;opacity:.7}"
    + "#syn-fx .fmvp{width:100%;padding:9px 10px;border-radius:6px;border:1px solid currentColor;background:rgba(0,0,0,.3);animation:synfUp .5s ease-out 1.6s both}#syn-fx .fmvp small{display:block;font-size:9.5px;letter-spacing:.2em;opacity:.8}#syn-fx .fmvp b{display:block;font-size:20px;line-height:1.25;color:#fff}#syn-fx .fmvp span{font-size:12px;opacity:.85}"
    + "#syn-fx .fyou,#syn-fx .frew{font-size:12px;opacity:.82;animation:synfUp .5s ease-out 1.85s both}"
    // Victory
    + "#syn-fx.win{background:radial-gradient(circle at 50% 34%,#6a4a10,#1c1305 58%,#090602)}#syn-fx.win .fmvp,#syn-fx.win .ffoe{color:#ffd66e}"
    + "#syn-fx .frays{position:absolute;left:50%;top:32%;width:190%;aspect-ratio:1;margin:-95% 0 0 -95%;background:repeating-conic-gradient(rgba(255,214,110,.13) 0 9deg,transparent 9deg 24deg);border-radius:50%;-webkit-mask:radial-gradient(circle,#000,transparent 68%);mask:radial-gradient(circle,#000,transparent 68%);will-change:transform;animation:synfSpin 26s linear infinite}"
    + "#syn-fx.win .fstamp{background:linear-gradient(180deg,#fff6cf,#ffd258 46%,#b67812);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 0 rgba(0,0,0,.55)) drop-shadow(0 0 18px rgba(255,190,60,.6));animation:synfSlam .55s cubic-bezier(.2,1.1,.3,1) .35s both}"
    + "#syn-fx.win .fcrest{filter:drop-shadow(0 0 16px rgba(255,200,90,.75));animation:synfRise .7s cubic-bezier(.16,1,.3,1) .1s both}"
    + "#syn-fx.win .fshock{position:absolute;left:50%;top:50%;width:80px;height:80px;margin:-40px;border:3px solid #ffe08a;border-radius:50%;opacity:0;animation:synfShock .8s ease-out .62s both}"
    + "#syn-fx.win .fin{animation:synfShake .4s linear .62s both}"
    // Defeat
    + "#syn-fx.lose{background:radial-gradient(circle at 50% 30%,#3a1216,#120709 62%,#050304)}#syn-fx.lose .fmvp,#syn-fx.lose .ffoe{color:#ff9aa2}"
    + "#syn-fx .frain{position:absolute;left:-30%;right:-30%;top:-40%;height:180%;opacity:.26;will-change:transform;background:repeating-linear-gradient(100deg,transparent 0 13px,rgba(200,215,240,.55) 13px 14px,transparent 14px 29px);-webkit-mask:repeating-linear-gradient(180deg,#000 0 26px,transparent 26px 62px);mask:repeating-linear-gradient(180deg,#000 0 26px,transparent 26px 62px);animation:synfRain .62s linear infinite}"
    + "#syn-fx .frain.r2{opacity:.14;animation-duration:.95s;background-size:100%;transform:scaleX(-1)}"
    + "#syn-fx.lose .fstamp{color:#c9c4c4;text-shadow:0 3px 0 #000,0 0 24px rgba(255,40,60,.5);animation:synfFall 1.2s cubic-bezier(.3,.7,.2,1) .25s both}"
    + "#syn-fx.lose .fcrest{filter:grayscale(1) brightness(.55);animation:synfFlick 1.8s linear .1s both}"
    // Fireworks
    + "#syn-fx.fw{background:radial-gradient(circle at 50% 42%,rgba(0,0,0,.62),rgba(0,0,0,.2) 72%);pointer-events:none;cursor:default}#syn-fx.fw .fstamp{color:#ffe08a;text-shadow:0 3px 0 rgba(0,0,0,.7),0 0 26px rgba(255,190,60,.85);font-size:50px;animation:synfPop 3.3s cubic-bezier(.2,1,.3,1) both}#syn-fx.fw .fsub{font:700 14px/1.3 ui-monospace,Consolas,monospace;letter-spacing:.14em;color:#fff;text-shadow:0 2px 4px #000;animation:synfPop 3.3s cubic-bezier(.2,1,.3,1) .08s both}"
    // Secret code
    + "#syn-matrix{position:fixed;inset:0;z-index:2147483647;cursor:pointer;background:#000;animation:synfIn .5s ease-out both}#syn-matrix canvas{position:absolute;inset:0;width:100%;height:100%}#syn-matrix div{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;pointer-events:none;font:700 15px ui-monospace,Consolas,monospace;letter-spacing:.42em;color:#d8ffe0;text-shadow:0 0 12px #2bff66;animation:synfIn 1.2s ease-out 1.6s both}#syn-matrix img{height:38vh;filter:drop-shadow(0 0 22px #2bff66)}"
    // Red Alert and ticker (the panel's own styles only apply inside it)
    + "#syn-activity-panel.redalert{border-color:#ff2d3f!important;animation:synfRed 1.3s ease-in-out infinite}"
    + "#syn-activity-panel .rabar{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 10px;border-radius:6px;color:#fff;font:700 12px/1.25 system-ui,sans-serif;letter-spacing:.04em;background:repeating-linear-gradient(-45deg,#8d0f1c 0 12px,#b5152a 12px 24px);background-size:34px 34px;animation:synfHaz 1s linear infinite}"
    + "#syn-activity-panel .rabar .ratxt{flex:1;min-width:0}#syn-activity-panel .rabar small{display:block;font-weight:600;opacity:.92}#syn-activity-panel .rabar .raleft{font:700 21px/1 ui-monospace,Consolas,monospace;text-shadow:0 0 8px #ff8a95}"
    + "#syn-activity-panel.hasticker{padding-bottom:32px}#syn-activity-panel.hasticker:not(.dock){max-height:calc(100vh - 72px)}"
    + "#syn-ticker{position:fixed;z-index:2147483647;height:24px;overflow:hidden;display:flex;align-items:stretch;background:#07090f;border-top:1px solid rgba(255,255,255,.14);font:600 12px/24px system-ui,sans-serif;color:#e9edf5;white-space:nowrap}"
    + "#syn-ticker b{flex:none;position:relative;z-index:1;padding:0 9px;background:#d3142a;color:#fff;font-size:10.5px;letter-spacing:.1em}"
    + "#syn-ticker .tkw{flex:1;overflow:hidden;position:relative}#syn-ticker .tkt{position:absolute;left:0;top:0;will-change:transform;animation:synfTick var(--tk) linear both}#syn-ticker:hover .tkt{animation-play-state:paused}"
    + "#syn-activity-panel .xrow{display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap}#syn-activity-panel .xrow .xn{flex:1;min-width:120px;font-size:12px}#syn-activity-panel .xrow select{max-width:100%;font-size:12px}"
    + "@keyframes synfIn{from{opacity:0}to{opacity:1}}@keyframes synfOut{to{opacity:0}}@keyframes synfSpin{to{transform:rotate(360deg)}}"
    + "@keyframes synfUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}"
    + "@keyframes synfSlam{from{opacity:0;transform:scale(3.1)}70%{opacity:1;transform:scale(.93)}to{opacity:1;transform:none}}"
    + "@keyframes synfRise{from{opacity:0;transform:translateY(22px) scale(.86)}to{opacity:1;transform:none}}"
    + "@keyframes synfShock{from{opacity:.95;transform:scale(.4)}to{opacity:0;transform:scale(7)}}"
    + "@keyframes synfShake{0%,100%{transform:none}20%{transform:translate(-5px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-3px,-2px)}80%{transform:translate(3px,2px)}}"
    + "@keyframes synfRain{from{transform:translateY(0)}to{transform:translateY(62px)}}"
    + "@keyframes synfFall{from{opacity:0;transform:translateY(-34px)}to{opacity:1;transform:none}}"
    + "@keyframes synfFlick{0%{opacity:0}8%{opacity:.8}12%{opacity:.1}24%{opacity:.7}30%{opacity:.2}46%,100%{opacity:1}}"
    + "@keyframes synfPop{0%{opacity:0;transform:scale(.4)}14%{opacity:1;transform:scale(1.1)}22%{transform:none}78%{opacity:1}100%{opacity:0;transform:translateY(-14px)}}"
    + "@keyframes synfRed{0%,100%{box-shadow:0 0 8px 1px rgba(255,45,63,.45),inset 0 0 12px rgba(255,45,63,.14)}50%{box-shadow:0 0 30px 7px rgba(255,45,63,.95),inset 0 0 34px rgba(255,45,63,.34)}}"
    + "@keyframes synfHaz{to{background-position:34px 0}}"
    + "@keyframes synfTick{from{transform:translateX(var(--tkw))}to{transform:translateX(-100%)}}"
    + "@keyframes synfBlink{0%,100%{opacity:1}50%{opacity:.25}}";
  function fxMe() {
    var me = duelMe(), self = null;
    if (me && last) { self = members(last.fam).filter(function (m) { return m.id === String(me.id) || m.name === me.name; })[0] || null; }
    return { me: me, self: self, name: me && (me.name || me.login) || self && self.name || "" };
  }
  function warFoe(fam, w) { return nameOf(w.attackerId === fam.id ? w.defender : w.attacker); }
  function fxNum(v) { return (+v || 0).toLocaleString("en-US"); }

  // ----- Sounds, made in the browser. They go through the volume slider like the game's own sounds. -----
  var fxCtx = null, fxMaster = null;
  function fxVolOf(s) { return typeof s.fxVol === "number" ? s.fxVol : 70; }
  function fxGain(v) { return (v / 100) * (v / 100) * 2; } // squared like the game's slider, and 70% is about full strength
  function fxAudio() { // resolves with a running sound context, or nothing if the browser wants a click on the page first
    if (!window.AudioContext) { return Promise.resolve(null); }
    try {
      if (!fxCtx) {
        fxCtx = new AudioContext(); fxCtx.__synOwn = true;
        fxMaster = fxCtx.createGain(); fxMaster.gain.value = fxGain(fxVolOf(load())); fxMaster.connect(fxCtx.destination);
      }
    } catch (e) { return Promise.resolve(null); }
    if (fxCtx.state === "running") { return Promise.resolve(fxCtx); }
    return Promise.race([fxCtx.resume().catch(function () {}), new Promise(function (r) { setTimeout(r, 200); })]).then(function () { return fxCtx.state === "running" ? fxCtx : null; });
  }
  function fxTone(c, o) { // o: {f, to, at, d, type, g, lp}
    var t = c.currentTime + (o.at || 0), n = c.createOscillator(), g = c.createGain(), end = t + o.d, out = g;
    n.type = o.type || "sine"; n.frequency.setValueAtTime(o.f, t);
    if (o.to) { n.frequency.exponentialRampToValueAtTime(o.to, end); }
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.g || 0.08, t + Math.min(0.04, o.d / 3)); g.gain.exponentialRampToValueAtTime(0.0001, end);
    n.connect(g);
    if (o.lp) { var l = c.createBiquadFilter(); l.type = "lowpass"; l.frequency.value = o.lp; g.connect(l); out = l; }
    out.connect(fxMaster); n.start(t); n.stop(end + 0.02);
  }
  var FX_SOUNDS = {
    ping: function (c) { fxTone(c, { f: 660, d: 0.12, g: 0.09, type: "triangle" }); fxTone(c, { f: 880, d: 0.2, at: 0.11, g: 0.09, type: "triangle" }); },
    boot: function (c) {
      fxTone(c, { f: 48, to: 120, d: 1.9, g: 0.13, type: "sawtooth", lp: 300 }); fxTone(c, { f: 96, to: 240, d: 1.9, at: 0.15, g: 0.06, lp: 900 });
      [0.55, 0.85, 1.15, 1.45].forEach(function (at, i) { fxTone(c, { f: 660 + i * 220, d: 0.09, at: at, g: 0.05, type: "square", lp: 2400 }); });
      [392, 587, 784].forEach(function (f) { fxTone(c, { f: f, d: 1.5, at: 3.75, g: 0.05, type: "triangle" }); });
    },
    alarm: function (c) {
      for (var i = 0; i < 6; i++) { fxTone(c, { f: i % 2 ? 392 : 523, d: 0.34, at: i * 0.36, g: 0.1, type: "sawtooth", lp: 1700 }); }
    },
    victory: function (c) {
      [[0.35, 392], [0.52, 523], [0.69, 659], [0.86, 784]].forEach(function (n) { fxTone(c, { f: n[1], d: 0.32, at: n[0], g: 0.09, type: "sawtooth", lp: 2600 }); });
      [523, 659, 784, 1047].forEach(function (f) { fxTone(c, { f: f, d: 1.9, at: 1.05, g: 0.07, type: "sawtooth", lp: 3000 }); });
    },
    defeat: function (c) {
      fxTone(c, { f: 110, to: 49, d: 3, at: 0.2, g: 0.16, type: "sawtooth", lp: 420 });
      [220, 262, 311].forEach(function (f, i) { fxTone(c, { f: f, to: f * 0.9, d: 2.3, at: 0.35 + i * 0.1, g: 0.05, type: "triangle" }); });
    },
    fireworks: function (c) {
      [0, 0.45, 0.85, 1.3].forEach(function (at, i) { fxTone(c, { f: 300 + i * 90, to: 1500, d: 0.22, at: at, g: 0.025 }); fxTone(c, { f: 150, to: 40, d: 0.32, at: at + 0.22, g: 0.14, type: "square", lp: 700 }); });
    },
    matrix: function (c) {
      fxTone(c, { f: 55, to: 82, d: 4, g: 0.12, type: "sawtooth", lp: 380 });
      [880, 1175, 1568].forEach(function (f, i) { fxTone(c, { f: f, d: 0.8, at: 1.5 + i * 0.2, g: 0.035, type: "triangle" }); });
    }
  };
  function fxSound(name, force) {
    if (!force && !fxOn(load(), "sound")) { return; }
    fxAudio().then(function (c) { if (c) { FX_SOUNDS[name](c); } }).catch(function () {});
  }

  // ----- The voice. Browsers only let a page speak after a click on it, so what's said before that waits for the first click, for up to a minute. -----
  var voiceWaiting = null, voiceGreeted = false, voiceMission = null;
  // Game names aren't always sayable, so these are spelled how they sound; numbers at the end of a name are left out. Everyone can set their own in Extras.
  var SPOKEN = { albidzn: "Albi" };
  function spokenName(name) {
    if (!name) { return "boss"; }
    var s = load(), mine = fxMe().name;
    if (name === mine && s.voiceCall) { return s.voiceCall; }
    var known = SPOKEN[String(name).toLowerCase()];
    if (known) { return known; }
    var plain = String(name).replace(/[_.-]+/g, " ").replace(/\s*\d+$/, "").trim();
    return plain.length >= 3 ? plain : name;
  }
  function voiceList() {
    if (!window.speechSynthesis) { return []; }
    var all = speechSynthesis.getVoices() || [], en = all.filter(function (v) { return /^en/i.test(v.lang); });
    return en.length ? en : all;
  }
  function voicePick(s) {
    var list = voiceList(), saved = list.filter(function (v) { return v.name === s.voiceName; })[0];
    if (saved) { return saved; }
    // The closest to a British butler that this PC has.
    var wanted = [/Ryan.*Natural/i, /Thomas.*Natural/i, /Guy.*Natural/i, /Google UK English Male/i, /George/i, /Daniel/i, /David/i, /Mark/i];
    for (var i = 0; i < wanted.length; i++) {
      var hit = list.filter(function (v) { return wanted[i].test(v.name); })[0];
      if (hit) { return hit; }
    }
    return list.filter(function (v) { return /^en-GB/i.test(v.lang); })[0] || list[0] || null;
  }
  function speak(text, force) {
    if (!window.speechSynthesis || !text) { return; }
    var s = load();
    if (s.elKey) { speakNice(text, force); return; }
    if (!force && !fxOn(s, "voice")) { return; }
    if (!force && navigator.userActivation && !navigator.userActivation.hasBeenActive) { voiceWaiting = { text: text, at: Date.now() }; return; }
    var u = new SpeechSynthesisUtterance(text), v = voicePick(s);
    if (v) { u.voice = v; u.lang = v.lang; }
    u.rate = 0.98; u.pitch = 0.9; u.volume = (typeof s.voiceVol === "number" ? s.voiceVol : 80) / 100;
    speechSynthesis.speak(u);
  }
  // ----- ElevenLabs, optional. With a key every announcement uses it, in fixed wording (the e... lines) without names or exact numbers, because new text costs credits.
  // A clip is paid for once and then kept in this browser (IndexedDB), per voice and text. s.elUsed = {m: "2026-11", n: characters paid for this month}; over the limit (s.elCap)
  // or on any failure, a line that isn't saved yet stays quiet: the PC's voice is never used while there's a key. The key is never shown again after pasting and never leaves this PC except to ElevenLabs.
  var EL_API = "https://api.elevenlabs.io", EL_MODEL = "eleven_flash_v2_5", EL_VOICE = "JBFqnCBsd6RMkjVDRZzb", EL_CAP = 3000; // that voice is George, a British default voice
  var elChain = Promise.resolve(), elNote = "", elListNote = "", elListTried = false, elPausedUntil = 0, elDbP = null, elMem = {};
  function elMonth() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() < 9 ? "0" : "") + (d.getMonth() + 1); }
  function elUsed(s) { return s.elUsed && s.elUsed.m === elMonth() ? +s.elUsed.n || 0 : 0; }
  function elCap(s) { return typeof s.elCap === "number" && s.elCap >= 0 ? s.elCap : EL_CAP; }
  function elVoiceId(s) { return s.elVoice || EL_VOICE; }
  function elSetNote(text) { if (elNote !== text) { elNote = text; if (showExtras) { redraw(); } } }
  function elDb() {
    if (!elDbP) {
      elDbP = new Promise(function (ok, no) {
        var r = indexedDB.open("syn-voice", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("clips"); };
        r.onsuccess = function () { ok(r.result); };
        r.onerror = function () { no(r.error); };
      });
    }
    return elDbP;
  }
  function elLoad(id) {
    if (elMem[id]) { return Promise.resolve(elMem[id]); }
    return elDb().then(function (db) {
      return new Promise(function (ok) { var r = db.transaction("clips").objectStore("clips").get(id); r.onsuccess = function () { ok(r.result || null); }; r.onerror = function () { ok(null); }; });
    }).catch(function () { return null; });
  }
  function elStore(id, blob) {
    elMem[id] = blob;
    elDb().then(function (db) { db.transaction("clips", "readwrite").objectStore("clips").put(blob, id); }).catch(function () {});
  }
  function elFail(status, detail) {
    var pause = 5 * 60000, why = "ElevenLabs didn't answer, so new lines stay quiet for now.";
    if (detail === "quota_exceeded") { pause = 60 * 60000; why = "Your ElevenLabs credits have run out, so new lines stay quiet for now."; }
    else if (status === 401) { pause = 30 * 60000; why = "ElevenLabs refused this key, so new lines stay quiet for now."; }
    else if (status === 404) { pause = 30 * 60000; why = "ElevenLabs doesn't know this voice. Pick another one."; }
    else if (status === 402) { pause = 30 * 60000; why = "This voice needs a paid ElevenLabs plan. Pick another one."; }
    elPausedUntil = Date.now() + pause;
    elSetNote(why);
  }
  // Gives the clip for a line, from what's saved if possible. Rejects when it would have to pay and may not.
  function elClip(text) {
    var s = load(), id = elVoiceId(s) + "|" + text;
    return elLoad(id).then(function (saved) {
      if (saved) { return saved; }
      if (Date.now() < elPausedUntil) { throw new Error("paused"); }
      if (elUsed(s) + text.length > elCap(s)) { elSetNote(""); throw new Error("limit"); }
      var stop = window.AbortController ? new AbortController() : null, timer = stop ? setTimeout(function () { stop.abort(); }, 15000) : 0;
      return fetch(EL_API + "/v1/text-to-speech/" + encodeURIComponent(elVoiceId(s)), { method: "POST", signal: stop ? stop.signal : undefined, headers: { "xi-api-key": s.elKey, "Content-Type": "application/json" }, body: JSON.stringify({ text: text, model_id: EL_MODEL }) })
        .then(function (r) {
          clearTimeout(timer);
          if (r.ok) { return r.blob(); }
          return r.json().catch(function () { return {}; }).then(function (b) { var e = new Error("refused"); e.el = [r.status, b && b.detail && b.detail.status || ""]; throw e; });
        })
        .then(function (blob) {
          var fresh = load();
          fresh.elUsed = { m: elMonth(), n: elUsed(fresh) + text.length }; save(fresh);
          elStore(id, blob); elSetNote("");
          if (showExtras) { redraw(); }
          return blob;
        })
        .catch(function (e) { clearTimeout(timer); if (e.el) { elFail(e.el[0], e.el[1]); } else { elFail(0, ""); } throw e; });
    });
  }
  function elPlay(blob) {
    return new Promise(function (ok, no) {
      var url = URL.createObjectURL(blob), a = new Audio(url), s = load(), done = false;
      var end = function (bad) { if (done) { return; } done = true; clearTimeout(guard); URL.revokeObjectURL(url); if (bad) { no(new Error("no play")); } else { ok(); } };
      var guard = setTimeout(function () { end(false); }, 30000);
      a.volume = (typeof s.voiceVol === "number" ? s.voiceVol : 80) / 100;
      a.onended = function () { end(false); };
      a.onerror = function () { end(true); };
      var played = a.play();
      if (played && played.catch) { played.catch(function () { end(true); }); }
    });
  }
  function elOn() { return !!load().elKey; }
  // The time left in the few fixed steps there are clips for.
  function elWhen(ms) {
    var m = Math.max(1, Math.round(ms / 60000));
    if (m >= 90) { return "Battle in " + Math.round(m / 60) + " hours."; }
    return "Battle in " + (m >= 53 ? "1 hour" : m >= 38 ? "45 minutes" : m >= 23 ? "30 minutes" : m >= 8 ? "15 minutes" : "a few minutes") + ".";
  }
  // One line, or several played one after the other, each its own saved clip. What can't be played stays quiet.
  function speakNice(text, force) {
    var parts = [].concat(text).filter(Boolean), s = load();
    if (!parts.length) { return; }
    if (!s.elKey) { speak(parts.join(" "), force); return; }
    if (!force && !fxOn(s, "voice")) { return; }
    if (!force && navigator.userActivation && !navigator.userActivation.hasBeenActive) { voiceWaiting = { parts: parts, nice: true, at: Date.now() }; return; }
    parts.forEach(function (one) { elChain = elChain.then(function () { return elClip(one); }).then(elPlay).catch(function () {}); });
  }
  function elLoadVoices() {
    var s = load();
    if (!s.elKey) { return; }
    fetch(EL_API + "/v2/voices?page_size=100", { headers: { "xi-api-key": s.elKey } }).then(function (r) {
      if (r.ok) { return r.json(); }
      return r.json().catch(function () { return {}; }).then(function (b) { var e = new Error("refused"); e.st = r.status; e.why = b && b.detail && b.detail.status || ""; throw e; });
    }).then(function (b) {
      var fresh = load();
      fresh.elVoices = (b.voices || []).map(function (v) { return { id: v.voice_id, name: String(v.name || "").split(" - ")[0], accent: v.labels && v.labels.accent || "", preview: v.preview_url || "" }; }).sort(function (x, y) { return x.name.localeCompare(y.name); });
      elListNote = fresh.elVoices.length ? "" : "ElevenLabs sent no voices, so this uses George.";
      save(fresh); redraw();
    }).catch(function (e) {
      elListNote = e.st === 401 || e.st === 403 ? "This key can't list voices, so it uses George. To choose another, give the key Voices access at ElevenLabs, then reload the game." : "ElevenLabs didn't send the voice list, so this uses your current voice. It tries again after a reload.";
      if (showExtras) { redraw(); }
    });
  }
  function elPreview(id) { // ElevenLabs' own sample of a voice, which costs no credits
    var s = load(), v = (s.elVoices || []).filter(function (x) { return x.id === id; })[0];
    if (!v || !v.preview) { return; }
    var a = new Audio(v.preview); a.volume = (typeof s.voiceVol === "number" ? s.voiceVol : 80) / 100;
    var played = a.play(); if (played && played.catch) { played.catch(function () {}); }
  }
  function elHtml(s) {
    if (!s.elKey) {
      return "<div class='xrow' title='Optional. Your key stays in this browser and only goes to ElevenLabs.'><span class='xn'>✨ ElevenLabs key</span><input type='password' data-elkey placeholder='Paste your API key' spellcheck='false' autocomplete='new-password' style='max-width:150px'></div>"
        + "<div style='font-size:11.5px;color:var(--muted)'>Optional, a better voice for every announcement. With a key it leaves out names and exact times, so each line is only paid for once.</div>"
        + (elNote ? "<div class='st bad'>" + esc(elNote) + "</div>" : "");
    }
    var list = s.elVoices || [], now = elVoiceId(s), used = elUsed(s), cap = elCap(s), full = used >= cap;
    if (!list.length && !elListTried) { elListTried = true; setTimeout(elLoadVoices, 0); } // once per page load, when Extras shows no list
    return "<div class='xrow'><span class='xn'>✨ ElevenLabs key saved</span><button type='button' data-elremove>Remove</button></div>"
      + (list.length ? "<div class='xrow' title='Picking one plays a free sample.'><span class='xn'>ElevenLabs voice</span><select data-elvoice>" + list.map(function (v) { return "<option value='" + esc(v.id) + "'" + (v.id === now ? " selected" : "") + ">" + esc(v.name + (v.accent ? " (" + v.accent + ")" : "")) + "</option>"; }).join("") + "</select></div>" : "")
      + "<div class='xrow' title='New lines stop at this many characters a month and stay quiet. Lines already saved stay free.'><span class='xn'>Monthly limit (characters)</span><input type='number' min='0' step='100' data-elcap value='" + cap + "' style='max-width:80px'></div>"
      + "<div style='font-size:11.5px;color:var(--muted)'>" + used.toLocaleString("en-US") + " of " + cap.toLocaleString("en-US") + " used this month. Each line is paid for once, then it's free." + (full ? " Limit reached: new lines stay quiet." : "") + "</div>"
      + (elListNote ? "<div style='font-size:11.5px;color:var(--muted)'>" + esc(elListNote) + "</div>" : "")
      + (elNote ? "<div class='st bad'>" + esc(elNote) + "</div>" : "");
  }
  if (!MEMBER) {
    ["pointerdown", "keydown"].forEach(function (k) {
      window.addEventListener(k, function () {
        if (!voiceWaiting) { return; }
        var w = voiceWaiting; voiceWaiting = null;
        if (Date.now() - w.at < 60000) { setTimeout(function () { if (w.nice) { speakNice(w.parts); } else { speak(w.text); } }, 50); }
      }, true);
    });
    if (window.speechSynthesis) { speechSynthesis.onvoiceschanged = function () { if (showExtras) { redraw(); } }; }
  }
  // Spoken once when a timer runs out. s.voiceDue = {what: when it's due while waiting, minus that once said}, so a reload or a second tab doesn't say it twice.
  // A timer never seen counting down here, or that ran out over 10 minutes ago, isn't news. Energy is said once each time it fills up, also if it was already full.
  var REMIND_LINES = { gang: "Gang war is ready.", survival: "Survival is ready.", wanted: "Your wanted attack is ready.", duel: "Your free duel is ready.", energy: "Your energy is full.",
    weapon: "The black market has new goods.", food: "The corner shop has new goods.", eaten: "Your food has run out.", vehicle: "Your mission vehicle has run out.", crew: "A crew member has run out.", boostxp: "The family XP boost has ended.", boostcash: "The family cash boost has ended." };
  function checkReminders() {
    var s = load();
    if (!client || !fxOn(s, "voice") || !fxOn(s, "voiceRemind")) { return; }
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) { return; } // kept for after the first click
    var said = s.voiceDue = s.voiceDue || {}, changed = false, now = Date.now(), spoken = {};
    function due(key, end, what) {
      if (!end) { return; }
      if (end > now) { if (said[key] !== end) { said[key] = end; changed = true; } return; }
      if (said[key] !== end) { return; }
      said[key] = -end; changed = true;
      if (now - end < 10 * 60000 && !spoken[what]) { spoken[what] = true; speak(REMIND_LINES[what]); }
    }
    var all = s.cityTimers || {}, me = duelMe();
    if (me && me.city) { // only the city you're in: the others wait until you're there
      var t = all[me.city] || {};
      ["gang", "survival", "wanted", "weapon", "food"].forEach(function (k) { due(k + me.city, t[k], k); });
    }
    due("duel", duelCooldown(), "duel");
    if (me) {
      (me.gang || []).forEach(function (g) { if (g) { due("crew" + g.id, timeOf(g.endsAt), "crew"); } });
      if (me.missionBooster && me.missionBooster.id) { due("vehicle", timeOf(me.missionBooster.endsAt), "vehicle"); }
      (me.food || []).forEach(function (f) { var it = f && f.item; if (it && it.usedAt && it.durationDays) { due("eaten" + it.id, timeOf(it.usedAt) + it.durationDays * DAY, "eaten"); } });
    }
    var fp = last && last.fam && last.fam.private;
    if (fp) { ["xp", "cash"].forEach(function (k) { due("boost" + k, boostEnd(fp, k), "boost" + k); }); }
    if (me && typeof me.energy === "number") {
      if (me.energy >= 100 && !said.full) { said.full = true; changed = true; speak(REMIND_LINES.energy); }
      else if (me.energy < 95 && said.full) { said.full = false; changed = true; }
    }
    if (changed) { save(s); }
  }
  function leftWords(ms) { // "3 hours" or "25 minutes", for saying out loud
    var m = Math.max(1, Math.round(ms / 60000));
    if (m >= 90) { var h = Math.round(m / 60); return h + " hour" + (h === 1 ? "" : "s"); }
    return m + " minute" + (m === 1 ? "" : "s");
  }
  // What the voice says by itself, once per thing. s.voiceSaid = {wars: {id: "new" or "soon"}, day}; its first look stays quiet about what's already known.
  function checkVoice() {
    var s = load();
    if (!fxOn(s, "voice") || !window.speechSynthesis) { return; }
    var who2 = fxMe();
    if (!voiceGreeted && who2.name && last) {
      voiceGreeted = true;
      var reloaded = 0; try { reloaded = +sessionStorage.getItem("syn-reload") || 0; } catch (e) {}
      if (!document.hidden && Date.now() - reloaded > 2 * 60000) {
        var hour = new Date().getHours(), part = hour < 5 ? "evening" : hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening", nw0 = nextWar();
        var greet = say("vGreet", { part: part, name: spokenName(who2.name) });
        if (elOn()) { speakNice([greet, nw0 ? elWhen(startOf(nw0.w) - Date.now()) : ""]); }
        else { speak(greet + (nw0 ? " " + say("vGreetWar", { foe: warFoe(last.fam, nw0.w), left: leftWords(startOf(nw0.w) - Date.now()) }) : "")); }
      }
    }
    var run = missionRunning();
    if (run) { if (voiceMission > 0 && run.left === 0) { speakNice(say("vMission")); } voiceMission = run.left; } else { voiceMission = null; }
    if (!last || !last.fam.private) { return; }
    var fam = last.fam, seen = s.voiceSaid, changed = !seen, now = Date.now();
    if (!seen) { seen = s.voiceSaid = { wars: {}, day: "" }; warsOf(fam).forEach(function (w) { if (w.status === "preparing") { seen.wars[w.id] = "new"; } }); }
    warsOf(fam).forEach(function (w) {
      if (w.status !== "preparing" || startOf(w) <= now) { return; }
      var had = seen.wars[w.id], attack = w.attackerId === fam.id, left = startOf(w) - now, foe = warFoe(fam, w);
      if (!had) { seen.wars[w.id] = "new"; changed = true; if (elOn()) { speakNice([say(attack ? "eWarAttack" : "eWarDefend"), elWhen(left)]); } else { speak(say(attack ? "vWarAttack" : "vWarDefend", { foe: foe, left: leftWords(left) })); } }
      if (had !== "soon" && left <= REMIND) {
        seen.wars[w.id] = "soon"; changed = true;
        var su = warSignups(fam)[attack ? "attack" : "defense"], reg = who2.me && su && su.ids[String(who2.me.id)];
        var regLine = reg ? "You are registered." : "You are not registered yet.";
        if (elOn()) { speakNice([elWhen(left), regLine]); } else { speak(say("vWarSoon", { foe: foe, left: leftWords(left) }) + " " + regLine); }
      }
    });
    var mid = dayStart(now), day = dayKey(mid);
    if (seen.day !== day && mid + DAY - now <= HOUR && who2.self && who2.self.today < FULL && last.at > now - 10 * 60000) {
      seen.day = day; changed = true; if (elOn()) { speakNice(say("eReset")); } else { speak(say("vReset", { ap: who2.self.today })); }
    }
    if (changed) { save(s); }
  }

  // ----- A cover over the panel for the big moments. It follows the panel and goes away with a click. -----
  function fxStage(kind, html, ms) {
    fxStyle();
    var el = document.createElement("div"), timers = [], loops = [], done = false, st = { el: el };
    el.id = "syn-fx"; el.className = kind; el.innerHTML = html;
    function fit() {
      if (!box || !document.body.contains(box) || box.classList.contains("min")) { st.close(); return; }
      var r = box.getBoundingClientRect(), h = Math.min(Math.max(r.height, 560), window.innerHeight - r.top - 4);
      el.style.left = r.left + "px"; el.style.top = r.top + "px"; el.style.width = r.width + "px"; el.style.height = h + "px";
      el.style.borderRadius = getComputedStyle(box).borderRadius;
    }
    st.later = function (t, f) { timers.push(setTimeout(f, t)); };
    st.every = function (t, f) { var i = setInterval(f, t); loops.push(i); return i; };
    st.close = function () {
      if (done) { return; }
      done = true; fxActive = null;
      timers.forEach(clearTimeout); loops.forEach(clearInterval);
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, 560);
    };
    el.addEventListener("click", st.close);
    document.body.appendChild(el);
    fxActive = st;
    fit(); st.every(200, fit); st.later(ms, st.close);
    return st;
  }
  function fxCount(st, node, to, ms) {
    var from = performance.now(), i = st.every(40, function () {
      var p = Math.min(1, (performance.now() - from) / ms), e = 1 - Math.pow(1 - p, 3);
      node.textContent = fxNum(Math.round(to * e));
      if (p >= 1) { clearInterval(i); }
    });
  }
  // Sparks on a canvas: mode "fall" is confetti from above, mode "burst" is fireworks.
  function fxSparks(parent, mode, ms) {
    var cv = document.createElement("canvas"), cx = cv.getContext("2d"), ps = [], born = performance.now(), last2 = born, nextBurst = 0, cols = ["#ffd66e", "#fff3c4", "#ffb733", "#ff8fa3", "#8fd3ff", "#b7ff9e"];
    cv.className = "fcv"; parent.appendChild(cv);
    var W = cv.width = parent.clientWidth || 400, H = cv.height = parent.clientHeight || 600;
    function burst(x, y) {
      var col = cols[Math.floor(Math.random() * cols.length)];
      for (var i = 0; i < 64; i++) {
        var a = Math.random() * 6.283, v = 40 + Math.random() * 190;
        ps.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 90, life: 0.8 + Math.random() * 0.9, age: 0, c: Math.random() < 0.7 ? col : "#fff", s: 1.4 + Math.random() * 1.7, round: true });
      }
    }
    function drop() {
      ps.push({ x: Math.random() * W, y: -10, vx: -24 + Math.random() * 48, vy: 60 + Math.random() * 90, g: 26, life: 5, age: 0, c: cols[Math.floor(Math.random() * 3)], s: 2.5 + Math.random() * 3.2, r: Math.random() * 6, vr: -5 + Math.random() * 10 });
    }
    (function frame(now) {
      if (!parent.isConnected || now - born > ms && !ps.length) { cv.remove(); return; }
      var dt = Math.min(0.05, (now - last2) / 1000); last2 = now;
      if (now - born < ms) {
        if (mode === "burst" && now >= nextBurst) { burst(W * (0.18 + Math.random() * 0.64), H * (0.14 + Math.random() * 0.42)); nextBurst = now + 300 + Math.random() * 320; }
        if (mode === "fall" && now - born > 500) { for (var d = 0; d < 2; d++) { drop(); } }
      }
      cx.clearRect(0, 0, W, H);
      ps = ps.filter(function (p) {
        p.age += dt; if (p.age > p.life || p.y > H + 12) { return false; }
        p.vy += p.g * dt; p.vx *= mode === "burst" ? 0.985 : 1; p.vy *= mode === "burst" ? 0.985 : 1; p.x += p.vx * dt; p.y += p.vy * dt;
        cx.globalAlpha = Math.min(1, (p.life - p.age) * 2.4); cx.fillStyle = p.c;
        if (p.round) { cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.283); cx.fill(); }
        else { p.r += p.vr * dt; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r); cx.fillRect(-p.s, -p.s * 0.45, p.s * 2, p.s * 0.9); cx.restore(); }
        return true;
      });
      cx.globalAlpha = 1;
      requestAnimationFrame(frame);
    })(born);
  }

  // ----- Victory and defeat, the first time the panel is looked at after a war ended. s.fxWars = {war id: 1}. -----
  function warInfo(fam, w, det) {
    var attack = w.attackerId === fam.id, foe = warFoe(fam, w), o = { won: w.winnerId === fam.id, attack: attack, foe: foe, mvp: null, ours: 0, theirs: 0, duels: 0, dmg: 0, you: null, reward: "" };
    if (det && det.replay) {
      try {
        var st = fighterStats(fam, w, det.replay), me = fxMe();
        o.ours = st.us.length; o.theirs = st.them.length;
        st.us.forEach(function (x) { o.duels += x.wins; o.dmg += x.dmg; if (me.me && (fighterId(x.f) === String(me.me.id) || x.name === me.name)) { o.you = x; } });
        if (st.us[0] && (st.us[0].wins || st.us[0].dmg)) { o.mvp = st.us[0]; }
      } catch (e) {}
    }
    var news = (fam.private && fam.private.events || []).filter(function (e) { return e && e.text && new Date(e.createdAt).getTime() >= startOf(w) && e.text.indexOf(foe) >= 0 && / defeated /.test(e.text); })[0];
    if (news) { o.reward = news.text; }
    return o;
  }
  function playWarFx(o) {
    var win = o.won, h = win ? "<div class='frays'></div>" : "<div class='frain'></div><div class='frain r2'></div>";
    h += "<div class='fshock'></div><div class='fin'><img class='fcrest' alt='' src='" + INTRO_LOGO + "'><div class='fstamp'>" + (win ? "VICTORY" : "DEFEAT") + "</div>"
      + "<div class='ffoe'></div><div class='fquip'></div>"
      + (o.ours ? "<div class='fnums'><div class='fnum'><b class='n1'>0</b><span>fighters</span></div><div class='fnum'><b class='n2'>0</b><span>duels won</span></div><div class='fnum'><b class='n3'>0</b><span>damage</span></div></div>" : "")
      + (o.mvp ? "<div class='fmvp'><small>" + (win ? "MVP" : "BEST FIGHTER") + "</small><b class='fmn'></b><span class='fms'></span></div>" : "")
      + (o.you ? "<div class='fyou'></div>" : "") + "</div><div class='fhint'>CLICK TO CLOSE</div>";
    var st = fxStage(win ? "win" : "lose", h, 11000), q = function (c) { return st.el.querySelector(c); };
    q(".ffoe").textContent = (o.attack ? "attack on " : "defense against ") + o.foe;
    q(".fquip").textContent = say(win ? "fxWin" : "fxLoss");
    if (o.mvp) { q(".fmn").textContent = o.mvp.name; q(".fms").textContent = o.mvp.wins + " duel" + (o.mvp.wins === 1 ? "" : "s") + " won · " + fxNum(o.mvp.dmg) + " damage"; }
    if (o.you) { q(".fyou").textContent = "You: " + o.you.wins + " duel" + (o.you.wins === 1 ? "" : "s") + " won · " + fxNum(o.you.dmg) + " damage"; }
    if (o.ours) { st.later(1450, function () { fxCount(st, q(".n1"), o.ours, 500); fxCount(st, q(".n2"), o.duels, 800); fxCount(st, q(".n3"), o.dmg, 1100); }); }
    if (win) { st.later(600, function () { fxSparks(st.el, "fall", 9000); }); }
    fxSound(win ? "victory" : "defeat");
    return st;
  }
  function checkWarFx() {
    if (!last || !last.fam.private) { return; }
    var s = load(), fam = last.fam, wars = warsOf(fam), seen = s.fxWars;
    if (!seen) { s.fxWars = {}; wars.forEach(function (w) { if (w.status === "finished") { s.fxWars[w.id] = 1; } }); save(s); return; } // first look stays quiet
    var w = wars.filter(function (x) { return x.status === "finished" && !seen[x.id]; })[0];
    if (!w) { return; }
    seen[w.id] = 1; save(s); // saved first, so a second game tab leaves it
    if (Date.now() - startOf(w) > 12 * HOUR) { return; } // old news
    var go = function (det) {
      var o = warInfo(fam, w, det), n = load();
      if (elOn()) { speakNice([say(o.won ? "eWin" : "eLoss"), o.mvp && o.mvp.name === fxMe().name ? "You were the MVP." : ""]); }
      else { speak(say(o.won ? "vWin" : "vLoss", { foe: o.foe }) + (o.mvp ? " " + say("vMvp", { name: spokenName(o.mvp.name) }) : "")); }
      if (fxOn(n, "warfx")) { fxQueue.push(function () { playWarFx(o); }); }
    };
    warDetail(w.id).then(go, function () { go(null); });
  }

  // ----- Fireworks for your own level-up and the family's. s.fxLv = {me, fam}. -----
  function playFireworks(title, sub) {
    var st = fxStage("fw", "<div class='fin'><div class='fstamp'></div><div class='fsub'></div></div>", 3500);
    st.el.querySelector(".fstamp").textContent = title; st.el.querySelector(".fsub").textContent = sub;
    fxSparks(st.el, "burst", 2600);
    fxSound("fireworks");
    return st;
  }
  function checkLevels() {
    if (!last) { return; }
    var s = load(), me = fxMe(), mine = me.self ? me.self.level : 0, fam = typeof last.fam.level === "number" ? last.fam.level : 0, lv = s.fxLv || {}, changed = !s.fxLv;
    if (mine && lv.me && mine > lv.me) {
      if (elOn()) { speakNice(say("eLevel")); } else { speak(say("vLevel", { lv: mine })); }
      if (fxOn(s, "fireworks")) { fxQueue.push(function () { playFireworks("LEVEL " + mine, me.name.toUpperCase()); }); }
    }
    if (fam && lv.fam && fam > lv.fam) {
      if (elOn()) { speakNice(say("eFamLevel")); } else { speak(say("vFamLevel", { lv: fam })); }
      if (fxOn(s, "fireworks")) { fxQueue.push(function () { playFireworks("LEVEL " + fam, String(last.fam.name || "The family").toUpperCase()); }); }
    }
    if (mine && mine !== lv.me) { lv.me = mine; changed = true; }
    if (fam && fam !== lv.fam) { lv.fam = fam; changed = true; }
    if (changed) { s.fxLv = lv; save(s); }
  }

  // ----- Red Alert, the last 15 minutes before a battle: a pulsing panel, a countdown on top and one alarm. -----
  var alertTest = null;
  function alertNow(s) {
    if (alertTest) { if (Date.now() < alertTest.at) { return alertTest; } alertTest = null; }
    if (!last || !fxOn(s, "alert")) { return null; }
    var nw = nextWar();
    if (!nw || startOf(nw.w) - Date.now() > REMIND) { return null; }
    var su = warSignups(last.fam)[nw.side.attack ? "attack" : "defense"], me = fxMe();
    return { id: nw.w.id, foe: warFoe(last.fam, nw.w), at: startOf(nw.w), attack: nw.side.attack, reg: !!(me.me && su && su.ids[String(me.me.id)]) };
  }
  function alertHtml(s) {
    var a = alertNow(s);
    if (!a) { return ""; }
    return "<div class='rabar'><span class='ratxt'>🚨 RED ALERT: " + esc(a.foe) + "<small>" + (a.reg ? "You're registered. Stay close." : "You're NOT registered! Family tab → Register") + "</small></span><span class='raleft'>" + clockText(Math.max(0, Math.ceil((a.at - Date.now()) / 1000))) + "</span></div>";
  }
  function updateAlert() {
    var left = box && box.querySelector(".raleft");
    if (!left) { return; }
    var a = alertNow(load());
    if (a) { left.textContent = clockText(Math.max(0, Math.ceil((a.at - Date.now()) / 1000))); }
  }
  setInterval(updateAlert, 1000);
  function checkAlert() {
    var s = load(), a = alertNow(s);
    if (!a) { return; }
    if (s.alertSaid === a.id) { return; }
    s.alertSaid = a.id; save(s); // once per war
    fxSound("alarm");
    redraw();
  }
  function fxClasses(s) {
    return (alertNow(s) ? " redalert" : "") + (fxOn(s, "ticker") && !s.min ? " hasticker" : "");
  }

  // ----- Breaking news along the panel's bottom edge, from the real numbers and the family's news. -----
  var tickerEl = null;
  function tickerItems(s) {
    if (!last) { return []; }
    var fam = last.fam, list = members(fam), out = [], joke = function () { return say("tickJoke"); }, base = gainsToday(s), now = Date.now();
    if (base) {
      var up = list.map(function (m) { return { m: m, n: base[m.id] == null ? 0 : m.level - base[m.id] }; }).sort(function (a, b) { return b.n - a.n; })[0];
      if (up && up.n > 0) { out.push(up.m.name + " gains +" + up.n + " level" + (up.n === 1 ? "" : "s") + " today. " + joke()); }
    }
    var lead = list.slice().sort(function (a, b) { return b.today - a.today; })[0];
    if (lead && lead.today > 0) { out.push(lead.name + " leads the family with " + fxNum(lead.today) + " activity today. " + joke()); }
    out.push(list.filter(function (m) { return m.today >= FULL; }).length + " of " + list.length + " members at 100 today. " + untilReset() + " until the reset.");
    var nw = nextWar();
    if (nw) { out.push("War watch: battle " + (nw.side.attack ? "against " : "with ") + warFoe(fam, nw.w) + " in " + leftText(startOf(nw.w) - now) + "."); }
    var p = fam.private;
    if (p && p.treasury != null) { out.push("Treasury report: " + fxNum(p.treasury) + " gold in the vault. " + joke()); }
    var eta = fam.nextLevelXp != null ? famEta(s, fam) : null;
    if (eta) { out.push("Family level " + (fam.level + 1) + " expected in about " + etaWords(eta.ms) + "."); }
    (p && p.events || []).filter(function (e) { return e && e.text && now - new Date(e.createdAt).getTime() < DAY; }).slice(0, 3).forEach(function (e) { out.push(e.text); });
    return out;
  }
  function syncTicker() {
    var s = load(), show = box && document.body.contains(box) && fxOn(s, "ticker") && !box.classList.contains("min") && !introStop && !fxActive && last;
    if (!show) { if (tickerEl) { tickerEl.remove(); tickerEl = null; } return; }
    fxStyle();
    if (!tickerEl) {
      tickerEl = document.createElement("div"); tickerEl.id = "syn-ticker";
      tickerEl.innerHTML = "<b>BREAKING</b><div class='tkw'><span class='tkt'></span></div>";
      document.body.appendChild(tickerEl);
      fillTicker();
      tickerEl.addEventListener("animationend", fillTicker);
    }
    var r = box.getBoundingClientRect(), cut = parseFloat(getComputedStyle(box).borderLeftWidth) || 0;
    tickerEl.style.left = r.left + cut + "px"; tickerEl.style.width = r.width - cut * (box.classList.contains("dock") ? 1 : 2) + "px"; tickerEl.style.top = r.bottom - 24 - (box.classList.contains("dock") ? 0 : cut) + "px";
    tickerEl.style.borderRadius = box.classList.contains("dock") ? "0" : "0 0 8px 8px";
  }
  function fillTicker() {
    if (!tickerEl) { return; }
    var t = tickerEl.querySelector(".tkt"), w = tickerEl.querySelector(".tkw"), items = tickerItems(load());
    t.textContent = items.join("   ◆   ");
    t.style.animation = "none"; void t.offsetWidth; t.style.animation = "";
    var width = w.clientWidth || 300;
    t.style.setProperty("--tkw", width + "px");
    t.style.setProperty("--tk", Math.max(8, (width + t.offsetWidth) / 62).toFixed(1) + "s");
  }

  // ----- The secret code: up up down down left right left right B A. -----
  var CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"], codeAt = 0;
  if (!MEMBER) {
    window.addEventListener("keydown", function (e) {
      var k = e.key && e.key.length === 1 ? e.key.toLowerCase() : e.key;
      codeAt = k === CODE[codeAt] ? codeAt + 1 : k === CODE[0] ? 1 : 0;
      if (codeAt === CODE.length) { codeAt = 0; playMatrix(); }
    }, true);
  }
  function playMatrix() {
    if (document.getElementById("syn-matrix")) { return; }
    fxStyle();
    var el = document.createElement("div"), names = (last ? members(last.fam).map(function (m) { return m.name; }) : ["THE SYNDICATE"]).join(" ").toUpperCase() || "THE SYNDICATE", done = false;
    el.id = "syn-matrix";
    el.innerHTML = "<canvas></canvas><div><img alt='' src='" + INTRO_LOGO + "'>ACCESS GRANTED<span class='mfam'></span></div>";
    el.querySelector(".mfam").textContent = last && last.fam.name || "THE SYNDICATE";
    document.body.appendChild(el);
    var cv = el.firstChild, c = cv.getContext("2d"), W = cv.width = window.innerWidth, H = cv.height = window.innerHeight, S = 16, cols = Math.ceil(W / S), ys = [], at = [], prev = 0;
    for (var i = 0; i < cols; i++) { ys.push(Math.random() * -60); at.push(Math.floor(Math.random() * names.length)); }
    c.font = "700 " + S + "px ui-monospace,Consolas,monospace";
    function stop() { if (done) { return; } done = true; el.style.transition = "opacity .5s"; el.style.opacity = 0; setTimeout(function () { el.remove(); }, 520); }
    el.addEventListener("click", stop);
    setTimeout(stop, 11000);
    (function frame(now) {
      if (done) { return; }
      requestAnimationFrame(frame);
      if (now - prev < 45) { return; }
      prev = now;
      c.fillStyle = "rgba(0,0,0,.075)"; c.fillRect(0, 0, W, H);
      for (var x = 0; x < cols; x++) {
        var ch = names.charAt(at[x] % names.length);
        at[x]++;
        c.fillStyle = "#d9ffe2"; c.fillText(ch, x * S, ys[x] * S);
        c.fillStyle = "#17e356"; c.fillText(ch, x * S, (ys[x] - 1) * S);
        ys[x] += 1;
        if (ys[x] * S > H && Math.random() > 0.965) { ys[x] = 0; at[x] = Math.floor(Math.random() * names.length); }
      }
    })(0);
    fxSound("matrix", false);
    speakNice("Access granted.");
  }

  // ----- Windows pop-ups for your mission and the gang war, through the browser's notifications. They need the browser's permission, asked when one is switched on.
  // s.popSaid = {what: when it's due while waiting, minus that once shown}, so a reload or a second tab doesn't show it twice. Something that came due over 10 minutes ago is old news.
  var popNote = "";
  function askPopups(then) {
    if (!window.Notification) { popNote = "This browser doesn't support pop-ups."; redraw(); return; }
    if (Notification.permission === "granted") { popNote = ""; then(); return; }
    Promise.resolve(Notification.requestPermission()).then(function (p) {
      if (p === "granted") { popNote = ""; then(); return; }
      popNote = "The browser is blocking pop-ups for this site. Click the icon left of the address, allow Notifications, then try again.";
      redraw();
    }, function () { popNote = "The browser didn't allow pop-ups."; redraw(); });
  }
  function showPopup(tag, title, body, href) {
    try {
      var n = new Notification(title, { body: body, icon: INTRO_LOGO, tag: "syn-" + tag, renotify: true }); // renotify: a second one with the same tag shows too
      n.onclick = function () { window.focus(); gameNavigate(href); n.close(); };
      n.onerror = function () { popNote = "The browser couldn't show the pop-up."; redraw(); };
    } catch (e) { popNote = "The browser wouldn't show a pop-up: " + (e && e.message || e); redraw(); }
  }
  function checkPopups() {
    var s = load();
    if (!window.Notification || Notification.permission !== "granted" || !client || !(fxOn(s, "popMission") || fxOn(s, "popGang"))) { return; }
    var said = s.popSaid = s.popSaid || {}, changed = false, now = Date.now();
    function due(key, end, title, body, href) {
      if (!end) { return; }
      if (end > now) { if (said[key] !== end) { said[key] = end; changed = true; } return; }
      if (said[key] !== end) { return; } // never seen counting down here, so it isn't news
      said[key] = -end; changed = true;
      if (now - end < 10 * 60000) { showPopup(key, title, body, href); }
    }
    if (fxOn(s, "popMission")) {
      var q = client.getQueryCache().find({ queryKey: ["getActiveQuest"] }), d = q && q.state.data, run = missionRunning();
      if (run && d.startedAt) { due("mission", new Date(d.startedAt).getTime() + d.data.seconds * 1000, "🎯 Mission ready", (run.name ? run.name + " is done. " : "Your mission is done. ") + "Time for the next job.", BAR); }
    }
    if (fxOn(s, "popGang")) {
      var all = s.cityTimers || {};
      Object.keys(CITY_NAMES).forEach(function (c) { due("gang" + c, all[c] && all[c].gang, "🗺️ Gang war ready", "You can fight again in " + CITY_NAMES[c] + ".", GANGWAR); });
    }
    if (changed) { save(s); }
  }


  // ----- The Extras menu -----
  function extrasHtml(s) {
    var row = function (key, label, tip, tests) {
      return "<div class='xrow' title='" + esc(tip) + "'><span class='xn'>" + label + "</span><button type='button' data-fx='" + key + "'>" + (fxOn(s, key) ? "On" : "Off") + "</button>" + (tests || "") + "</div>";
    };
    var test = function (k, label) { return "<button type='button' data-fxtest='" + k + "'>" + label + "</button>"; };
    var intro = "<div class='xrow' title='Plays over the panel when the game loads. A click skips it.'><span class='xn'>🖥️ Startup animation</span><button type='button' data-introtoggle>" + (s.intro === false ? "Off" : "On") + "</button>" + test("intro", "Play") + "</div>";
    var voices = voiceList(), current = voicePick(s), vol = typeof s.voiceVol === "number" ? s.voiceVol : 80;
    var h = "<div class='setup'><b>Extras on this PC</b><div style='font-size:11.5px;color:var(--muted)'>Mostly for fun.</div>"
      + intro
      + row("voice", "🗣️ JARVIS voice", "Greets you and calls out battles, your mission, levels and war results. Browsers only let it talk after your first click on the page.", test("voice", "Test"))
      + (fxOn(s, "voice") && voices.length ? (s.elKey ? "" : "<div class='xrow'><span class='xn'>Voice</span><select data-voicepick>" + voices.map(function (v) { return "<option value='" + esc(v.name) + "'" + (current && current.name === v.name ? " selected" : "") + ">" + esc(v.name) + "</option>"; }).join("") + "</select></div>")
        + "<div class='xrow'><span class='xn'>Voice volume</span><input type='range' min='0' max='100' step='5' value='" + vol + "' data-voicevol></div>"
        + "<div class='xrow' title='How the voice says your name. Spell it how it sounds.'><span class='xn'>Call me</span><input type='text' data-voicecall value='" + esc(s.voiceCall || "") + "' placeholder='" + esc(spokenName(fxMe().name)) + "' spellcheck='false' autocomplete='off' style='max-width:150px'></div>" + row("voiceRemind", "⏰ Voice reminders", "Says when your gang war, survival, wanted attack or free duel is ready, when a shop has new goods, when your food, mission vehicle, a crew member or a family boost runs out, and when your energy is full. City timers only count for the city you're in, once you've opened their page there. The game has to be open.") + elHtml(s) : "")
      + row("popMission", "🔔 Pop-up: mission ready", "A Windows pop-up when your mission is done, also when the game is in the background. Click it to open the bar. The game has to be open.", test("popMission", "Test"))
      + row("popGang", "🔔 Pop-up: gang war ready", "A Windows pop-up when you can fight again. Each city counts once you've opened its gang war map. The game has to be open.", test("popGang", "Test"))
      + (popNote ? "<div class='st bad'>" + esc(popNote) + "</div>" : "")
      + row("sound", "🔊 Effect sounds", "Startup hum, alarm, victory and defeat music, fireworks. Browsers may keep these quiet until your first click on the page.", test("sound", "Test"))
      + (fxOn(s, "sound") ? "<div class='xrow'><span class='xn'>Effects volume</span><input type='range' min='0' max='100' step='1' value='" + fxVolOf(s) + "' data-fxvol></div>" : "")
      + row("alert", "🚨 Red Alert", "In the last 15 minutes before a battle the panel pulses red, with a countdown and one alarm.", test("alert", "Test"))
      + row("warfx", "🏆 Victory and defeat screens", "A cinematic with the MVP, the first time you look after a war has ended.", test("win", "Win") + test("lose", "Loss"))
      + row("fireworks", "🎆 Level-up fireworks", "When you, or the family, go up a level.", test("fireworks", "Test"))
      + row("ticker", "📰 News ticker", "Breaking news from the real numbers along the bottom of the panel. Hover to pause it.");
    return h + "</div>";
  }
  function fxTest(k) {
    var me = fxMe(), name = me.name || "Your name";
    if (k === "intro") { playIntro(); return; }
    if (k === "voice") { speakNice(say("vGreet", { part: "evening", name: spokenName(me.name) }), true); return; }
    if (k === "sound") { fxSound("boot", true); return; }
    if (k === "popMission") { askPopups(function () { redraw(); showPopup("test", "🎯 Mission ready", "This is a test. Time for the next job.", BAR); }); return; }
    if (k === "popGang") { askPopups(function () { redraw(); showPopup("test", "🗺️ Gang war ready", "This is a test. You can fight again.", GANGWAR); }); return; }
    if (k === "alert") { alertTest = { id: "test", foe: "Test Family", at: Date.now() + 20000, reg: false }; fxSound("alarm", true); redraw(); setTimeout(redraw, 20500); return; }
    if (k === "win" || k === "lose") {
      if (fxActive) { fxActive.close(); }
      var x = { name: name, wins: 4, dmg: 18420 };
      playWarFx({ won: k === "win", attack: true, foe: "Test Family", mvp: x, you: x, ours: 12, theirs: 11, duels: 11, dmg: 164200, reward: "" });
      return;
    }
    if (k === "fireworks") { if (fxActive) { fxActive.close(); } playFireworks("LEVEL UP", name.toUpperCase()); return; }
  }
  // Runs on every tick. Big moments wait until someone can see them.
  function fxTick() {
    try {
      checkVoice(); checkReminders(); checkLevels(); checkWarFx(); checkAlert(); checkPopups();
      if (fxQueue.length && !document.hidden && box && document.body.contains(box) && !box.classList.contains("min") && !introStop && !fxActive) { fxQueue.shift()(); }
    } catch (e) {}
    syncTicker();
  }

  // ===== Startup animation =====
  // Plays over the panel the first time it appears after the game loads. It sits beside the panel in the page, so the panel below
  // is drawn and loads as usual, and it reads the real family numbers as they arrive. A click skips it. It stays away when the tab
  // is in the background, after an automatic reload, with "reduce motion" switched on, and when s.intro === false (Discord settings).
  var INTRO_LOGO = "data:image/webp;base64,UklGRmI1AABXRUJQVlA4WAoAAAAQAAAAvAAAKwEAQUxQSJ0ZAAAR8EX+3y+3/v9dbKLEpoTKQWxbKbEpPYhSmygllE1VqepBbHIQm9rKpuSgSlSJEiXMQdQQRhiGIYaIIYxhWAdjDLEYFutgGZYxFuNicXFxP1jXutaf+fN+f/4cRMQEiP/f4L/3VjoOV7n3sMpN4Y/V7SEwWN26AL+samskT1a1uoFVDfPhavYphdVMp/25ir0ApCFcxSSWD1avXWxvVq+hFb+sWvex/7ZqXWZg1cKo0g5Xq9OExna1IlWlvV2lzlKUm8YqRZ77q9NxWvWWyxRWJ5IK9GWvFac9W5meJ5LBNek1sTo/TvGjtLZYzuvzIfaBCD2TaWJJN5vFPM9NTFBRqEh/mduTzUJ2hmtztw5/FaEuc3tBpOJgmBKJvF+xUUSDUzH/32Gwlt8Zbl4CQOuUH3m9B5H/G0AsQkJ4n9shzPIaobB8ntNHiHNb6wMfF8JHejDaymkP4GE+bQjdtMf5XAPVvCokxWKU1CKo57Mh+8BhLnVgnLadC8m3+bzH+HJBvGJ8AnCQh/AT3OZxBxCl7OTwEON2HvdCjEosSp9+CBBu5uDgAuQB0xnpH3J4bxI5fiP1ycJ4CVcdkpVsDTrAXQ5PsO/msJvXHumhWJwe3XMD/J3lM60QyKEFKAtyODAEWTYDLP9YIDs4Y9fE1wyiMekDDzJtALigU86zhQaR8Tm2rlikTuzKmukgy71+D7jNJBOEYZzCVpa/Sb7Jcs/q94XyEHfQOTb8kkWcJvg3Qw3zCMsMTzHeyyK0hSMW6086/fNWQmQ+CR2AI6s6ud632ccsMlctthbMfaJ+p3GSy7nsJBj/kbIVkPPnlK0+udXombpi0bbw2m6nlkeL0ADB551H4pcTCjwRm7sfHSzXc5CmrYWzTTTsqZ9V1jL1VaxMRkmZ/8jUwtwTi7dDo92YnvEsy30iZIpUHhknKUrndJyJ1O0F9AchOpxxmuUA4igFJASGyOCm5D7MspXSEYu44V77nRCyuJIo1AbVDz2Y6cTEcCotxrnwIEMrZWMhbba+7PvUcewOiGAaAlE4A03Gf0Gem3J27LaByRS6YjFfDGv1H0OPTzabqClDObiKkEiYZqh+1NC/K4J9mzVSHy6oZ1GzcVFtdviW9psH4HZrh3XyVOcHMYW/TntKaiQW9a1XafeG9T7yL8PB1A1BdXputZoL40ovr5kFnXuJZwPS9xbWi+Bn2GoPhn5E1Hv1xR06budWBV7/9sfxSw3oLLRPc2pgX38/xFos7ltPdpph2280zl32b+96A3ndjPzR5X+fq/sDcpxMc8o4+g/7/QX2Ug3r5zUG/ZvajXR2f05dwoHqDD/Vri/OKwpPZRmTbyXDVS+DWOT9eqP2oX1712hfXRK8ao2DMBp1hydX/etO/xi6WebxeKEdhL1Bs+PUmq327bjn7VdDV9EadI6ajj9zvmA5m+hJNHUdPxhHqILqNg3EQv9t5nQ6NZxe86rn43e7Q9cbOlL3AqR0nWa/8eXvZ483RK7rG8/eHtU7oU1gCm1oLTZRD7udz1A9+9FuK75E7YnSkeLm/Gjv0Zoo6YNHbysdRc47C+6N7DW6dKoXzavOKTAMWh927ou5/PXgJMimxaIf3VUnYeXmenDnDfrVV7+JOd98c2X3eeHV41bTccbe+fGLX0X+vz7aPTg6+nR8cnp6+vXj4dsnfzxczyl5/+2tTllbeM/wCX++fyByvLf17PC86Uw1uathu/nt7z82MiUfVTQwEIu/3ftLZN58fvyzH8aYE9JUV3a2wfnLrQxCiK0Ke0sg66+vj/u+JOkM1CBS+DMsI4rtfnhqtXS3vw5gxljV6+gIPex0AFqARiWGBSXjxqtfl9C9w4qD+uEQ+hPwYQpR8zgCdEzZ5fHDpbL23kFqGJ2c34GaSUW7CwQhyVCOxr2r2unno48Hh/8eHVVqF5c3M6XzS148Wxb7fZR/Xem0G86k0/oayylG//L49Z/310SR9zaevvt03g1zAdrby+AAv3PWnDYdr/lDRu61cptXn17dFyVf3/vnMsoEy6Fx8bPSHwZEjGrvHm2KOX7418Vo2byj2W5OUO2z1xtiIW6+bS2TfUJ5dfRYLNhXjWXxrPZyTSzk345/LoP/r2RXzyRGrZTSWqO1wqiUkhprTaoGpdRspjRGreNYxrFSKKU1WbVSGtBaxzJWOlYAk8l0JmON1krGUpNRayVjpbRW8VTuFHLIqhuJYrtzEcxf6JXnfkE7BLp8y7Qjig4JCUunl4SC3wo7JAhGXq1cY+L56pYGpCj8Pp7rul7HK1HfHfvzVebj4kSo+54/85r1XmlgQnYFePcGC+f3EpzSc+88x+mMOj2ZW6/l1VLU6ach6Eza5Sao7LeLmBk6d8FdDGgdFKAsRAnf0x4M2heTQadX+fQxL9/7OIuAmSP5Z68utcyUelYEBD6EcEeRMpE6ZVaGJ4TXE01yFpH/7Jpk1K8fH9S9aEyQTz2fKCWpoVOEiq2gXYZt9ITiFebZ11Gn4oF0CWd5yHzGNkHI35S4VYbHWDoFaEAyuwYib8Q814IydcvwBFCGKYU3ScbXaYNs0xKU2ynDB4AI1F03P5kSG5hNUrJrFuykDCcJIKyTWU5SspuiHPAXDGW4M8UxeXtO9fT73/vv9/Z2nzx5KNY2xPqasNzOUMtQE5k3fv/94fYfO7v7BwcfP54GvixsrQQTmOlIEeVwcbCzKYrv2PkZqtly/f1lJSjgWXFbBMAMSdYfD0VJe1Z+bw6Mb7p5XRf3DojkBG0j4b0o78BGSzKel0eI9W4+FNcD8H72sQ5FmUc22X+WSYh/8/m9MJK9S6yrotSB3ThDrVxiJ5cvRT0HiWzHVgei3EO72VyJtTxUUTViD68H17WUR6Lkrl3WetmE6GajKEDpCIZ3jmEiSj8solk+8SPbYTGvAWJAa5J1Uf6+nZfhcg7Ebqa4mCEKIgDDZzGHrl2UoToP4l4WHhQCRAFJH3gp5tGzUxlqcyFEL0O1iLeAS/qWmMs7Kz3LUJ0TcWJHEQHe2EvxxJy6VkQZLuZFvLd7ld8TiFzMLTGvnl3W2tyIx1bT/HrIHuZDUf7H9w2jFD+Py/kR6zY8zOs+yMC0I8q+ewWHBjdF5nFh6F8+ngMhPIurvGoQYVwXpb733iF5YLgDHIydXpZzA0D1SfnEjzTygg7JUJT6/QSjwwdDH3BN2SspLYDvv5VNvEo7yucj03GiKkq8c0tqCO8NHQAtDaqdU+Rj/PqgXOJxCvlg/iDKe4R1c0cYB4n0aU620cf1MokHKa/yeEWceCPKutnC+ud9kdq1y3puUIBKAeTn+5k28xPCJPPQJB+Kkj4cYu1uC8tWikzMMnw2kOfly420zU9cFSH6CR5le0xyTZRz3SFVJT4L65uUSSLOcGCjpZ3x5rxSCQHqhYiTRC/bEBiJkjbIuCPsGykKiMcZjgwPOxR9XYx4BfBrlodAV5TzGxkjkbVLSE/dBRouR1k+G4QQRwXdFCSeAFdZBnAuSvmMrHWReQg3MfiA2w8yHKcJcVTIVVHiAbButw6fRClrZP0qsg+w1hm+2AjxAXSaKpkQULPr8FqU8XdF1k8ix6FdkOGTnRBVOr4pa7MEIsJqi6eijB/I/EXk6dj5Gb5kEYeMYyePVhlE0LT5c0uUsYc0dVKqoqgxkwxHmcRbiAKIxtMIaXFTCnFgU06Jwjw0DUS+HZOvIeI4w3/ZxJ8QAqo/mrTitHY5Sv4LOYqcuxBiHs76GY5yEI9JlVjeLJ4NIILp2OZJXrcAU0OgveLEOzQq9nxsWwtnA2MYxhbnIm8HOJWG7J9zEZ9gQsbmolknT1FIn9RxGUSNIMvNomF47Wd6V0zu73ISAVlHC2ZMqrIR+feBWZrK8Cav9Ux3i6VFnu8LaGMtM7zOS/ybpb9Q/sI6SBEF1i00uBne5SZGi2sNiNppqf2iJgZgluFVfusZeovEpQdoQNm8LKJGgS/yE+/t/AXylFSN9b3ShBn+KkA0rcIF4oMGLUFaiSIv7CYZXhYhrOTieA/gMgmx7xTy00KTuZh/FlKUGAJIq8tCahY57hYibFgYu8RI/IR9s5CfRbwq5llCLpYeySCbX8g5ak6EQ/qi+EXNEoq7KAOFnFHgXwXdT+hF8pIwAVMvJTL9XsTp/IivpC6KFhGhwjo0HS8msWjAi4e+ITSlF3EyT/uLZR1bL8zwtoCvRbwqTCyWXaA6NdHIQAFfinhT3JuF8hbwCSeJqJmlkt+HIl4WJ0xri+EzxjBBPwt78/CiBHsQwS+L4RsEwHQ4Q6rv4yxs57Vv0PnslkCMATYWQ4XbU8DxJ4zuhj8ysV2Ik8+LMuwkflsMZwAaIlARHZ2Jt/m8M6Tq8onEg8VQSwATks04Gz9zeW2XtRzvgI3F8DHFGM8Cu2kMoDdyeGdScyMWx18GZXLRdkz9OsCHbAemfEvyATYXw30gBPCAoEdGiUqgd7L8U8R2OcTCEKS6EcmL2ApinYC7TbudIh6X5JyNBdE0SOkDEmQjg+3Vuo0Q//q5PSnJBr8tiHcGsyTfqU7ApZUQO1dzJXp/Lghh1XLpRMNsUWCCxpaNEPe+ztPG2qJoGGbAJGDSjuNsjNwUUG9thBBv77I9Lsvi3DIAUzzQMywjIkPWj1ZC3D9RGZ4sG3GTUKBJOjapd1mgvWMjhHjmWO0snfUEME4EQ+hnyfcfKyHWv6q0x0tHfDVZSkD3UYXAxbaNEGK3b/pj+QiroSSGWeC3MY9zg+jbrzZC/HqS2F5Cv9l0JFoRhVFEeEdM0e4LGyHEyz5Pl5A4SJtKBfQlIPtdUMOCQH/6xUaIB2vLSByn4A1BEw4ixhBSTmfXZll/N8m7IcQzCInQGJ3CgLONJSe+JSQhdZgBRBGWgVKAKgAGL5eb+AwTgDbGWkTGHsUfry8zsQcu6bMm9pJyuq+XmNgkqQGNpWdIn+ligNqjpSXEJZZBinUEPYpVjobZ4dIS2zItb1mAD8SYrx4vKSHe56IswMstqVKAj0tKiB+AzgA6RVGwtICb7eUkHnRhGpqUyVYX0UdrG4jeLyUhNprkrSk2YmIH1DaWkRC/nucUNKzGMlNAJxMMd5eREGtHuUy0FZM0ZbqtxjkAR8tICPHSyyQxxyYggnBAMorR+DZapsH5xjISYrOWIU8Pd0xSSTJH2gLuHi8jIcT7aW6ThFECTLLpILQB9/FSEmK7kZNRJfLXduA9XkpCiH9UPgrrjpODpTSAs7WchNi+tJOGjEGVwUTnZdtZX05CiLehRfrIJnkemWSazDKawNmyEuLBhclNm9MXy0oI8d4jT4W2G+c2NNFbXkKsf4izFd+fEcdY7y0vIcTOVYZBcXlWl5kQ4iCyUOToFUe43ITYrqfMoST5aLkJIQ6jOUndXXZCbDfmoW7Q8HLu9vbmYs1GCLEfpwTg9bw0VUCtm8KreTt05+Lw7vCejRDbVYOP0rqblrljY703Z89Zm4c3A7d//MRGCHE4BZihZ7l9vcuHzfl6ytd5eNk+bTZbVx82bIR43KZYr2MzsWG+nsE8vO3Xbi6rndHw4qmNEL8cFeFMoJVm35q3p/PQqV23r0atxt2g/eGehRBib5LD1FDkn/P0FNw52LttOL1Or9l0Wle96tlTGyG2u5lSdX7MGevl2+39uHJaZ83mWfVn5We/73zYsBDi/oc8Ior8MkfPgEr5jvGdn2fX1ebZRf2y2qo1HffkiYUQYj9bwXO0C1C+zwC9xknz22Xzc6tXv6r97PbO/7IRYh/QpTman73EyXxA1PpYuWzcjOrVm/N6s35ze/LQQogPlHh+nieYF1C9Wq3aPm10L6vnZz8a/bB6z0KIE6teTpFpb26eGT6V7UsaoPtndeeifvGt0aydnt49sRKiYyFzAu6mQ9maM8r2HdApQPTtrNG8+Nm4OP/ZfphBPE3T+X3r92Bunpr+K9kJmW+PjyuVy0a73X+URYjPhhm531brUY9X8/LI0KFkn7O4QL/6/eL8stLfziY2EnnXe07va4ufwfd5eWBocV6uE7sIc7/x+cvnTh5CNHMYGM6G2r0ZEQf95rysGULYKNWpnW3v86ubJ7mIt9nimM9D5xgmfWcM+PMiAAXglOpblnhqiH3ueg/yEQ8zQcdneANDzw0lME9BgkdlOsmCNHigeZyT2Mg0bWP0XQVRh+05Modl+m4Xk+4Dz/MSGxkUFceQ/sfc8XeJzuyURV/BTm7inlUANDI8m6+JdqUqUSVFo4E4JdLAk/zEhg2gOgFEMDO9nCMPYNqnVZ6vKeOEj8cwmslAA2wXIP60Q3uG1N05snxdmlNDpFHcEUEPaAckHxch6nb0AZX2dBFQmnODMdIw6k1Q/kQldgoRGTI+nq+ZqVWWqg343DaU0r4KQBX12UIRM7VanycFMwO7JanZgfaI1Z2rgaKESktGVmKeAHXX8yIFv8xBI/IIgQmSgGcFnYBK87AN5+12pJwg9vDKF8BAk5wMtMvTgjbJV1GbN5wZRBFUSlGxAoIw4ccATwoS2kLZwP5cqTGMmYETwscynCQURKZelJA68ayoroU0TQz35yrAqGkHwMsSnCXMgQIHIL6NAl2Cs7Th2GSMxFylRxgflUnLGf5JIjylF8KfRb1Lsx5zshAmoUQHHmwUdm7hj6VPVQPRlRMBz4t6btVRJsn9eZNA7M4kuF99KKwKxFoT40HE3aWWgBd5mhdF7VndkdoX8xZrpi2SvY/ODO4VVCepvMlUAfRrOgSY0mGvqL/TNJNx2u5chaA1TG4Sanw6wIcHxbQMUz+EmYSrVi+SAcYXRX1PAw1MZyFIMVfm86Av/YnUYb09UMBOIV2DlgrQEPRPLq4CVY6R1WwGUQDPFkE/1EEj9HQ08Psk3xZxC3IIaKIWMJvJ/tmgrofAXlFYjkEDipFYBBCQjF0CkA4cF9DBHDFFQ3fC+FKeRMjiHlqMXOnLOAY2F8Okb8AfAyigld8VTBVMI19ByEcmjU7ggI44KKiaFrmu14+1lhyLOVOmMMAbA5NbCaD6EG/k1UQDRABqyKmUclj3UT58KIj0noIoBhDzhkooz0GOPYAYiIkYw185tRIKDYydIe6NhtZVSDjiUzH/WBhHUczm/CVHMzUE6cSYAyQM4TSfKyx1i9npdAr9AOjr42JIlZ7WLgTwQiwGQhnoWTSRKUYJsJvHjc3IhzYaOh2SHwt5kwa9WxfgRCwKiSaOQjJ2AFo53KZICIj0gAgYIoHjQgCdQhDfQUUsCh8kILMACtjP5BgiHCCaBK3JVEPke1M4K6JCauQCMqArFoQi8CRJlc0o/8ykSJ/2dOBOIkZB5I8c9b2Ax6RLDXjcigURxZgjDUwyxHEkJQx/t+phG0Fn2h+jmAUKvhRAqgoAhtTFojCGzjDEVqegZ4CG5pbFAInUGo3RC2OJAjWFen79lC6KGfCfWBj602/CvPOfk2KrMXbU9U6Kg7XE7Y8VwCQOOcvtB+ZRgPGlWBR6V2R8Uc2gcBLjYydi+tDQR9vAYf9D5+5kCMyo5fWW1BjjplgUDZHnds0GbjtEhN+9Toc3hh6gTIEPg27l6KX0XIBmTq9J+oCXaIqF+ZvIe69rQX8InWa71b3bswAiCUqCN7w5bkftOwVc5/OKZAAggRdiKX4amyRAt9ntdgOTw00nADTGsN0+GwduP5hCN5fX2J+Ipbl1mogCoNHujx3X1MVaMm659XbUarg0cPJ4BxML975Yqm/7GJvtG+cO012ajvHCSeW27nQvr2K/6nOTwxds9Z5YvoeTRLPf7LhPDR3QOsEkUjM+tYZuPYL2VZN2tkuS14bXYjk/rOju2Ok0w12DR8ZZoytvfJyzusdVhvtbPhI0gN4XS3zryzDqjf40kBqnXDv7E/A8GdGz2roGVKQAwhdi2T/9r7WTphOg0OBRbbRjpaHdCy3ejAAckvVHYnW8j23sRXwl+qFRXmtYu5iafm1hjIDOC7FSPkpEpuSBK+sTwD386GMSECXovF8TK+ZZwigNPpIIhtc1Z8qlSQDRt12xem5hO00ocAPVrGA8NG3sitVUgZT4hvTeRJP+xLCqNjGObRReb4jtryvMJ8xKWjB6NyR1QASry0vSrTqajMGqskXRIQQMcVYULGWQchR8twFGMKW5kmib5AwuZsGs1z9tTCwi0H0uVpAQUEht0OhrbzzwnGnj4rJabV6ndDGerxwuRg3g1Ib9KBpNiVw+9NvVdt/1RwZp4nzF6JGqh+1+x6nfurfSD31Ju39Xr130mu3q6Y8ell9XijZG1W20bzq+4329c/1gCnXoXZ/f1Abj2x9++8tRP0zheIVokYzcTtfpDYbh1O8M+0xDlB/tdzud68uhjn/U6t1vF06vNTbweWU4Bxi0z9ud3rgzHA/Dsev7EMmpP6l8ag2bt8OKe3tSbdx2vFa7V7lOcLQinAD9/nDkub2R1+j5bv1yKsNA6VDO6JxXmr1Gq33lfG/dNG6cfs8bDmUA8GUl+A4Qhf6d6zlBGEnZqgwCJSMlJZHq1a7fVYbfryrn1+3QRw57w4HjKgVQXwHqMPz4YlOYN559cTVMujPCmWQa3TTO6j+atXazAsPvuw+EeXPnsAP9pfe8syMy/1GBcRArcEO32uvcnjZqDV+ebYvM2/WDZZfz+hmMfYJeMP5xOuz1Ltq6siZW6K2AwJUB6sfHs1YNtSNW7ApSK82PytmZHorV+wNA+OW8Tl2s4vuAPq7QEKv5CcwOGIpVvc+oh1jdgd0Vbptzscp/Ef93MgBWUDggnhsAAJBwAJ0BKr0ALAE+lUSaSaWkIiEotazQsBKJaW7uqRAOjQ1Q4mYZ2c5D/lH4X+BP9q/Gjzh8jXx73F/cTmf9fdzNOf/X97/ym1AvbXmuPhOrnIb2AvaT7T4Fup34v9gD9YvQ3/i+Ez9q/33sB/zD/Gf9v2Yv8P/4/5/z6fof+o/93+u+Ab+Wf2L/x/5H23/ZB+5XsKfr5/0Pz/RihQfaeai+BryXMXlvdmy9FGpALpXLdFkPQM0UdvgK/pvyBTyHHB/90XbZKMCivu7vydPxVzEV8MfCA8ciftYCO0uVQYY+lvET4570aDsnA/CQkjak4AwX425kWSKNA6MM8cg07AFqkDo7N5zEP0Z1qCXIX41y507w9ckiJF1O/HviYxfY6Gf84D3P43ORu1l3Yh1nWD+no9/+xqYeNMqwYdhtG7hbf4jqZwyBWEKrM7vQQXgcZmyk84n2Prnylw47PCDU4Yekex7Dhp2cl64sLyFUcnOJ61jNACUq5yNAYLPfoonOxXYEvnqAeUQl82PUOtTqCt9ltAM1f72R9aUSn/BJvf1HYca4XUsC6uQUJLk/TombIH/Cqwl8fQJDW9AvNaVAralhSOPB2uQM0jl/pN704wj5KfLnMgIwUJF19HSbzBHunF19iRppkeDzqyTY880FwZMGa07DgTEbBlERqf7rHV0BwGbgF0YlMOccdMLzSDdkuNqhWV5UQ0L0tOia9zCDbWJy8Xop/MEVNu/BgZQk48WrWCvLvPDLBKaQxYjlB7EBhsM/G1Rqc/k2WZC3IHoOt7OugsLgVlIopngNZO4IvB9g6tziQmvxVkC/VWjrYj3hJmKMCRZ0fwrF/jub1mZExId0EdWzmUegT+M8UgOevrkKz03ZCDAMfoHL6YkuEJ9+hI+GzIQDeEuHuF4Vzsx84/wnkiS1koYk0hNSDpCIK08PXbkWTE0AHcHZv0RLKUOEb05qsWZKNEacYcjRYZLEPm6T8Y7l9SrTPMbUW2HbEULKf/5Vjuw/+vEmAN9aGHkPBCzrlWSEcnRfcxNE1Ojeg4biVvI7ar1u1WzcChMKdSXL+noC+D8HthedXRjQgITOYNhB9RbereswIs4OP7wZPnMZoSx1qocLRRs1EvVLCHIbaHHRGiWEVnYEh7Mv/jlWMol0gujG/kku9lYS2WtTmJ86FK2r9NIV6YQRQ44XdkjKZzWLYjW4tAqQp7vpQAD+3w2nuHnANF98ninGwgD9YtzxkjJ93NXenGZiQ+ECnO94KUmg3JGuNhatNC/Vx+JxJrzwUa/dariu8/o7CMLOtjxL2vb0rDxHsIz4ugpMBB7zXTlRZ5AySmfNVqbDZwaEjw17qPq4ItR0nelpM2IywIP5Q4cIxVfc+67FtEpi7e7rj0FTcqMjdcQJKi2kJabj4oZRLDEgJNHtSV8v3dMqYfUFQo85tyVlWiIMm22mjgX6EGL4nsP79WdOoCs9w+kwmZa5Q0oa/WjjrxdTc+9lfRWBMUGon07ztnSAzB2lgbKQpsmy9dLaivLWdyuaxBchP091Lv3fZobuOFaH2KgAC8NSi0BArjCWR0QQkNEoqSxrf4wykjwkohFnUlrZRkargfbA3xi+WRwyW2mIViLuVrXy8w6HWFi95bjP0XjcLhP55Ni2hgagK1N0k2pBWj00r2DcnXKhdJFeODrkpUB66nyFgxNIdeV30XnZbS6UXOP93QWhE4Yp9JvWTuRuUBiK59kr/s07xmrsPU22UG0zp+pwX9oOMU80QqtP+lyN0FQPbim34oXaDZvKM5YaiYngCnOGZ47/xW0wCXk7jGd9KrhYjZWcuquHU6zHO1kXAnS5vgc9uKArmGcoTKwm6YkfkT6+NgnTMmXmR83UPJO7D/yj7OV0+rPhStboL0okn4WnxQ0ofm/lffRr0rY6QUq/9L/dp14My1bt+4hcVyZzatEENWIIs8C8bxgJfJ+ER0b7L1FaSvtKpclvD0nu9cu2VssT9X3rnmCtgVnQQO1nV8XeuBe4s6W9trHjV0klH9mGx4ld/m9f6gbz0Z/lxfKWJXh8tQWd5d2zeQMfApsm1v9pDUHNYXvPjhLi60j68CXnWMC9G0MVRsF191owMC1jVSdRj98k+REj3X+UV/wJ7+jxr6PBggQs10QJwL6RT7lmnafpu4D6wqa7wuFFP3L9DBK5n/VwJZBGaKgX5fKvBCsBg9SY+oDFvtYMmR9jY8NCeTavJ+ze3WRt3IZb6BiAgBs9cTGAp5NYiifd7VtX6O7EPBrg9sgFThQcJsfIsQl4Rb+D+FjBgZ/cpI7Cz882//OjfZlKfdqFLbLIcZflhKkWRZVlCJB9PALs36Ubnd9XzG51MzgT9n4m23l7AMdS5caCkjGXutqBPTxNjtTLSjqO/DY2eGFItr6zFNpXHlxc6CsYBLW3+Qh+NbocjRIRg3bfuC4m7EMcxJRZZHGHOwiey+4dh00nR+eKhPsZ5mmlA3db/dpYvLgsIaB6iNt2tfv28mLilECpmksurkrwcWrs9xX3WHV7w40xc37k5uyCapMYwZqd+9NPw0S3XYYA8lFKQiDHnxRTHxz+cSMZ/zuW0JjmdaDCBMhCyIbi3agHIAM+krpZ//SWw/xX+reSLjA7zy81m2bhXxyUZ/peIcqb4pAk/9jnpWN/NJqpJWao1d64bdSMBwvUB4GW87tGc1RlY0gfCyYGg0mWKaDtxeft5zbYKv/tXDdCvSVs8GQ603L8zz2jui1rSsCE/oDZAv1ccFbQIWuLYlk6kA+FkXTYFXVMY9vkt54UJ10RDyIHbUwsCC/rgPOI6eeu12rIef6ohecQ/XiGUDD+eWHdFywNfV/lXU5C+yRzJbGxy0xPhdWLFolA6MK1cH1GO8ZhEKoCT6rAoMNBo/B1oIuiA0Hj4NRkUUgOt/gowo4F3fMGefCcpdyUSkGrfbnP6CAi4ruTPRzDxUNPlRgSA+/u42xMxRGQTvtjzMmU3+b8c5Kyq7Z/xTGUSscRMWiJBfhl0HqibQbkCx5lQWrfUOJNZaXaJVga9omg3sxpI2zd94R14vuIAlMnUu0iCIeJ+G5cQED1+Od8wqOA9/t5X4UNwjHKp25xQV5GrCNJRJwj+ODZTUiIxddefrOVZYWTVeZJjHdylSqwqA/U/m3SBXOhMrWqa5xbi4Rv3Y2QC6kLnhcb7qCIsw0F2Vnhp0Vul/BETTqJY5jV7FVpeja+lat7Xbd5HBycncz5+QhpzKlyOUVkUyaps/y8A5gWi9Mcopb1SkMHln7WtbfzauJHxCXFboOfS/IUhoYKmht2l+CX8C2q2vg5nIW3wfFpK094BHw4d3sIJynn4kb/d/a1/2DoN2s7K4h9eN+kD1IPwLo6uO1N2vwkJIJnWCWfWdaVrH2xWF3owGiCR0gpkI8dueBRzzeNlv1jSwL/55JBGgGLy5vWzQMaG2IQhcDALHRDCc1Ludt0j8tmk5Uer8fB2iYtL+pgMUAxoSLy9aoAgiwsAMRmOx3XqhD3d94+veIYg/ULjRtPWpzsaWe1Gm+oW6ciGzyg/Z9cvQiGALWVNLjA3P2ie7wMxzkDFjbEJErQaGDTNrdEF+cxheE+SbHW4VuwjsVzjOk6dPjXLpPxQvXdbGQlMlrFWV17XKd1KACL61qz9uCjyStwKNOJt2JY51UrXU6bYEmWb2mnYLahaQtGf5IppXV8kkbYr3US5zNMbNlXc9quhz9Eobr7Tq/eU9WeluPcOnGdERml0HEmHbbEnjIlbJFdthPzL36W1oX3Ow9kA9eXNNIIQ2GcWhDiET7QqePbeEjfy16hwLrcGMsIYQiaVnYJZKolyp1HvMiX5tO4gMgwedmpbfrjl6/FwcUk8lI6RfBtLruKdW0fW1mILF9I2kH6C5VnAy/SNmG/kjUIgWkI3w28pMvk9ifwK/WXZljohSbc4Uk/TdvX5CkmiNs7UkTGq3QiyswGlGY3o06bvBV/mnOiJ6o3E/YaDN0/vyDhffXpmaeyFT+i75r3+STaoZKTU9ae9aH4cj3quTyb/GSHg7Rr1sgK95UkuZY9Ra3XPq/L3ZENpWTiCj+xfFkqHfi+4CY66XDhHZRAuHdIDna2SmqmCnIz+KXbR2ZfiNw4PqZJrWSwhXuK7t0uTtegldBw2r7ECUoa4dHdjj+/TsbsdB3gWWNbM6ZcErLF1yoJEAJ9YD6d1SKWOEAH2csrRZxk2p0yof1v2iyT9tRi0cmhfpU1qvboRfkKRrHa5BEICk89W7pV6B9e3ouZd5H9qQfLKHHYp4KxPUnlmg7KJgfcTNF7XiSnIQM4hqv4wfC2tZNwJfRTBnzkBxAB0O7rT2ydK4koqzQ8UmOlXsf21nrniE0Tj8Q5tKaCI2QrBpMJ40Lx5rr/4tEQbrqHa+zQsmFghAdt+BJsXw/m2n5x40v7RL7kLY76G+W9d+23sLFOcTBpu/H589NNwhC5SODFmqOsX3LeOFM4iZO4NoEL3P5MXkM+1m4ZTh/smQ+L6s9ZPpZZYSUa/FJosx79CZxECltfL0G4C4vgr2F/GNHwQO1Dv+KKeZwjoshkV/2Y08aS8n/N47ZGBzNNSjzzyh6nOMW5GvdPsfrDhQ1IU0wRofRVHpNEK1MqPcdB8WwCiVQZTtNuDUHx8xDGOOr6cPw6gJq+RZZj0hL/UWipPIVYpL3YrqLxSf+JNKVmOj9CtcCW09JAq/06oBje8VbnBQi0zsQ5sjWwjS1iDW7t9oMn8DReatsf8O1K7/9L4yiCKjEKKd/WN5up9mQpq7+qBFvuin3zDXEtv4mgQ7mv04TyA817jzLCMb8YzfxxVXnto1aKynsFYF9E5hnpD2Ln+d//om/ee1Y1BPun8LF+oCv16ZhgRNE7+IKJmLJ3UbcPM6UGgtsipUh4U8P7QcIkKfRPic6Y76OofonOrvVBpNrqtMaA1kPsangeAw51EPNHsGmixWOAU5INH8BdxnwVoeZozqffoHESvz854KXPgQEiuHGhIv4zkFhcAUWbI7VlpzOfpDnVryf7gxXlUhsxitRgMF2QfOZpze4posgwTBlJc8AgyY44vGgKO3d9a2mHfyqr0HEkUL9td77ly7cUKtAKvBZcbdpNvkakOx+90SwjBNbOIux0dDXssZpLJjfoDq9iy91zvRdW5InFT0Pyatw+tJKViEuD86DVvo+HLemK4QQiSKWR4CklaO5ThsS96imeEek1FVmDwAdWNWcGHgofKFdGzytpcVZPkEzNpLGTUjUqmySNOCtOV7ogIA3sO4nlqkheaimEuOJeFOZqNUc/w9nb+cCauwtbA3Kb8fGcn5HSsyPuUgwfuLCRxiSWx0iIVD6+31jSp8B1J2PDzAHYwHzcH17VM/acQebv06EY0N+fi5WM3ZmRdpEjevQFupLhzYAlTlK2EJ96U+YQia7/v//OxWVjLWmtdoqsHUV12V9HMwvOelvKzsbFJaHYUkXcUyTLZ7Lqc7DYKPjDDCBP6HjDoD6h55yhUPPcYfzCkiErNWBF8zWGpewTyPwHsE/pr0kCWV8hkvzy/RTNQwis2UlfJAvJKmSxAeH8PBWcE+Qx4zuiOj1q+V+Wn8COI6TKw7fa7GnxtmDkca9LQTW0CrgrBFjq7YfsYmDA/Q76oELXGxg/JR5txT2Hkc8242srGL5yK1JTsKP30WiCnwc7hVKGkBpVTecypWvmHq3sNz6yUNvDWzk87ODT5fZS0oa8Xiu9bIbaaxeFXnyioT4+CrVi3hZP+cfrmfzXVEYGyCXn0Q93t7nCGApe3N2BGMj1JHwgrFHtakC+TYIVPpcXHU6m+WPcf1Db+PNsSpLb0ufiKSJ0C2EEWAOBnQE2hONlxyX/JIDguSj1j7w2d5imVKXfFvylov/TXVBAS1HIX8vSZnpPiio2V9KvbUE63LpeJRw8PGE+QpvZkozniauwOh/S3hGaT2JYMATL9e9ekdwLNErpnzmNbugR+QYXm5EYj9kLwGxd8K/KY4hSpa8CL6xz4xEKElQIHdDjzLWG/KiOJArixDlcjlyjIFqCfm+WxYKpVRDN9Sj25TEnG2PQsJcU/DcV/L5YlMzS3MKCp13SJ+pcpON0GINzA+dnw3rX1cmUvmum4qdDN8DwWb2sU4N960O1/U76g3UFCNTYm1ew0+YYgyF1Bb6lkcq2BYhiDKvXPOQKhpsGAGASx85TuHhURD5p6g3Vw5PT7XGrDJuVKCLD++AZvo+kjj7Y8AqCQeka12tdJBghsQK3JLfL+yrcL+/lzyZAC0YkPkdcfeODoaW7g+8+ZdgQa2Q1pXOH8rtqJAH4JnvT5+maBhUu3I0naZiP2fqEoexA2MUTkxpnZoAZE0ea9UCixc+zKtvW3KHlUkJHRYmTv374oWrfpOYmzvIE0OznAdlqDi4pSxKiUTjIPyogDXKkGDU+2uhiZGvdSXgPzrFNqDRSx8z8NNpQ2FJm7rW/LPTA9Op9ljiUx+mKGeNy2UGDu0pTT3vbjo0BV67rnyvzCMohA0VKUkzvfnqbRPGBr4qyAKvG/eYwCFmgRECc6FnE4frTVKO4j9WmDrASYrmtWqnAzMqse926eJiZE0L4Z5MoyvfGoAHliUDV2txaxAnZ6RZerBdC+y1BW++Z8WeFLOFcW8fhzVKsV0b8cc6/DgLjFlH/Ze1bjhKySUfCOD5E6stgAwa234aFYYJqsz9LbAlUhh5QJuyHm1XBKkXxirn1BhVLkKb2F9xsu0rPyZVrK51ZOLA0ONorm9XcjEcbeIsQ4Zjq1u+Rtl31K0/J0f1d65VsNUMobvi8fS0pR7K3LRucaZ4Uji5744nEyAOK0w4Dbb44ggmWS8mJlvmHM7QLwkMGdStevWYGl006djgoxUw/BHhoyA+Gx2Eh0BNcAQzu+gkY7hLwiEbcyw0W7nbCa6rfHb1fi1idaFoR7UUdf3VH9erWjbVSYKOocB0zOsIzYYfrAaSo6XOM9OdQyKYtdTEnJ7vbBBi/BGnjniOKsayhD683ThivbVupCL/5v1tBD62WODFPuv8iIBXIQ20ZMf5eklZXfrKSae8SSagjWQl204oVHfUopNJzsdYeQm4tmMixlHpoOHfH/kQiK91mVOcmqhDtj+AIMD5HeciXUScxT02RIatFG3y8jX/i0FSLLzwzJJGrxq45tXOw2X2tNcm1ou8t4rnfGAg8KMXm24hnooqjgUw2lGqqWcvmhRexwCLGkEQ1Nb+0ityDPu2RS/WUy1PL7rNB5SXnm4FH4X6hLpyOWPzj5SodEFtrjBCJ8LBNXugQM6Du9ctJQPOlN8IQrt5JWTAxo5EWUNdpui6SSfjyODe23imm9XscwEtOihGJhutxPGFU3hlMeYyPmqkKP40cBoXCPeKAlOz/rBcB8vK63gaOKfNWYkMYewSDXAb0Oybccq3E/4QDreypkaCp5+qPonj7E/kd48c6TSr663Sb1FhqUWfaRxAS7eSeHdUxwUGBnpd3Ho8ZWZC37H5amFJTOlGZCuE4iKq3zRutzomM12QXuOi/IyUz3nU3VVNuCmcy36UmVS7nHO2VVHeCb005R0oOJfKawdAtW9mKirE+Ts+96XZ57o2iocKQ4A3calFWblPCtbkAAUvbhYn6sWsr7S6J3i9UkU4ruGJDlmfU+8eH/3RuXhNKBO4H2JnaGQWTgZkHW177fsHANdQOCLPV6HeDt0L0+6ne9N+aQkCcHQnGp/AbC/gkxe1u4kCKv1lroOzq4z/tX2CzMG/NEXTtPTi3VbnbLT1rmIyBJms/hzaprbixdJoZOKLxT/VeLV8MMlTRY2SXxsbpIwW+zDyG0x+KAIgjhI8JY5z0V21Wy7eR+70ywAQF/EjUv6f25o9I+meuk5Ngc7RrE/NSgcN3YzAne6BUNqkt1b78H+vLG55ouXAzShLCEPyA6aRm+t39dvF6hHBCb2zltksULjV7k4/zoILSmqleq7yrBLdDV0ekUc6DktS9wDqc1LSFcvosbIb8Evharkk/oex3D+hZt9CFe3MlZl4zc38sUTH6ATBoc8MPJ2HZIquxdK8S8+6fkUYOnclm8mld5MnVFEiMZaLVuHSkZTv0QzovZHe75CYCtT9J5Aats/yDdJFRnUIvnUa3YOs0KVxNEQVWAvkIbwbEHs8qZ9vJW7XsasDG5Eesq8qzTGgwSDZ0KscNTChciAhP9hKH4cphUZspYIoy8Odz7prAI/5mKZtagtke5dJ89X1JZH0lPvdHdJ/QAI26twKZeQpHOGXga/LIpX0ED1hfliypamoX5vaffsxmo2qQdA0CUz79zaIoD6Osbn2WBXCerUqIdhQM1tXed9GE/6887vIDZLJbCVL3KKXO/ZM2UnqpM7qRy4dMk4mNK50cP9vW7sMkwWtdjPerWAfV+xb68a2cb2RS6jaR8xnw4fyThphR8F6XVFK1+3EXf42uMV1QJrS/xqKLgj0LY54Bai1md5FWS/w17lWpIGJH4BDPbVZQHK3DnXwHiLAuHynzAT+OsNah2rDhVkhizBm52s+qPpJzhv7ntvRjuqiLzDoEA2jeTCpGSyK9tsH3ML/hopSDygCf9onxfakicHnKeOjWOj4UWH3Np/02X1NY5Gp93u411DVibkMOa5pPCKMKgHOKtkRbKuk/E/2EORgUX+z7LE5Ely7e2gcd4Z2a6tj8PtzyJJaRPkcNOdntPZYTBkUEdcLkLmZRDcpHqaoq97YPBcnPouqG1ziIH0BwpdjEUFTbEGHUOUtsJRcHmwzjU8ryWwe2g5h5vmRniXBdbI79uyztnme7CU9Fu6PP1Z3nd8kRXyEKjCvVsN6p6vBQWOXZuP4QyjwcMqErKlwrz471p88D3M6+kp2chHPA6QAOHn85/eGvnbicLu2KNG+v3UtR/iHi23WUo4f88dgUayK+S8xgQvV7YUEmZ8H1s4eL7o4Q1tvN7qFpY0S17UWMFk4VrWPaLoBUB1pxiVkUKXbieeFMpAYgNne/EAElMa5miB5TNta5mVvg0aBCMD+qa0x/BHnEZap0FJhULrb3EQ4dE6ZwPYUz2rje+Uxv9/6Ue+4As+mKr3LuIlhh6IoODYjmXr5qwmOFD19RRcHvl4xrY5O0WJssrMTcZgNQqsj4QeF0Z27u+dWEtFeYtSRYRF3bzKlsOopZgmWkCi+b+T33JNHHux9CwikcnAN127hqAGY6lhJ7b92aajyY2jGF0LcxvNsBdaZBrprHV2lE2EYC5sVzu9ObSrUV3W4QWHqXpUHV61itsqNMgtkWZ+U4pIhsHkS7XrnE7tBBcGsBunhL4NBNJF6Err0/EQnTvNq+UNbx/FAE+cvF+ke3x7sddwoqUGtKVqjE2OXvdqYHHwArYygX21/cdt1LTq75lKwZEdMDk8dSGs9GxkxJaU2ilFkHvPidj66obgzMSinykVRR0QPAS7MaJ9AA";
  var INTRO_CSS = "#syn-intro{position:fixed;z-index:2147483647;overflow:hidden;cursor:pointer;background:#04060c;color:#dfe6ee;font:12px/1.45 ui-monospace,'Cascadia Mono',Consolas,monospace;user-select:none;animation:synbIn .25s ease-out both}"
    + "#syn-intro *{box-sizing:border-box}"
    + "#syn-intro .ibg{position:absolute;inset:0;background:radial-gradient(circle at 50% 30%,color-mix(in srgb,var(--hud) 26%,transparent),transparent 62%),repeating-linear-gradient(0deg,rgba(255,255,255,.035) 0 1px,transparent 1px 30px),repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 1px,transparent 1px 30px)}"
    + "#syn-intro .ibg:after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 45%,rgba(0,0,0,.72))}"
    + "#syn-intro .isweep{position:absolute;left:0;right:0;top:0;height:22%;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--hud) 14%,transparent));border-bottom:1px solid color-mix(in srgb,var(--hud) 55%,transparent);will-change:transform;animation:synbSweep 1.5s cubic-bezier(.4,0,.2,1) .05s both}"
    + "#syn-intro .ic{position:absolute;width:20px;height:20px;border:2px solid var(--hud);opacity:.85;animation:synbCorner .6s cubic-bezier(.2,.8,.2,1) both}"
    + "#syn-intro .c1{left:8px;top:8px;border-right:0;border-bottom:0}#syn-intro .c2{right:8px;top:8px;border-left:0;border-bottom:0}#syn-intro .c3{left:8px;bottom:8px;border-right:0;border-top:0}#syn-intro .c4{right:8px;bottom:8px;border-left:0;border-top:0}"
    + "#syn-intro .ib{position:absolute;inset:0;padding:18px 24px 16px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:6px;will-change:transform,opacity}"
    + "#syn-intro .itop{width:100%;display:flex;justify-content:space-between;font-size:10.5px;letter-spacing:.14em;color:color-mix(in srgb,var(--hud) 70%,#fff);animation:synbFade .5s ease-out .15s both}"
    + "#syn-intro .ihud{position:relative;width:var(--hs);height:var(--hs);flex:none;animation:synbFade .4s ease-out both}"
    + "#syn-intro .ihud>*{position:absolute;inset:0}"
    + "#syn-intro .iglow{inset:8%;border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--hud) 42%,transparent),transparent 68%);will-change:transform,opacity;animation:synbGlow 2.4s ease-in-out .9s infinite both}"
    + "#syn-intro .iradar{inset:13%;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 62%,color-mix(in srgb,var(--hud) 55%,transparent) 100%);-webkit-mask:radial-gradient(circle,transparent 58%,#000 60%);mask:radial-gradient(circle,transparent 58%,#000 60%);will-change:transform;animation:synbSpin 2.6s linear infinite}"
    + "#syn-intro .iring{will-change:transform,opacity;animation:synbRing .9s cubic-bezier(.16,1,.3,1) both}"
    + "#syn-intro .iring svg{display:block;width:100%;height:100%;overflow:visible;will-change:transform;fill:none;stroke:var(--hud)}"
    + "#syn-intro .r1 svg{animation:synbSpin 38s linear infinite}#syn-intro .r2 svg{animation:synbSpin 9s linear infinite}#syn-intro .r3 svg{animation:synbSpin 15s linear infinite reverse}#syn-intro .r4 svg{animation:synbSpin 5.5s linear infinite reverse;filter:drop-shadow(0 0 3px var(--hud))}"
    + "#syn-intro .r1{animation-delay:.05s}#syn-intro .r2{animation-delay:.18s}#syn-intro .r3{animation-delay:.31s}#syn-intro .r4{animation-delay:.44s}"
    + "#syn-intro .ilogo{inset:auto;left:50%;top:50%;height:58%;transform:translate(-50%,-50%);filter:drop-shadow(0 0 10px color-mix(in srgb,var(--hud) 55%,transparent));animation:synbLogo 1.05s cubic-bezier(.3,.7,.2,1) .55s both}"
    + "#syn-intro .iscan{inset:auto 18% auto 18%;top:0;height:2px;background:linear-gradient(90deg,transparent,#fff,transparent);box-shadow:0 0 12px 2px var(--hud);opacity:0;will-change:transform,opacity;animation:synbScan 1.05s cubic-bezier(.3,.7,.2,1) .55s both}"
    + "#syn-intro .ifam{font:600 21px/1.2 'Trajan Pro','Cinzel','Palatino Linotype','Book Antiqua',Georgia,serif;letter-spacing:.26em;margin-right:-.26em;text-transform:uppercase;text-align:center;color:#eef2f6;text-shadow:0 0 14px color-mix(in srgb,var(--hud) 60%,transparent);will-change:transform,opacity;animation:synbFam .9s cubic-bezier(.16,1,.3,1) 1.35s both}"
    + "#syn-intro .iwho{display:flex;flex-direction:column;align-items:center;min-height:82px;width:100%}"
    + "#syn-intro .iwel{font-size:11px;letter-spacing:.42em;margin-right:-.42em;color:color-mix(in srgb,var(--hud) 72%,#fff);animation:synbFade .45s ease-out 1.75s both}"
    + "#syn-intro .iname{font-weight:700;line-height:1.25;letter-spacing:.05em;color:#fff;white-space:nowrap;text-shadow:0 0 16px var(--hud);min-height:1.25em}"
    + "#syn-intro .irank{font-size:10px;letter-spacing:.2em;padding:1px 9px;border:1px solid color-mix(in srgb,var(--hud) 60%,transparent);border-radius:3px;color:color-mix(in srgb,var(--hud) 75%,#fff);opacity:0;transition:opacity .4s}"
    + "#syn-intro .irank.on{opacity:1}"
    + "#syn-intro .ilog{width:100%;min-height:104px;font-size:11.5px;line-height:17px}"
    + "#syn-intro .ir{display:flex;gap:6px;align-items:baseline;white-space:nowrap}"
    + "#syn-intro .il{color:#8b95a7}#syn-intro .il:before{content:'> ';color:var(--hud)}"
    + "#syn-intro .id{flex:1;border-bottom:1px dotted rgba(255,255,255,.17);min-width:8px;transform:translateY(-3px)}"
    + "#syn-intro .iv{color:color-mix(in srgb,var(--hud) 60%,#fff);overflow:hidden;text-overflow:ellipsis;max-width:68%}"
    + "#syn-intro .iv.wait{opacity:.55;animation:synbBlink .7s steps(2) infinite}"
    + "#syn-intro .ibar{width:100%}"
    + "#syn-intro .ist{display:flex;justify-content:space-between;font-size:10.5px;letter-spacing:.16em;margin-bottom:4px}"
    + "#syn-intro .itrack{height:3px;background:rgba(255,255,255,.1);overflow:hidden;border-radius:2px}"
    + "#syn-intro .itrack i{display:block;height:100%;background:linear-gradient(90deg,color-mix(in srgb,var(--hud) 60%,transparent),#fff);box-shadow:0 0 8px var(--hud);transform-origin:left;will-change:transform;animation:synbBar 3.9s cubic-bezier(.35,.1,.5,1) both}"
    + "#syn-intro .iskip{font-size:9.5px;letter-spacing:.18em;color:rgba(255,255,255,.34);margin-top:4px;text-align:center}"
    + "#syn-intro .iflash{position:absolute;left:0;right:0;top:50%;height:2px;background:#fff;box-shadow:0 0 22px 5px var(--hud);opacity:0;pointer-events:none}"
    + "#syn-intro.out{pointer-events:none;animation:synbOut .6s cubic-bezier(.4,0,.2,1) .05s both}"
    + "#syn-intro.out .ib{animation:synbZoom .5s cubic-bezier(.4,0,.6,1) both}"
    + "#syn-intro.out .iflash{animation:synbFlash .5s ease-out both}"
    + "@keyframes synbIn{from{opacity:0}to{opacity:1}}@keyframes synbFade{from{opacity:0}to{opacity:1}}"
    + "@keyframes synbSweep{from{transform:translateY(-100%);opacity:1}85%{opacity:1}to{transform:translateY(520%);opacity:0}}"
    + "@keyframes synbCorner{from{opacity:0;transform:scale(2.2)}to{opacity:.85;transform:none}}"
    + "@keyframes synbSpin{to{transform:rotate(360deg)}}"
    + "@keyframes synbRing{from{opacity:0;transform:scale(.62) rotate(-70deg)}to{opacity:1;transform:none}}"
    + "@keyframes synbGlow{0%,100%{opacity:.5;transform:scale(.94)}50%{opacity:1;transform:scale(1.05)}}"
    + "@keyframes synbLogo{from{opacity:0;clip-path:inset(0 0 100% 0)}25%{opacity:1}to{opacity:1;clip-path:inset(0 0 0 0)}}"
    + "@keyframes synbScan{0%{opacity:0;transform:translateY(calc(var(--hs)*.2))}12%{opacity:1}88%{opacity:1}100%{opacity:0;transform:translateY(calc(var(--hs)*.8))}}"
    + "@keyframes synbFam{from{opacity:0;transform:scale(1.34)}to{opacity:1;transform:none}}"
    + "@keyframes synbBlink{50%{opacity:.15}}"
    + "@keyframes synbBar{from{transform:scaleX(0)}to{transform:none}}"
    + "@keyframes synbOut{from{opacity:1}to{opacity:0}}"
    + "@keyframes synbZoom{to{opacity:0;transform:scale(1.07)}}"
    + "@keyframes synbFlash{0%{opacity:0;transform:scaleX(.1)}35%{opacity:1;transform:none}100%{opacity:0;transform:scaleY(.4)}}"
    // Christmas season (xmasOn): the same animation dressed up, in red, green and gold, with snow, lights and a star. After Jan 6 the normal one is back.
    + "#syn-intro.xmas{background:#06120c}"
    + "#syn-intro.xmas .ibg{background:radial-gradient(circle at 50% 30%,rgba(224,58,62,.28),transparent 62%),radial-gradient(circle at 50% 95%,rgba(40,140,70,.3),transparent 60%)}"
    + "#syn-intro.xmas .iring:nth-child(odd) svg{stroke:#59d97a}#syn-intro.xmas .r2 svg{stroke:#f2c14e}"
    + "#syn-intro .xstar{inset:auto;left:50%;top:-4%;width:15%;height:15%;transform:translateX(-50%);color:#ffd75e;font-size:calc(var(--hs)*.14);line-height:1;text-align:center;filter:drop-shadow(0 0 10px #ffd75e);animation:synbStar 1.6s ease-in-out .9s infinite alternate both}"
    + "@keyframes synbStar{from{opacity:.55;transform:translateX(-50%) scale(.9)}to{opacity:1;transform:translateX(-50%) scale(1.12)}}"
    + "#syn-intro .xlit{position:absolute;left:14px;right:14px;top:4px;height:16px;display:flex;justify-content:space-between;pointer-events:none;background:linear-gradient(rgba(150,120,80,.5),rgba(150,120,80,.5)) 0 4px/100% 1px no-repeat}"
    + "#syn-intro .xlit i{width:7px;height:10px;margin-top:5px;border-radius:50% 50% 45% 45%;color:#f2c14e;background:currentColor;box-shadow:0 0 9px 2px currentColor;animation:synbTw 1.2s ease-in-out infinite alternate}"
    + "#syn-intro .xlit i:nth-child(4n+1){color:#ff4d4d;animation-delay:.3s}#syn-intro .xlit i:nth-child(4n+2){color:#59d97a;animation-delay:.6s}#syn-intro .xlit i:nth-child(4n+3){color:#6cc4ff;animation-delay:.9s}"
    + "@keyframes synbTw{from{opacity:.35}to{opacity:1}}"
    + "#syn-intro .xsn{position:absolute;inset:0;pointer-events:none;overflow:hidden}#syn-intro .xsn i{position:absolute;top:-10px;border-radius:50%;background:#fff;opacity:.7;animation:synbSnow linear infinite}"
    + "@keyframes synbSnow{to{transform:translate(24px,110vh)}}"
    + "#syn-intro.xmas .iwel{color:#ffd75e;text-shadow:0 0 10px rgba(255,215,94,.6)}#syn-intro.xmas .iname{text-shadow:0 0 16px #e03a3e}"
    + "#syn-intro.xmas .itrack i{background:repeating-linear-gradient(-45deg,#d3202f 0 6px,#fff 6px 12px);box-shadow:0 0 8px #e03a3e}";
  var introDone = false, introStop = null;
  function introRing(cls, r, width, dash, extra) {
    return "<div class='iring " + cls + "'><svg viewBox='0 0 200 200'><circle cx='100' cy='100' r='" + r + "' stroke-width='" + width + "' pathLength='360' stroke-dasharray='" + dash + "' " + (extra || "") + "/></svg></div>";
  }
  // What the animation shows, from whatever has loaded so far.
  function introFacts() {
    var me = duelMe(), fam = last && last.fam, list = fam ? members(fam) : [];
    var self = me && list.filter(function (m) { return m.id === String(me.id) || m.name === me.name; })[0], nw = fam ? nextWar() : null, p = fam && fam.private;
    return {
      name: me && (me.name || me.login) || self && self.name || "",
      rank: self && self.rank || p && p.rank || "",
      level: self && self.level || 0,
      family: fam && fam.name || "",
      facts: [
        ["secure link", function () { return "ESTABLISHED"; }],
        ["identity", function () { return me ? me.name || me.login : null; }],
        ["family network", function () { return fam ? (fam.name || "Family") + (typeof fam.level === "number" ? " · LV " + fam.level : "") : null; }],
        ["active today", function () { return fam ? list.filter(function (m) { return m.today >= FULL; }).length + "/" + list.length + " at 100" : null; }],
        ["war room", function () { return !fam ? null : nw ? (nw.side.attack ? "attacking " : "defending vs ") + nw.side.foe.replace(/\\/g, "") + " in " + leftText(startOf(nw.w) - Date.now()) : "no battle planned"; }],
        ["treasury", function () { return !fam ? null : p && p.treasury != null ? (+p.treasury).toLocaleString("en-US") + " gold" : "classified"; }]
      ]
    };
  }
  function playIntro() {
    if (!box || introStop) { return; }
    var el = document.createElement("div"), timers = [], loops = [], done = false, born = performance.now();
    el.id = "syn-intro";
    var xm = xmasOn(), snow = "";
    if (xm) { el.className = "xmas"; for (var si = 0; si < 40; si++) { snow += "<i style='left:" + (si * 37 % 100) + "%;width:" + (2 + si % 3) + "px;height:" + (2 + si % 3) + "px;animation-duration:" + (4 + si * 7 % 50 / 10) + "s;animation-delay:-" + (si * 13 % 40 / 10) + "s'></i>"; } }
    el.innerHTML = "<style>" + INTRO_CSS + "</style><div class='ibg'></div><div class='isweep'></div><i class='ic c1'></i><i class='ic c2'></i><i class='ic c3'></i><i class='ic c4'></i>"
      + (xm ? "<div class='xsn'>" + snow + "</div><div class='xlit'>" + Array(15).join("<i></i>") + "</div>" : "")
      + "<div class='ib'><div class='itop'><span>SYNDICATE OS v" + VERSION + (xm ? " · HOLIDAY EDITION" : "") + "</span><span class='iclock'></span></div>"
      + "<div class='ihud'><div class='iglow'></div><div class='iradar'></div>"
      + introRing("r1", 97, 4, "1 3.5", "opacity='.55'") + introRing("r2", 90, 1.5, "70 18 26 18 96 132") + introRing("r3", 82, 1, "3 5", "opacity='.7'") + introRing("r4", 75, 3, "48 132 48 132")
      + "<img class='ilogo' alt='' src='" + INTRO_LOGO + "'><div class='iscan'></div>" + (xm ? "<div class='xstar'>★</div>" : "") + "</div>"
      + "<div class='ifam'>The Syndicate</div><div class='iwho'><div class='iwel'>" + (xm ? (new Date().getMonth() === 0 ? "HAPPY NEW YEAR" : "MERRY CHRISTMAS") : "WELCOME BACK") + "</div><div class='iname'></div><div class='irank'></div></div>"
      + "<div class='ilog'></div><div class='ibar'><div class='ist'><span class='ist1'>INITIALIZING</span><span class='ipct'>0%</span></div><div class='itrack'><i></i></div><div class='iskip'>CLICK TO SKIP</div></div></div><div class='iflash'></div>";
    var q = function (c) { return el.querySelector(c); }, later = function (ms, f) { timers.push(setTimeout(f, ms)); }, every = function (ms, f) { var t = setInterval(f, ms); loops.push(t); return t; };
    // Follows the panel, which can still change size while the game loads.
    function fit() {
      if (!box || !document.body.contains(box) || box.classList.contains("min")) { finish(true); return; }
      var r = box.getBoundingClientRect(), h = Math.min(Math.max(r.height, 600), window.innerHeight - r.top - 4);
      el.style.left = r.left + "px"; el.style.top = r.top + "px"; el.style.width = r.width + "px"; el.style.height = h + "px";
      var look = getComputedStyle(box);
      el.style.borderRadius = look.borderRadius;
      el.style.setProperty("--hud", look.getPropertyValue("--accent").trim() || "#4db2ff"); // the colour of the city you're in, once that's known
      el.style.setProperty("--hs", Math.round(Math.min(r.width * 0.66, h * 0.36)) + "px");
    }
    function decode(node, text, ms) {
      var start = performance.now(), LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ0123456789#$%&", t = every(33, function () {
        var k = Math.floor(Math.min(1, (performance.now() - start) / ms) * text.length), out = text.slice(0, k);
        for (var i = k; i < text.length; i++) { out += text.charAt(i) === " " ? " " : LETTERS.charAt(Math.floor(Math.random() * LETTERS.length)); }
        node.textContent = out;
        if (k >= text.length) { clearInterval(t); }
      });
    }
    function row(fact, ms) {
      later(ms, function () {
        var r = document.createElement("div"), label = fact[0], typed = 0;
        r.className = "ir"; r.innerHTML = "<span class='il'></span><span class='id'></span><span class='iv wait'>…</span>";
        q(".ilog").appendChild(r);
        var t = every(16, function () { typed++; r.firstChild.textContent = label.slice(0, typed); if (typed >= label.length) { clearInterval(t); } });
        var waited = 0, v = every(120, function () { // shows the real number as soon as it has loaded
          waited += 120;
          var got = waited < 300 ? null : fact[1]();
          if (!got) { if (waited > 1500) { r.lastChild.textContent = "standing by"; r.lastChild.className = "iv"; } return; } // and it keeps looking
          clearInterval(v); r.lastChild.textContent = got; r.lastChild.className = "iv"; r.lastChild.title = got;
        });
      });
    }
    function live(f) { var o = {}; try { o = introFacts(); } catch (e) {} return f(o); }
    function finish(fast) {
      if (done) { return; }
      done = true; introStop = null;
      timers.forEach(clearTimeout); loops.forEach(clearInterval);
      el.classList.add("out");
      setTimeout(function () { el.remove(); }, fast ? 300 : 700);
    }
    introStop = finish;
    fxSound("boot");
    el.addEventListener("click", function () { finish(false); });
    document.body.appendChild(el);
    fit();
    every(200, fit);
    var clock = function () { q(".iclock").textContent = new Date().toTimeString().slice(0, 8); };
    clock(); every(1000, clock);
    live(function (o) { (o.facts || []).forEach(function (f, i) { row([f[0], function () { return live(function (n) { return n.facts ? n.facts[i][1]() : null; }); }], 380 + i * 480); }); });
    every(50, function () { q(".ipct").textContent = Math.min(100, Math.round(((performance.now() - born) / 3900) * 100)) + "%"; });
    later(1200, function () { q(".ist1").textContent = xm ? "WRAPPING THE PRESENTS" : "LOADING FAMILY DATA"; });
    // The name appears as soon as the game has told us who's playing.
    var asked = 0, nameTry = function () {
      asked++;
      var f = live(function (o) { return o; }), name = f.name || (asked > 12 ? "BOSS" : "");
      if (!name) { later(150, nameTry); return; }
      var node = q(".iname");
      node.style.fontSize = Math.max(18, Math.min(32, Math.floor(el.clientWidth * 0.9 / (name.length * 0.68)))) + "px";
      decode(node, name, 650);
      if (f.family) { q(".ifam").textContent = f.family; }
      later(700, function () {
        var g = live(function (o) { return o; }), bits = [];
        if (g.rank) { bits.push(String(g.rank).toUpperCase()); }
        if (g.level) { bits.push("LEVEL " + g.level); }
        if (bits.length) { q(".irank").textContent = bits.join(" · "); q(".irank").classList.add("on"); }
      });
    };
    later(1950, nameTry);
    later(3920, function () { q(".ist1").textContent = xm ? "HO HO HO · ALL SYSTEMS ONLINE" : "ALL SYSTEMS ONLINE"; q(".ist1").style.color = "#fff"; });
    later(4700, function () { finish(false); });
  }
  function maybeIntro() {
    if (introDone || !box) { return; }
    introDone = true;
    var reloaded = 0;
    try { reloaded = +sessionStorage.getItem("syn-reload") || 0; } catch (e) {}
    if (load().intro === false || document.hidden || box.classList.contains("min") || Date.now() - reloaded < 2 * 60000) { return; }
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
    playIntro();
  }

  // Everything for leaders: Discord posts, scans, backups, war alerts. The member edition runs none of it.
  function leaderJobs() {
    autoSend();
    autoWeekly();
    checkWars();
    updateBoard();
    checkMilestones();
    announceVersion();
    announcePanelNotes();
    checkActivity();
    checkLevelRush();
    checkStreaks();
    checkFamilyLevel();
    autoMonthly();
    checkRoster();
    checkBoosts();
    checkDonations();
    autoBackup();
    checkDebriefs();
    checkEvening();
    checkNewDay();
    checkWelcome();
    checkAnniversaries();
    checkFamilyAlmost();
    autoRecruits();
    checkRecord();
    checkOvertakes();
    backfillWars();
    backfillAttendance();
    catchUpLog();
    keepFresh();
    heartbeat();
    checkOffline();
    checkStuck();
    checkGameUpdate();
  }
  // Runs every few seconds on every game page: keeps the latest family numbers, tracks today's levels,
  // sends the daily report, and shows the panel on the Family tab only.
  function tick() {
    var path = location.pathname.replace(/\/+$/, "");
    if (path !== lastPath) { // closed stays closed until the Family tab or the bar is opened again
      lastPath = path;
      if (path === PAGE || path === BAR || path === DUELS) {
        closed = false; area = path === PAGE ? "family" : "personal";
        if (path !== PAGE) { personalTab = path === DUELS ? "duels" : "missions"; }
      }
      if (path === GANGWAR) { area = "personal"; personalTab = "gang"; }
      if (MEMBER) { area = "personal"; if (personalTab === "damage") { personalTab = "duels"; } }
    }
    var fresh = readFamily();
    // The game may drop the family data from its cache after leaving the tab; a refresh by keepFresh still lands on the query itself.
    if (!fresh && last && last.query && last.query.state.dataUpdatedAt > last.at) {
      var d = last.query.state.data, fam = d && (Array.isArray(d.members) ? d : d.family);
      if (fam && Array.isArray(fam.members)) { fresh = { fam: fam, at: last.query.state.dataUpdatedAt, query: last.query }; }
    }
    if (fresh) { last = fresh; trackStays(fresh.fam, fresh.at); trackDay(members(fresh.fam), fresh.at); }
    newSeason();
    if (!MEMBER) { newIds(); }
    recordHistory();
    if (!MEMBER) { leaderJobs(); } else { keepFresh(); }
    tabTitle();
    readMissions();
    trackFamXp();
    rememberTimers();
    hookToday();
    learnDuels();
    if (!MEMBER) { fxTick(); }
    checkSeenFights(); // both editions: the fight-rules note on the Gang war tab counts these
    policeWatch();
    policeShareTick();
    pcardTick(path); // the player card shows on profiles even with the panel closed
    // The docked panel stays on every game page; a floating one (too little room, or dragged away) only shows on the Family tab, the bar and the duel page.
    if (closed || path !== PAGE && path !== BAR && path !== DUELS && !(/^\/game(\/|$)/.test(path) && wouldDock())) { if (box) { box.remove(); box = null; tipX = -1; showTip(); } setDock(0); lastKey = ""; return; }
    loadOwnFamily(path);
    if (drag) { return; }
    if (box && document.activeElement && box.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)) { return; } // don't wipe what's being typed
    if (!MEMBER && showLinks && box && document.body.contains(box) && lastKey) { return; } // nor unsaved links while that list is open
    var s = load(); delete s.pos; delete s.hist;
    if (!MEMBER) { delete s.seen; delete s.lock; delete s.recruitHist; delete s.boardLock; delete s.weekLock; }
    var key = MEMBER ? JSON.stringify(last && last.fam.members) + JSON.stringify(last && warsOf(last.fam)) + JSON.stringify(s) + diag + showVol + personalTab + missionState()
      + (personalTab === "missions" ? missionKey() : "") + (personalTab === "today" ? todayRaw() : "") + JSON.stringify(gangState) + JSON.stringify(missions) + mqMode() + city() + Math.floor(Date.now() / 60000)
      : JSON.stringify(last && last.fam.members) + JSON.stringify(last && warsOf(last.fam)) + JSON.stringify(s) + sending + error + note + diag
      + warBusy + warError + boardBusy + boardError + lvError + apError + JSON.stringify(fails) + JSON.stringify(last && famProgress(last.fam)) + showSetup + showLinks + showPlanner + showRecruits + showRanks + showFams + showVol + showExtras + memberFilter + trendId + area + personalTab + missionState() + (area === "personal" && personalTab === "missions" ? missionKey() : "") + (area === "personal" && personalTab === "today" ? todayRaw() : "") + duelRange + duelFilter + duelSort + JSON.stringify(duelState) + JSON.stringify(gangState) + JSON.stringify(learnState) + JSON.stringify(adviceState) + JSON.stringify(missions) + mqMode() + copied + JSON.stringify(scanning) + JSON.stringify(ranking) + JSON.stringify(recruiting) + JSON.stringify(gearRun) + JSON.stringify(gearErr) + city() + Math.floor(Date.now() / 60000);
    if (box && document.body.contains(box) && key === lastKey) { return; }
    lastKey = key;
    draw();
    if (!MEMBER) { maybeIntro(); }
  }
  var resizeTimer = 0;
  window.addEventListener("resize", function () { place(); slideGangMap(); clearTimeout(resizeTimer); resizeTimer = setTimeout(tick, 200); }); // shows or hides the panel when the room for docking changes
  setInterval(tick, 3000);
  setInterval(function () { var p = location.pathname.replace(/\/+$/, ""); if (pcardKey(p) !== pcardLastId) { pcardTick(p); } }, 500); // the player card comes up quickly on a new profile
  tick();
}
