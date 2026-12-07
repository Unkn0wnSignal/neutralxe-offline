## About neutralxe and the games

**Neutral** (neutralxe.net) is a Japanese indie developer who has been making browser room-escape games and mini-games
since the late 2000s. The early games were made with **Adobe Flash** - the Bonte Games blog lists them from *Christmas Escape*
(December 2007) and *Vision* (2008) through *Lights* (2009), *Linkage* (2010) and the large *Elements* (2015). The series has a
strong reputation in the puzzle and escape-room scene: Comic Book Resources called them "some of the best browser plays
available", with complex puzzles hidden behind minimalist design.

Flash was discontinued at the end of 2020 and no longer runs in modern browsers; the Flash-era games now survive mainly through
archives such as the [Flashpoint Archive](https://flashpointarchive.org). Neutral moved on to **Unity (WebGL)** and hosts the newer games on his own website.
That is the risk this project addresses: if the website ever goes down, the games would be lost. Keeping an offline copy
you can run without a browser is a simple form of archiving.

| Game | Year | Notes |
|------|------|-------|
| **SIGN** | Listed Jan 2018; Unity WebGL version dated Apr 2022 | Escape from a locked room; some 3D puzzles. The developer's page says this version was made to test WebGL as a replacement for Flash. Unity 2019.4. |
| **LEVEL** | Dec 2024 (update of 2024-12-19) | Neutral's return after a few years away; the developer's page says it took about two years to make. Unity 2021.3. |

# neutralxe offline - an installer/builder for LEVEL and SIGN

**This repository is an installer, not a copy of the games.** It is a small build tool that turns game files *you* have
downloaded through your own web browser into a portable offline Windows program (`neutralxe.exe`) that plays the browser
room-escape games **LEVEL** and **SIGN** by *Neutral* (neutralxe.net) without a browser and without internet.

- It contains **no game files** - no code, art, audio or loaders of the games. You acquire them yourself from the
  developer's site with your browser (step-by-step below) and the build script packs them into the program on your own PC.
- Without those files the program has nothing to play; the menu greys out any game whose files are missing.
- The result is for personal offline use and archiving. Unofficial and not affiliated with the developer.

How it fits together: **(1)** download the game files with your browser -> **(2)** put them in `games\level` / `games\sign` ->
**(3)** run `build-exe.bat` -> **(4)** you get a portable `neutralxe.exe` containing your own copy.

## Features
- One portable `neutralxe.exe` for both games, fully offline.
- `neutralxe.exe -level` / `neutralxe.exe -sign` start a game directly; no flag opens a menu (F9 = back to the menu).
- Starts fullscreen (F11 toggles), with black borders.
- Portable saves: `SAVES\level` and `SAVES\sign` next to the exe, one folder per game.

## What you need
- Windows 10 or 11.
- **Node.js** (LTS version), only to *build* the exe. Install it from https://nodejs.org, or let `build-exe.bat` install it with winget
  (then run the script a second time so Windows sees it). The finished exe does not need Node.js.
- An internet connection for the build (npm downloads Electron, about 100 MB) and to download the game files. Playing needs no internet.
- No administrator rights.

## Getting the game files
The games are the developer's work and are deliberately **not included** in this repository. Acquire them yourself, through your browser,
from the developer's file server.
Each game folder (`games\level`, `games\sign`) contains one `PUT_<filename>_HERE.txt` note per file with the address, and the
full list is here.

**Best method (so the files come out intact):**
1. Open the game in your browser (the developer's game page), press **F12**, open the **Network** tab and **reload** the page.
2. Find each file in the list (type its name in the filter box), **right-click it -> Copy -> Copy URL**.
3. Paste that URL into a **new browser tab** and press Enter - the browser downloads the raw file directly. (Don't use "Save as" on a DevTools response.)
4. Move the file into the right game folder and **rename it exactly** as in the table.
5. Check the size afterwards. A cut-off file is often *zero-filled*, which later shows up as a black screen.

The links below come from the game pages' own loader code (click one to download it directly); if one fails, use the copy-URL method to get the current address.

**LEVEL** - put into `games\level\` (base address `https://roomx0.net/e/level/Build2_8/`):

| Download | Save as | Note |
|----------|---------|------|
| [`Web.loader.js`](https://roomx0.net/e/level/Build2_8/Web.loader.js) | `Web.loader.js` | |
| [`Web.framework.js.gz`](https://roomx0.net/e/level/Build2_8/Web.framework.js.gz) | `Web.framework.js` | remove `.gz` |
| [`Web.wasm.gz`](https://roomx0.net/e/level/Build2_8/Web.wasm.gz) | `Web.wasm` | remove `.gz`, about 17 MB |
| [`Web.data.gz`](https://roomx0.net/e/level/Build2_8/Web.data.gz) | `Web.data` | remove `.gz`, about 23 MB |

**SIGN** - put into `games\sign\` (base address `https://roomx0.net/e/sign/v4_1/`):

| Download | Save as | Note |
|----------|---------|------|
| [`UnityLoader.js`](https://roomx0.net/e/sign/v4_1/UnityLoader.js) | `UnityLoader.js` | |
| [`Web.json`](https://roomx0.net/e/sign/v4_1/Web.json) | `Web.json` | |
| [`Web.wasm.framework.unityweb`](https://roomx0.net/e/sign/v4_1/Web.wasm.framework.unityweb) | same | keep `.unityweb` |
| [`Web.wasm.code.unityweb`](https://roomx0.net/e/sign/v4_1/Web.wasm.code.unityweb) | same | keep `.unityweb`, large |
| [`Web.data.unityweb`](https://roomx0.net/e/sign/v4_1/Web.data.unityweb) | same | keep `.unityweb`, large |

About the `.gz` ending: the server sends those files gzip-compressed and the browser unpacks them while downloading, so the file you
get is already plain even if it is named `.gz`. Just remove `.gz` from the name. Do not unzip `.unityweb` files.

## Installing / building
1. Download or clone this repository into a normal folder (for example `C:\neutralxe`).
2. Put the game files in place as described above (one or both games - a game with missing files is greyed out in the menu).
3. Double-click **`build-exe.bat`**. It checks Node.js, runs `npm install`, builds, and opens the `release` folder.
   Or do it by hand in a command window in this folder:
       npm install
       npm run build:win
   The result is `dist\neutralxe.exe` (the script also copies it to `release\`).
4. Run `release\neutralxe.exe`. Optional: right-click it -> Send to -> Desktop, then add ` -sign` or ` -level` at the end of the
   shortcut's *Target* field.

To test without building: `npm install`, then `npm start` (or `npm start -- -sign`).

`neutralxe.exe` is one portable file (about 80-90 MB, mostly the Electron browser engine). After building you can delete everything except the
exe (and your `SAVES` folder). Windows SmartScreen may warn once for an unsigned program: "More info" -> "Run anyway".

## Saves and keys
- Saves: `SAVES\level` and `SAVES\sign` next to the exe. They are browser-storage folders and also hold cache files, so keep the whole folder.
  Copy `SAVES` together with the exe to move your progress.
- F11 fullscreen on/off, F9 back to the menu, F12 debug console (log: `SAVES\<game>\neutralxe-log.txt`).

## Troubleshooting
- **Black screen:** a game file is cut off or misnamed. Re-download it with the copy-URL method and check the size.
- **"Missing game files":** the window lists exactly which files are not in the game folder.
- **Build error "Cannot create symbolic link":** already avoided (code signing is off). If it still appears, turn on Windows Developer Mode.
- **npm warnings about "deprecated" packages:** harmless.

## How it works (technical)
The app is Electron. The games check which web address they run on and show a black screen elsewhere, so the app answers requests for
`https://neutralxe.net/room/<game>/` from the local `games\<game>` folder. Everything else is refused, so the program never goes online.
Each game runs in its own storage session kept in `SAVES\<game>`. The source is in `main.js` and is commented.

## Sources
- Developer pages: https://neutralxe.net/room/ , https://neutralxe.net/room/sign/
- Bonte Games, list of Neutral's games and dates: https://www.bontegames.com/search/label/neutral?m=0
- Comic Book Resources: https://www.cbr.com/neutral-browser-escape-games-worth-playing/
- Room Escape Artist on Flash's end and Flashpoint: https://roomescapeartist.com/2021/03/03/playing-dead-flash-escape-games-flashpoint/

Installer made with Claude.ai. All game content belongs to its developer. Please support Neutral by playing on the official site as well.
