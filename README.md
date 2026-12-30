# Nightshift GT-R · v2.13.0 · Language selection

Choose English or Japanese before the opening reel. Options lets you change the browser preference independently of driver saves. Japanese covers the main menus, career dialogue and race guidance. Some secondary text remains English. The studio mark now appears letter by letter over two extra seconds.

**Pier 9** — Retry round on the results screen keeps the music rolling. A new event, pause restart or garage exit resets playback.

**Workshop** — Clear the story for Lagoon pearl, Black cherry and Ultraviolet lights. Podium gold requires 58 gold results across all street drifts, Pier 9 and secret trials. The workshop shows progress against the goal.

**Prestige** — At 80/80, choose Restart career in Profiles or Intros. Select one owned Lineage build, then confirm. Other cars and career progress reset. The chosen car keeps its parts and tuning. The three story rewards and gold paint remain available. Rivals run 6% faster at the selected pace. The completed driver becomes the recovery checkpoint until replaced.

**Media** — The public source branch excludes private recordings and the credits movie. Supply the original assets in src/assets before running python3 build.py --hosted for the full soundtrack. Adding intro-theme.mp3 alongside main-track.mp3 makes the new theme the default and unlocks the classic menu loop in Intros after all nine discoveries.

Finish all 40 career events and earn gold in all eight Pier 9 challenges to unlock the end credits film. It premieres after the final scene or on earning a missing gold after the championship. Replay it from Credits on the title screen or from the championship recap.

All 40 main events open with a 7.5-second course preview. The 40 secret trials get 9.6-second flyovers with driving instructions, course landmarks and medal targets. Select Skip or press Space, Enter or Escape to jump to staging. Restarts, test drives and reduced motion bypass the sequence. The race soundtrack starts with the preview.

Secret trials use the soundtrack of their origin venue except for Desert Trophy, which uses its dedicated guitar track. Race music continues through results and resets on exit or a standard restart.

Choose 06 Tune In to play the 12-track soundtrack. Drag the dial for local volume and scrub below the display to seek. RDM shuffles the playlist, RPT repeats a song and DISP cycles between spectrum, waveform and off. Returning to the menu resumes the original menu music.

The fictional Yokohama region spans the city, coast and mountains. Nine street venues connect to nine discovery lots, from the harbor to a fictional Colorado summit. The game has 42 cars and 80 events. A real-time 3D renderer draws cars in both the workshop and the race. The road uses perspective projection on Canvas. Main Menu loops across the intro, title, story, garage and menu screens. Tap Sound on during the intro or Press Start if the browser requires a gesture. Races and test drives pause the track until you return to a menu. Adjust Music and Music volume under Options → Audio. Tune In lists each race song by venue. Midtown Run and Denver Peak have independent recordings. Test drives use their venue’s music. Race songs start at the preview or countdown, continue through pause and results, and restart on retry outside Pier 9. Backgrounding the page silences playback. Desert Trophy uses Dismal from 10.50 seconds onward on every start, retry and loop. Other secret trials use their home course music. Speeds and car ratings are arcade tuning values.

## Driver profiles and recovery

Open **Profiles** beside the sound control on the main menu. Slot 1 starts with a copy of your previous career on the same site and browser. The original single save stays untouched. Choose an empty slot to name a new driver, or select an existing one and choose **Load driver**. The last active slot loads on startup.

Each of the three slots stores its own car collection, installed and purchased parts, chapters, credits, keys, records, secret rewards, selected venue and options. Career completion measures the share of 40 main events passed. Playtime counts active driving from V2.3 onward, excluding menus, pauses and Test Drive.

- **Autosave** records changes, results, discoveries and pauses. On long runs it also updates the clock every 30 seconds. Races restart at the line.
- **Save now** sets one manual checkpoint for the active driver. **Recover** previews that checkpoint before restoring it. Replacing a driver also puts the displaced career in the recovery position, replacing the earlier checkpoint.
- **Export** downloads one driver's current save as JSON. Move it to another device, select a slot, choose **Import**, and review the preview before loading. The file excludes other drivers and recovery history. Sync is manual.
- The browser keeps a second local copy for recovery if the main data is unreadable. Clearing site data removes both copies. Export before clearing data, and keep a file backup of any career you want to keep. If storage is blocked or another tab has written newer data, export your current session before reloading.

