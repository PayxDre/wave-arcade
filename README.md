# Wave Arcade

Free motion games for your TV. **Your phone is the camera, so there is nothing to buy or install.**

## Play
1. Open the web address on your phone and tap **Start camera**.
2. Put the phone's screen on your TV with Screen Mirroring (AirPlay, Smart View) or an HDMI cable. A cable has less delay.
3. Stand the phone sideways under the TV, step back and play.

A laptop or desktop with a webcam works too: open the same address in Chrome or Edge.

**Without mirroring:** open the address in your TV's own web browser instead. It shows a code. Scan it with the phone, tap **Be the TV's camera**, and the TV draws the game while the phone only watches you move.

**One to five players.** Friends join by raising a hand before a round starts; people just watching are ignored. Players keep their color when they cross or step out for a moment.

**Characters:** choose from 26, including animals, a skeleton, a robot and people. Everyone in view sees theirs copy their moves.

**If tracking goes wrong:** pause (cross your arms above your head) and choose **Fix tracking**. After each round you can vote Fun or Not fun, and **Report** in the menu shows your last rounds to share.

**Adventures (3D, whole body):** Jungle Dash (run on the spot, jump, duck and step aside), Knockout (boxing: punch, block, duck and dodge), Smash Rally (tennis with a real swing), Star Guardian (beams, a charged blast and a shield), Sky Riders (your arms are the wings), Kitchen Crew (chop, crack, stir, flip and stack), Home Run Park (everyone bats at once, and the camera rides along with the ball), Cookie Works (one person jumps to launch a cookie, the other tips it into the basket of the same color).

**Quick games:** Juice Storm, Super Saves, Beat Bop, Shape Shifter, Freeze Dance, Quick Fire (36 quick moves, a race when friends join), Playground (twenty things to do together: lightning, bouncing balls on lines made with arms, snow, strings and more), Mind Moves (remember poses, then do them with eyes closed), Magic Mirror (clap to change your costume) and a Party mix.

**No controller:** hold a hand over a button to choose it. Cross your arms above your head to pause. A TV remote's arrows, OK and Back also work.

**For everyone:** the Auto level follows how each player is doing. Set the game to Standing, Sitting, Left hand or Right hand, and it only asks for moves and targets that fit. Big flashes are limited, and devices set to reduce motion get no shaking or flashing.

## Karaoke (early test)
Open `karaoke.html` on a computer or TV connected to a speaker, and scan its code with up to five phones. Each phone is a microphone with autotune, echo, harmony and other voices. Play a YouTube karaoke video, your own music file, or the free practice song. Voices go straight to that screen and are never recorded.

## Privacy
The phone finds your body position itself and sends joint positions to the TV. Video is never sent or saved. While somebody plays as "Me", the character with a live face, the phone also sends small pictures of the faces it sees straight to the TV. They replace one another on screen, are never saved, never go through the backup relay, and stop as soon as nobody is "Me". The tracking library's usage reports are blocked. Pairing uses the public [PeerJS](https://peerjs.com) service, which sees the four-letter code and network addresses, not video or movement. You can run your own: see `src/site/config.js`.

## Older TVs
Some TVs, many from before 2022, cannot connect straight to a phone. `relay/` is a small optional backup that runs on Cloudflare's free plan and passes joint positions along. Deploy it with `npx wrangler deploy`, then put its address in `src/site/config.js`. Without it, those TVs can use HDMI or the desktop program.

