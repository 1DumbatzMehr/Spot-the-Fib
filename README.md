# Spot the Fib

Up to 20 players. Three facts, one is untrue. Click it.
Right: +10. Fastest right answer: +20. Wrong: -5. No answer: 0. 25 seconds per round. Players pick a fact, then click "Submit answer" (no changes after that). The round ends when everyone has submitted, or at 0 seconds (a pick that was not submitted counts as no answer). In the last 10 seconds a funny falling countdown sound plays. Use the "Sound" button to mute it.

## Play
1. Host opens the site, types a name, clicks "Create game".
2. Host shares the link or the 4-letter code.
3. Players open the link, type a name, click "Join".
4. Host clicks "Start game", then "Next round". "End game" shows the final ranking.
The host's browser tab runs the game. Keep it open.

## Put it on GitHub Pages
1. Make a new public repository on github.com.
2. Upload all files in this folder (keep the folders `pools` and `vendor`).
3. Repo Settings > Pages > Source: "Deploy from a branch", branch `main`, folder `/ (root)`.
4. After about a minute the link is `https://YOURNAME.github.io/REPONAME/`.

## Add a new pool (when the old ones are used up)
1. Copy `POOL_SPEC.md` and paste it to any AI chat with: "Write a pool about <topic>. Follow this spec."
2. Save the answer as `pools/pool-07.json`.
3. Add one line to `pools/index.json`: `{"name": "Pool 7: Topic", "file": "pool-07.json"}`
4. Upload both files to GitHub. The host sees the new pool in the lobby.

Used facts are remembered in the host's browser, so each new game gets new facts.
When every fact is used, the pool starts over.