Run `node test/saves.cjs` to check migration, profile isolation, save files and recovery.

## Play

On mobile, open the hosted game in your browser. For offline desktop play, open the bundled HTML in a modern browser. For development, open src/index.html or serve src/ as static files. The build uses no network dependencies. The gamepad icon opens the controls and settings.

Choose **Intros** on the title screen. Play Skyline Years immediately, Midnight Run with three street cars or Countersteer with six. Each local profile remembers the chosen opening. Clear Midtown for the Lobster Labz door decal and Shonan for the Signal livery. Both are free under Garage → Style for base cars.

Player 1 can feature an owned street build in the first and last course shots of every cut at 80/80. Win all street races, score 130% of the pass target on street drifts and earn gold on every Pier 9 and secret challenge. Remaining goals appear under Intros. Story completion is tracked separately. Secret cars stay out of the opening.

Skip the opening with a tap, click or Enter. Start from the title and use the arrows and Enter or tap a destination. Choose **Career** to open the world map, **My Garage** to change cars and parts, or **Records** to review your times. The Nightshift logo in the garage returns to the main menu. Intros and Credits are in the footer.

**Test Drive** offers five stock loaners and three routes. Use the left and right arrows or the on-screen controls to select a car. Each solo run shows its time and peak speed. Finishing, restarting or leaving a run preserves the garage, credits, records and career progress. Run `node test/launcher.cjs` to check the 15 combinations and driving assists.

In **Options**, choose controls, shift assist, steering response, rival pace, units, camera, HUD, route preview, graphics, reduced motion and audio levels. Preferences and progress stay in this browser.

Choose **Quick Race**, then tap **Bayside**, **Midtown**, **Pier 9**, **Summit**, **Fuji**, **Coast**, **Redwoods**, **Desert** or **Denver**. The left and right arrows also switch venues. The same tabs in **Records** show separate personal bests. New players start in Bayside.

| Venue | Events | Course |
| --- | --- | --- |
| Bayside Express | Sprint, Drag, Drift (3,000 pts) | 2.58 km around the harbor or a quarter-mile duel |
| Midtown Run | Sprint, Drag, Drift (4,500 pts) | 3.18 km through 14 bends under the elevated railway or a half-mile duel on Central Avenue |
| Pier 9 After Hours | Roof Circuit, Neon Relay, Backspin, Last Ferry | Rooftop laps, countdown, uphill drift and a duel |
| Pier 9 Drift Series | Deck Flow (2,400 pts), Switchback (3,200 pts), Needle Eye (4,200 pts), Razor Line (5,200 pts) | 1.22 km from the rooftop down three ramps to P1 |
| Summit Pass | Sprint, Drag, Drift (6,000 pts) | 3.64 km downhill or a 1 km duel on Ridge Viaduct |
| Fuji Skyline | Sprint, Drag, Drift (8,500 pts) | 4.16 km downhill or a 600 m ridge duel |
| Shonan Coast | Sprint, Drag, Drift (5,200 pts) | 3.84 km along the beach or 720 m beside the boardwalk |
| Coastal Redwoods | Sprint, Drag, Drift (5,600 pts) | 3.28 km through 16 bends or a 640 m logging straight |
| Redwoods Rally | Four hidden solo time trials | 720–1,120 m per lap, two or three laps |
| Mojave Midnight | Sprint, Drag, Drift (6,200 pts) | 4.40 km of night highway or a 900 m straight |
| Denver Peak | Powder Run, Black Ice and Divide Drop | 1.24, 2.23 and 3.30 km snow drift runs |
| Desert Trophy | Four hidden solo time trials | 1,024–1,472 m per lap, two or three laps |