## Make it your own
- `docs/` is the finished website. Put it on any https host, such as GitHub Pages.
- `src/games/` has one file per game. Copy one to start a new game, then add it to the list in `build.py`.
- `src/track.js` camera and tracking engine. `src/core.js` players, sound and music. `src/main.js` menus. `src/people3d.js` 3D players. `src/toys.js` cartoon characters. `src/world.js` 3D worlds. `src/moves.js` reads jumps, ducks, leans, running and punches. `src/site/` pairing over the internet.
- `server/` is an optional desktop program that does the same on a home network without a website.
- Build: `./get-vendor.sh` once, then `python3 build.py`.
- Test: `test/bot.js` and `test/big.sh` (simulated players), `test/punch.js` and `test/moves.js` (moves noticed and false alarms), `test/crowd.js` (the real tracker on one to five people), `test/identity.js` (players keep their identity), `test/extras.js` (Little kids level, Munch's visits, hats, the daily star, hints), `test/five.js`, `test/guide.js`, `test/votes.js`, `test/pick.js`, `test/menu.js` (choosing by hand), `test/quick.js`, `test/new.js`, `test/cookie.js` (proves every cookie level can be cleared), `test/switch.js`, `test/karaoke.js`, `test/voice.js`, `test/lag.js` and `test/lagcheck.js` (karaoke), `test/site.js` (phone and TV together), `test/ux.js` (menus, joining, pausing, party), `test/webkit.js` (Safari's engine), `test/slow.js` (slow TVs), `test/motion.js` (smoothness measurements), `test/soak.js` (long sessions), `test/oldtv.js` (old TV browsers). `test/serve.sh` runs the site and pairing locally.
- Coming and going (`src/lobby.js`): people join by holding a hand up, before or during a game, and a picture shows them how. Someone who leaves is dropped after about 4 seconds without stopping the others, and gets the same score back on return. Both hands on the head opens picture buttons: play, another game, slower, faster. In menus the pointer is measured from each person's own shoulders and steadied. `test/comego.js` plays all of this as a small, shaky child, and `test/small.js` checks the real tracker with a small player near a big one.
- Look: `src/ui.js` holds the one style for buttons, panels, headings and settings rows.
- Staying awake: TV browsers show their screen saver unless a video plays, so `src/link/awake.js` plays a silent one (`awake.mp4`) full size behind the game. `test/awake.js <TV address>` checks it. Not yet confirmed on every TV.
- The Club (`src/games/adult.js`), behind a times-table question: Sweat Session (guided workout), Rep Race, Slow Flow and Sip Happens. The other party games are in `src/games/party.js`: Beer Pong, King's Cup, Dance-Off, and two walks taken in turns, Walk the Line and Tipsy Tray; Charades Night and Bar Fight are in `src/games/night.js`. Sips are always optional (silly forfeits instead), and each person is told to have water after ten. `test/adult.js` checks that repetitions are counted correctly.
- Tracking models: the largest one was tried and is about four times slower for about 1% better hands (`test/models.js`), so it is not used. `test/swift.js` measures the engine's own delay (about 9 ms).
- The Club has its own cast (`src/clubcast.js`): figures from history, party types and cartoon parodies of famous people. None of the real people made, approved or voiced anything here, and every line is a joke written for the game. These characters never appear in the children's part of the game; `test/adult.js` checks that.
- Characters are sculpted on a background thread (`Sculpt` in `src/people3d.js`) before they are needed, and only the sides facing the viewer are drawn. `test/sculpt.js` checks both and times painting; `test/load.js` lists what each game asks of the TV; `test/fuzz.js <seed>` lets random people loose on every screen.
- How to play: `src/lessons.js` holds a lesson for every game. Each move is shown, everyone tries it and gets a check mark, then the goal is read out. It runs the first two times a game is played (Settings can change that), then becomes a short reminder with a *Show me how* button. `test/lessons.js` checks that copying the character always passes.
- Steady characters: `poseOf` in `src/people.js` trusts a joint only while the camera is sure of it. `test/glitch.js` measures shaking and jumping with legs out of the picture and dim light.
- Look: one typeface (Fredoka), flat colors, soft shadows and springs, all in `src/ui.js`. The home screen is `src/shelf.js`: shelves of posters, with the room behind turning into the game being pointed at. `node tools/art.js` photographs every game and makes the posters and backgrounds in `src/art`; run it again after changing how a game looks. Settings, *Help me pick* and the grown-ups' question are in `src/town.js`.
- Sound (`src/sound.js`): instruments and effects are computed once, kept, and played from the side of the screen where they happen. `test/sound.js` measures loudness, peaks and brightness without speakers. `test/cost.js` measures what each game costs per frame.
- 3D (`src/world.js`): shapes outside the picture are skipped, and small ones use a simpler twin.
- `src/scenes.js` paints the places behind the flat games, the menus and the winners' podium. Big Bowl is `src/games/bowl.js`; `test/bowl.js` measures how often rolls at each level knock everything down.
- Schoolhouse (`src/games/school.js`): Letter Hunt, Sky Writing and Cookie Count, for children of about four. Everything is spoken. If the TV has no voice it asks the phone to talk (`farVoice`).
- Names (`src/names.js`, `src/letters.js`): letters drawn in the air are matched with real handwriting (UJI Pen Characters) and then with 2,500 common names (popular-baby-names, MIT). Names, characters, hats and best scores stay on the device. On writers left out of the matching data, with simulated hand wobble, 83% of letters and 94% of listed names came first. `test/school.js` plays all of this.
- Extras: an *Extra help* switch for one player on the character screen, a *Little kids* level (slower, bigger targets, points never go down, always at least one star), a daily game with a bonus star, hats won with stars (`HATS` in `src/people3d.js`), visits from Munch (`visit` in `src/main.js`), a spoken hint when someone is stuck, short pauses on big hits (`hitStop`). Several ideas came from other open source motion games: Game Cam, Wiggle Woods (motion-games) and TinyMotion. No code was copied from them.

## Licence
MIT. It includes MediaPipe (Apache 2.0), PeerJS (MIT), qrcode-generator (MIT) and Fredoka (Open Font License); see `licenses/`. The 3D players are built by `tools/people.py` from [MakeHuman](https://www.makehumancommunity.org) assets, which are public domain (CC0). They are adults, and skin under clothing is never included.