- In Sprint, beat three rivals on the wider roads or one rival on Fuji Skyline. Hold Shift for nitrous. Drift to recharge it.
- Drag is a straight duel. Hold W or Gas through the countdown. Tap Space or Shift + as the rev bar turns green. The lane is held automatically.
- Drift is a solo score run. Turn and hold Space or Drift at speed. Straighten up to bank the combo. Hitting a wall loses any unbanked points.
- W and S control gas and brake. A and D steer. The arrow keys work too. Esc or P pauses. R restarts.
- On a phone, turn sideways and use both thumbs. Auto-gas is enabled for Sprint and Drift by default. The brake overrides it.
- Start with the 1991 R32. Each street event finish earns a key while regular unlocks remain. The original routes through Kenmeri and Hakosuka or R33 through R35 are unchanged. Open the 1990 HCR32 sedan directly, or go back through R31, DR30 and C210 to reach the GL van and C111. The Hakosuka unlocks the S50, followed by the Sport and ALSID-2.

## Three-lap street circuits

The original roads have separate starts and finishes. Each new event uses a closed route with local scenery and continuous timing. In Quick Race select the named race in the venue list. Results show all three splits. Records keep best total time and fastest lap independently. Pier 9 retains its original Roof Circuit, and discovery lots retain their own trials.

| Area | Circuit | One lap | Race total |
| --- | --- | ---: | ---: |
| Bayside Express | Harbor Ring | 1,600 m | 4,800 m |
| Midtown Run | Station Loop | 1,440 m | 4,320 m |
| Summit Pass | Cedar Run | 1,760 m | 5,280 m |
| Fuji Skyline | Crater Rim | 1,920 m | 5,760 m |
| Shonan Coast | Breakwater | 1,792 m | 5,376 m |
| Coastal Redwoods | Grove Loop | 1,632 m | 4,896 m |
| Mojave Midnight | Mirage Bowl | 2,112 m | 6,336 m |
| Denver Peak | Ice Crown | 1,280 m | 3,840 m |

## Denver Peak

Start with **Powder Run**. Brake before the ice warning, start the slide on packed snow and straighten out before a reversal to bank points. Ice reduces braking, acceleration and steering response. Off-road ratings help retain grip. **Divide Drop** adds the full eight hairpins. The crest, ski lodge and snowcat signs are fictional.

## Career and Workshop

Choose **Career** or **Race → World map** to follow the Night League from Bayside through Denver and back to Pier 9. All ten chapters have scenes on entry, halfway through the card and after the last required win. Choose **Continue story** from results or return to Career to catch up. Enter advances dialogue. Escape skips the current scene. Completed and skipped scenes save per driver and can be replayed from their territory. V2.5 saves keep their first nine scene flags. Tokyo Underground offers a separate **Replay finale** button after all 40 events clear.

| Circuit rivals | Car | Driving style |
| --- | --- | --- |
| Nao at Summit and Redwoods | R33 400R | Carries speed through corners |
| Sol at Fuji and Mojave | Hakosuka | Accelerates on straights |
| June at Shonan and Denver | R34 Z-tune | Pushes on the third lap |

The HUD shows the named driver's distance from you. Win against the whole field for the stamp. The championship recap tracks Pier 9 golds and discoveries separately.

Win every street race and meet every drift, clock and circuit target. Each chapter requires four events. Pier 9 Drift Series opens Summit. Clearing Denver unlocks Tokyo Underground at Pier 9 for four After Hours events. Early After Hours runs keep their medals and records but need fresh wins after the invitation. Previously completed seasons retain completion. Other Quick Race wins count as usual. Secret trials remain optional. The first incomplete territory sets your story position. V2.4 drivers retain earned credits, cars and workshop tiers even if they have races to revisit. An earlier chapter reward cannot pay twice.

### Pier 9 standings

Bronze requires the original event win. Earlier wins count as bronze. The medal bonus totals 250 CR for bronze, 1,000 for silver or 3,000 for gold per event. Improving your medal pays the difference. The best medal stays with the driver.

| Event | Bronze | Silver | Gold |
| --- | --- | --- | --- |
| Five drift courses | Base target | 115% | 130% |
| Roof Circuit, including penalties | 60 s | 55 s | 50 s |
| Neon Relay | Finish in time | 12 s left | 22 s left |
| Last Ferry | First | 10 m lead | 25 m lead |

The following signature races are part of each area's full card. Rewards require clearing the entire card and all preceding areas.

| Chapter | Venue and goal | Workshop access and cars |
| --- | --- | --- |
| 1 | Bayside sprint | Free twin stripes |
| 2 | Midtown drag | R33 and bronze mesh rims |
| 3 | Pier 9 Deck Flow, 2,400 pts | Stage 2 and 07 roundel |
| 4 | Summit drift, 6,000 pts | Ice lamps and Midnight pearl |
| 5 | Fuji sprint | R34 and GT wing |
| 6 | Coast drag | Stage 3 |
| 7 | Redwoods sprint | Free white rally rims |
| 8 | Desert drift, 6,200 pts | Sunset pearl |
| 9 | Denver Divide Drop, 6,500 pts | R35 and free Works livery |
| 10 | Tokyo Underground · Pier 9 After Hours | Night League title and 1,500 CR |

Start with 1,200 CR. Street finishes pay 250 CR, plus 350 for winning and 250 for a first win. Trial finishes pay 200 plus 150 per medal tier. A first recorded finish adds 150. Chapter bonuses start at 600 and increase by 100 each chapter. An already-owned reward car pays 500 extra. Failed attempts and discoveries pay no credits. Your browser saves progress locally for this site.

Open **Garage → Lineage → Customize** on any of the 15 owned base models. Drag the preview or tap the rotation button. Preview locked items freely. Check the price and rating changes before confirming. Purchased parts stay with the car and can be swapped for free. Editions and Underground cars keep their own builds.

- **Style** includes paint, decals, cosmetic rims, lamp colors and spoilers. Spoilers improve stability.
- **Performance** includes engine and exhaust upgrades for speed and acceleration, tires for road and dirt grip, brakes for stopping power and suspension for shocks and stability. Buy stages in sequence. Stock ratings use a ten-point scale and upgrades can exceed ten.
- The R33 favors top speed and stability, the R34 has more grip, and the R35 trades some cornering grip for outright pace. The Hakosuka and utility van also have revised handling.

## Cedar Ridge and Tandem Pursuit

The XT climbs 463 m in 3.64 km through 14 switchbacks, crossing a red truss bridge above the valley. Gas is automatic. Brake before the apex, use Q or − to drop into second, then E or + on exit. Watch the grade and the time remaining to each of four splits. Guardrail hits add 2.5 seconds to split and final times.

At Fuji, hold gas and steer in the lead car’s tracks. The throttle eases when closing too quickly. Keep 6–42 m back in the first trial and 6–26 m back in the last. Time in range is worth 60 points, matching the line adds up to 40, and contact costs five per hit. Legacy medals and old PBs remain in the save while both revised series track new PBs separately.

## Underground

**Race → Secrets** lists clues. Take a right-hand opening in a Sprint or Drift run. The detour ends the street run without paying a key. In a discovery lot, use Gas or W, steer freely and hold Brake or S at a standstill for reverse. Drive into the marked circle to unlock the car and all four events. The map shows the goal, buildings and your heading. The lots are separate spaces with their own controls.

<details>
<summary>All locations, rewards and trial rules</summary>

| Street venue | Discovery | Car | Four trials | Silver reward |
| --- | --- | --- | --- | --- |
| Bayside | Container 13 | SVX | Speed Stop. Shift up with E or +, clear the beam and brake into the box. | B11S |
| Midtown | Night Market | Leone Turbo 4×4 | Midnight Delivery. Visit all stops in any order and return to the depot. | Loyale Turbo |
| Pier 9 | P2 Maintenance | Justy | Service Gymkhana. Clear numbered gates, avoid cones and stop in the bay. | FF-1 |
| Summit | Cedar Ridge | XT Turbo | Ridge Climb. Beat the split deadlines with manual shifts. | RX/II |
| Fuji | Lakeside Paddock | Spec C RA-R | Tandem Pursuit. Hold the indicated gap behind the leader. | Impreza P1 |
| Coast | Lifeguard Station | BRAT Targa | Tidal Rally. Hit four timed checks as sand changes the pace. | B9 Scrambler |
| Redwoods | Mill 22 | 22B STI | Redwoods Rally. Time the jumps and shifts. | WRX STI RA |
| Desert | Oasis Fuel | Brataroo | Desert Trophy. Race the clock over dunes and crests. | BRAT Gen I |
| Denver | Snowcat Depot, CAT 04 at 668–884 m | WRX STI | Ice Line. Slide through the blue gates in the direction of the turn. | STI S202 |

All four bronze medals or better clear a regional series. Four silvers or better add a second car. Four golds apply gold stripes and the site's lettering to the discovery car. All nine clears unlock the STI E-RA and four electric record attempts. Brake to recover charge and use boost on straights. Find the cars in **Garage → Underground** after discovery. Every trial series selects its own car automatically.

</details>

## Car specs

In Garage, select a car in Lineage, Editions or Underground and tap **Car specs**. You can inspect a locked car without spending a key. The wheel diagram faces up and highlights the driven axle or axles. Tap the close button, tap outside the sheet or press Escape to return to the same car.

The engine description and drivetrain describe the featured build. Midnight Delivery is a fictional RB20DET conversion. The gear strip shows the gears available in Nightshift, including arcade gearing for the vintage cars. The R34 and Z-tune now have six gears. Ratings use the game’s ten-point scale.

- Braking changes how quickly the car slows under pedal input.
- Stability changes how quickly lateral motion settles and how far the body leans.
- Shocks affect body roll response, impact feedback, bump travel and rally landings.
- Off-road grip reduces speed loss on loose highway shoulders in the Redwoods and Mojave, and on dirt circuits. Each time trial series uses its own discovery vehicle.

The data in src/specs.js uses each car's mesh name to keep older saves compatible. Engine references include the [Prince Sport](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/princeskylinesports.html), [GTS-t](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/Skyline_GTS-t_TypeM.html), [RS Turbo](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/skyline_2000_turbo_rs.html), [400R](https://www.nismo.co.jp/en/products/complete/400R/engine1.html), [Z-tune](https://www.nismo.co.jp/Z-tune/data_e/6.html) and [GT-R](https://www.nissanusa.com/content/dam/Nissan/us/vehicle-brochures/2021/2021-nissan-gt-r-brochure-en.pdf).

## Mojave Midnight

The highway runs from Neon Palms through Coyote Wash and Black Mesa, past the Mirage Inn and over Copper Pass to the Salt Flats. The station, motel, Joshua trees, signs and poles in `src/desert.js` are drawn over an original moonlit panorama. The highway, service road and trophy tracks use the same perspective-correct surface renderer as Redwoods.

<details>
<summary>Oasis discovery and trophy trials</summary>

In **Desert → Sprint** or **Drift**, look for amber GAS arrows and tire marks on the right at Coyote Wash. Steer right through the broken edge line between 1,040 and 1,300 m (24–29%). The detour ends the street event without a result. After the guided approach, drive over to the truck at Oasis Fuel. You can skip the exit and finish the race normally. Drag has its own straight with no exit.

Arrival adds the Subaru Brataroo 9500 Turbo to **Garage → Underground** and opens **Trophy** in both **Race** and **Records**. No key or Redwoods progress is required. The 3D model takes cues from [Vermont SportsCar’s Brataroo](https://vtcar.com/cars/subaru-brataroo-9500-turbo/). The raised suspension, oversized tires, body dimensions and handling are a custom Nightshift trophy truck interpretation.

| Circuit | Laps | Distance per lap | Jumps per lap |
| --- | ---: | ---: | ---: |
| Dust Bowl | 2 | 1,024 m | 2 |
| Dry Lake | 2 | 1,216 m | 3 |
| Copper Wash | 3 | 1,344 m | 4 |
| Razorback | 3 | 1,472 m | 6 |

All four trials use the rally controls below with six gears, longer jumps and a different power curve. Each saves total and lap records separately. You can also take the truck into any regular street event.

</details>

## Coastal Redwoods

Enter Sprint or Drift to explore the forest. The road runs from Prairie Creek to North Ridge past Old Mill, Cathedral Grove, the Elk River timber bridge and Fern Canyon. The separate Drag straight has no turnoffs.

<details>
<summary>Secret route and playtest instructions</summary>

On the straight after the first two bends, steer through the bushes on the right between the blue 22 markers at Old Mill (about 12–18% of the route). Aim right at the opening. There is a short grace period if your thumb slips while crossing. Steering left cancels the turn before the car commits. The game guides the car down the 144 m logging road to Mill 22. Drive to the blue Subaru in the lot. Leaving before arrival grants nothing. The detour ends the road event without a result.

Arrival unlocks the 1998 Subaru Impreza 22B STI in **Garage → Underground** and adds **Rally** to **Race** and **Records**. The car is also available in the regular road events. The discovery costs no keys and can only add the car once. The GC8 uses an original mesh based on the reference photo and dimensions from [Subaru’s catalog](https://ucar.subaru.jp/php/catalog/grade.php?cat_id=4501993).

</details>

## Dirt time trials

| Circuit | Laps | Distance per lap | Jumps per lap | Terrain |
| --- | ---: | ---: | ---: | --- |
| Fern Loop | 2 | 720 m | 1 | Wide arcs and a gentle crest |
| Creek Run | 2 | 880 m | 2 | Water crossings and hairpins |
| Timberline | 3 | 960 m | 3 | Logging stacks and fast switchbacks |
| Lost Crown | 3 | 1,120 m | 4 | Narrow rocky cuts and double reversals |

The four trials open together. Select a trial to drive the 22B. Each circuit keeps its own fastest total and fastest lap. The results include every lap split. Solo trials award medals and do not pay street keys.

Rally holds the throttle automatically on keyboard and touch. Tap **+** or **E** to shift up and **−** or **Q** to shift down. Brake with **Brake** or **S** to slow enough for a lower gear. Use the steering arrows or **A/D**, then hold **Drift** or **Space** to rotate through bends. The number after a direction is the suggested gear. A yellow crest marker warns of a jump. Straighten the wheels before takeoff because steering has little effect in the air.

The four routes use the same forest renderer in `src/woods.js` and original generated panorama. Each `circuit` entry in `src/tracks.js` defines lap count, half-lap length, turns, jump stations and difficulty. Half-lap turns are measured in multiples of π and sum to one. A rotated second half closes the circuit. Bumps, jump markers, turn calls and scenery repeat at the lap boundary. Keep event IDs stable and append new car IDs so existing saves remain valid.

## Shonan Coast

Choose **Race → Coast**. This fictional sunset route starts beside the boardwalk at Sunset Strand, passes Lantern Pier and climbs the Breakwater bridge. Use the straight to pass rivals. Link the S-bends in Coral Cove, bank the combo before Beacon Point and follow the coast to Ocean Park. The 720 m drag event uses a separate straight with manual shifts.

The sea and sunset panorama is original generated art. The renderer in `src/coast.js` projects the beach, shopfronts, moving surf, piers, Ferris wheel, roller coaster, lighthouse and bridge along the road.

## Fuji Skyline

The pass descends from 1,520 m to 1,237 m over 22 bends. Numbered blue signs mark the six hairpins. Ease off the throttle or brake on the red pavement bands, turn in toward the yellow arrows and accelerate as the road opens up. Engine braking helps control speed on the approach, including with touch auto-gas. The guardrails contain the car, and wall impacts cost speed and unbanked drift points.

The fictional route uses an original generated Mount Fuji panorama. The renderer in `src/fuji.js` projects the dry pavement, cliff faces, forest, mirrors and rails separately. Daylight paint, shadows and brake lights share the existing car meshes. The geometry test also checks daylight rendering on both racing detail levels.

## Summit Pass

Sprint and Drift descend 146 m over 17 bends. Watch the arrows and the orange bands on the pavement for tight turns. Save boost for the straight across Akane Bridge. Drag follows a separate, straight viaduct. The mountain scenery in `src/summit.js` combines the harbor panorama with moonlit ridges, cedars and red bridge spans.

## Pier 9 After Hours

Choose **Race → Pier 9 → After Hours**. Each win counts once toward the series counter. Finishers earn the usual street rewards. The original Deck Flow career goal and P2 Maintenance exit are in **Drift Series**.

- **Roof Circuit** stays on the roof for three 320 m laps. Finish in 60 seconds or less. Each cone penalty adds one second to that lap and the total. Records keep the fastest lap separately.
- **Neon Relay** gives you 30 seconds to reach P1. Thread the 15 cyan gates for four extra seconds apiece. Running out of time earns no record, key or credits.
- **Backspin** climbs from P1 to the roof. Bank 4,000 drift points on the way up. Look for blue bonus gates through the left-hand turns.
- **Last Ferry** gives one rival a 10 m head start. Use the wider lanes to overtake before the P1 finish.

## Pier 9 Drift Series

Start with Deck Flow to learn the two sweeping turns on each deck. Try Switchback for a tighter slalom. Steer between the orange cones and release Drift to bank points. Clipping a cone costs speed and drops the active combo. Rejoin the marked lane to score again. Banked points stay safe.

Needle Eye narrows the exits. Razor Line adds rapid reversals and a final flick on each ramp. Drift through the blue gates to add 100 points to your current combo. A cone strike before banking will cost those points too. The blue gate counter tracks successful passes, including bonuses you later lose.

The four decks share a fixed footprint in `src/tracks.js`. Each ramp descends 4.8 m over 48 m. To add a layout, add a named entry to `patterns` and a Pier 9 event with the matching unique ID and goal. Each row gives distance along the deck, lane center offset (positive to the right) and half-width, all in metres. Cover 0 to 320 m with matching endpoints. The game interpolates a gate every 4 m and mirrors offsets on alternate decks. Both the renderer and the scoring system read these gates.

The optional `apex` array specifies which gate stations turn blue on each deck. Future tournament rounds can rotate layouts without changing the building. Tournament play and in-game cone editing are outside this build.

## Pier workshop

Drag sideways to orbit or use Q and E. Drag vertically to raise or lower the camera. Tap the rotate icon to advance by 45 degrees. The first tap from the starting view gives a low side profile. Change cars to compare them from the same angle. Double-click or double-tap the car to reset the camera. Select any locked car to preview it. Swipe the car strip or use the arrows to browse each garage by year. Tap the prerequisite link to jump to a required car. The Lineage tab holds 15 road cars including three Princes, the C111 hardtop, C210 coupe, GL van, DR30 RS, R31 GTS-X and HCR32 GTS-t sedan. The Editions tab holds eight builds. Each costs one key after you own the corresponding car.

| Base car | Edition | Distinguishing features |
| --- | --- | --- |
| VBC211 Van | Midnight Delivery | Original wide-body drift concept, stripes and roof spoiler |
| DR30 | 1984 RS-X Turbo | Two-tone Iron Mask nose, gold lettering and multi-spoke wheels |
| R31 GTS-X | 1987 GTS-R | Navy paint, low air dam and raised rear blade |
| R32 | 1990 R32 Group A | Blue No. 12 with original Nightshift livery, white wheels and lowered suspension |
| R32 | 1990 R32 Nismo | Gunmetal finish, bumper vents and a second trunk lip |
| R33 | 1996 R33 400R | Wider arches, lower ride height, rocker stripes and a dual-plane wing |
| R34 | 2005 R34 Z-tune | Silver wide body, hood vents and six-spoke wheels |
| R35 | 2024 R35 Nismo | Red body, dark roof, swan-neck rear wing and quad exhausts |

The edition ratings feed into acceleration, top speed and lateral grip. Each variant is an original, stylized interpretation. Car performance is tuned for the game.


## Build and test

Run `node test/story.cjs` for all required events, story milestones, medal upgrades and replay protection. Run `node test/world.cjs` to verify loop geometry, timing, progression, bonuses and save compatibility. Run `node test/ground.cjs` to check the road surface across the lap line. Run `node test/career.cjs` for credit, tuning, migration and visual checks. Use `node test/pace.cjs` to verify the eight new medal targets. Run `python3 build.py` to bundle the scripts, fonts and art into dist/index.html. For the private site use `python3 build.py --hosted` to serve race songs separately from dist/music and keep the initial download small. Run `node test/expansion.cjs` to check all nine turnoffs, reverse, scoring, Denver drift targets, the reward chain and save reload. Run `node test/handling.cjs` to check the turnout at different speeds, steering release and cancellation, the opposite rail, card data and tuning effects. Run `node test/tracks.cjs` to simulate all 1,680 street car and event combinations and check ramps, gates, scoring and record isolation. Run `node test/runs.cjs` to simulate the 126 Bayside combinations and check control response, a late-shift loss, keys and personal bests. Run `node test/desert.cjs` to check the highway exit and both discovery orders. Run `node test/redwoods.cjs` to check the forest route, persistence, lap seams, gearbox, landings and solo results across both series. Run `node test/geometry.cjs` to check the finished meshes against length, body width, height and wheelbase targets in all three detail levels. It also tests 12 garage views per car, both racing detail levels, wheel animation and brake lights.

Source files in src/ separate the simulation (engine.js), racing view (road.js), body dimensions and curves (profiles.js), body and trim construction (mesh.js), depth-buffered triangle rasterization (finish.js), car compositing and lighting effects (car.js), Web Audio (audio.js) and menu, input and game loop (game.js). Fonts are Inter and Barlow Condensed. Their OFL licenses are included in src/assets and the bundled HTML.

## Road rendering in v0.11

A sharp turn on lap three of Lost Crown could put one edge of a road segment behind the chase camera. The previous renderer sized an entire texture strip from the left edge. That produced vertical streaks or gaps near the pedals. The gravel and asphalt renderer in src/ground.js now clips the road at the camera plane and interpolates texture coordinates with depth across each visible scanline. It wraps the road texture every 32 m and filters distant detail. The road layer targets a maximum of roughly 330,000 pixels to limit work on high-density displays. The rest of the scene keeps its own resolution. Pier 9 uses a separate concrete deck renderer.

Skid marks follow the rear wheels, with perspective width at each end. Long steps interpolate intermediate samples. Releasing the brake or drift and leaving the ground break the trail.

Run `node test/ground.cjs` for the projection checks. For a visual comparison, run Lost Crown in portrait at 70% on lap three and drift through Right 2 at about 108 km/h. Check under the pedals, switch to the wide camera for the left turn, and compare with the first two hairpins on Fuji Skyline.

## Rendering and art

Each generation has separate plan, side, roof, window and bumper sections. The profiles use longitudinal stations in millimetres measured forward from the rear bumper. The mesh builder converts them to metres and fits the trim to the body. Axles remain fixed when the front and rear overhangs are fitted. Special editions share the underlying platform with their base model.

The dimensions are design targets. The sheet metal between landmarks, accessories and details are original approximations. Reference dimensions came from the Nissan Heritage Collection entries for the [Hakosuka](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/skyline_hardtop_2000gt-r.html), [Kenmeri](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/skyline_h_t_2000_kpgc110.html), [R32](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/skyline_gt-r_1991.html) and [R34](https://www.nissan-global.com/EN/HERITAGE_COLLECTION/280_skyline_gt-r_v-spec_ii.html), the [Nismo R33 and 400R specifications](https://www.nismo.co.jp/en/products/complete/400R/spec2.html) and the R35 owner's manual.

The same models run in the garage and on the road. Lighting uses per-pixel normals, paint and glass reflection maps, and emissive lamps. The workshop uses the highest detail level for each vehicle. The game uses fewer samples of the same surfaces while racing. It skips hidden parts and can lower the road resolution when frames take too long. All art, fonts and code are bundled in the HTML file.

The workshop backdrop and the city panorama are original generated illustrations. The new workshop uses an empty industrial bayside shed at sunset. The car, shadow and reflection are rendered by the game. The garage no longer uses car photographs. No commercial game assets were extracted.
