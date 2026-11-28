# Fazbear Archive

An interactive Five Nights at Freddy's fan wiki, built with React and styled like the security office of the games.

**Live demo:** [https://fazbear-archive.vercel.app](https://fazbear-archive.vercel.app)

## About

Fazbear Archive is an interactive fan wiki for the Five Nights at Freddy's series. The whole site is styled like the night guard's world: the home page is a security office you can click around in, every section is a "camera" (CAM 01–06), page changes play a short static transition, and the menu is a CCTV floor plan. All characters, locations, books and quotes are loaded live from a public FNaF API.

It was made as the midterm project for **SE 3355 Web Programming** at **Yaşar University**, by **Emir Ersan**.

## Features

**Home: the security office**
- A first-person office drawn with Tailwind and SVG: doors and lights that work, and Freddy, Bonnie, Chica and Foxy waiting in the doorways (they open short personnel files).
- Clickable objects: newspaper clippings with the backstory, a "Help wanted" ad, a night shift contract you can sign (your name is only saved in your browser), an employee handbook with series facts, and the desk phone with Phone Guy's recorded messages.

**Animatronics (CAM 02)**
- The 53 best-known characters ("Main Cast"), with search, game/type/animal filters, sorting and "Load more". All filters live in the URL, so a filtered list can be shared or refreshed.
- Detail pages with facts, color swatches, recorded messages (quotes from the API), related characters and a short biography from the FNaF wiki.
- A one-click "defense" from the games: the Freddy mask, the flashlight (Foxy) or the music box (the Puppet).

**Locations (CAM 03) and Books (CAM 04)**
- Locations look like camera feeds, grouped by game, with a generated camera map of each game.
- Books are shown as a shelf or a grid, with filters by series and year and a summary from the wiki.

**More sections**
- **Timeline:** the characters grouped by year on a VHS-tape timeline.
- **Compare:** two animatronics side by side, with matching traits highlighted.
- **Favorites (CAM 06):** save characters, locations and books (stored in the browser).

**The Fazbear Arcade (CAM 05)**
- An arcade room with four cabinets: **Party Run** (deliver cake through a top-down pizzeria), **Door Duty** (one short night with doors, lights and limited power), **Whack-a-Bot** and **Custom Night** (pick four animatronics and their AI levels, then roll dice to survive five nights).
- A jukebox with two public-domain melodies, best scores, and a prize counter with plushies to win.

**Extras**
- Seven star achievements, shown on the home page.
- A few easter eggs. Some are easy to find, some are rare.
- A global sound toggle in the navbar. All sounds are generated with the Web Audio API.
- Accessibility: everything works with the keyboard; dialogs trap and return focus; ARIA labels and live regions are used; `prefers-reduced-motion` turns off flicker and glitches and replaces jumpscares with a short red flash; the layout works from 360 px wide up to large desktops.

## APIs and data

- **[FNaF API](https://fnaf-api.pages.dev/)** ([source on GitHub](https://github.com/emilia-gomes2008/fnaf-api)): an unofficial public API with characters (type, animal, colors, year, image), locations, books and quotes. No API key. This is the main data source of the site.
- **[Five Nights at Freddy's Wiki](https://fivenightsatfreddys.fandom.com/) (Fandom, MediaWiki parse API):** used for the short biographies and summaries on the detail pages. The text is licensed under **CC BY-SA** and is attributed with a link on every page where it appears. If the wiki has no article or does not answer, the site shows a short "dossier" built from the API fields instead.

**Main Cast curation.** The API has 377 characters, including many skins, prototypes and minor characters. The site shows a curated list of **53 well-known characters** from FNaF 1 to Security Breach. The list (`src/utils/mainCast.js`) only contains names: the characters are picked by name from the live API response, and all their data and images still come from the API.

The only static texts are the home page intro and lore clippings (`src/content/`), the camera names, and the jukebox and timeline captions.

## Technical notes

- **Stack:** Vite, React 19 (function components and hooks only), React Router 7, Tailwind CSS v4 (CSS-first config in `src/index.css`). Plain JavaScript, no backend, no UI kit.
- **Service layer:** `src/services/api.js` is the only file that calls `fetch`. It handles a 6 s timeout per request, an optional fallback API URL, a memory and `sessionStorage` cache, normalizing of every record, and friendly error messages (a real 404 shows a "Signal lost" page).
- **CORS:** the FNaF API sends no CORS headers, so the browser cannot read it directly. The app calls `/fnaf-api/...` on its own origin instead: the Vite dev/preview proxy forwards it locally (`vite.config.js`), and a Vercel rewrite does the same in production (`vercel.json`). The wiki API supports CORS (`origin=*`) and is called directly.
- **Code splitting:** the arcade page is loaded with `React.lazy`, so its games are only downloaded when you open it.
- **Main hooks:**
  - `useFetch`: loading, error and retry state for every request, cancelled when the page changes.
  - `useUrlParam` / `useDebouncedUrlSearch`: search and filter state stored in the URL.
  - `useLocalPagination`: "Load more" for lists that are already loaded.
  - `useLocalStorage`: `useState` saved in the browser, with validation.
  - `useDialogBehavior`: focus trap, scroll lock and focus return for modals.
  - `usePartyRun`, `useDoorDuty`, `useWhackABot`, `useCustomNight`: the game rules as pure reducers with one game loop each.
  - `useSoundEffects`, `useChiptune`, `usePhoneRing`: Web Audio sounds that follow the sound setting.
- **Contexts:**
  - `FavoritesContext`: saved favorites.
  - `GuardContext`: the guard name from the contract.
  - `SoundContext`: the global sound toggle.
  - `AchievementsContext`: stars, prizes and the toast queue.
  - `CameraMapContext`: the navbar camera map panel.
- **Browser storage:**
  - `localStorage`:
    - `fazbear-favorites:v1`, `fazbear-guard:v1`, `fazbear-sound:v1`, `fazbear-stars:v1`, `fazbear-prizes:v1`
    - `fazbear-minigame-<game>-best:v1` (one per game)
    - `fazbear-golden-freddy:v1`
  - `sessionStorage`: the API cache (`fazbear-cache:v1:<path>`) and `fazbear-phone-call:v1`.

  Nothing is ever sent to a server.

## Folder structure

```
src/
├── services/     api.js – every API request (fetch, timeout, fallback, cache)
├── hooks/        custom hooks (data, URL state, storage, dialogs, game logic, sound)
├── context/      React contexts (favorites, guard, sound, achievements, camera map)
├── pages/        one component per route
├── components/
│   ├── layout/        navbar, footer, camera transition, easter eggs
│   ├── common/        reusable UI (images, search, filters, loading, errors, modal, camera map)
│   ├── cards/         EntityCard and the character, location, book and quote cards
│   ├── office/        the home page office scene
│   ├── home/          office modals (newspaper, contract, phone call, handbook)
│   ├── defense/       mask, flashlight and music box effects
│   ├── locations/     the location camera feed
│   ├── books/         the book cover
│   ├── minigame/      the arcade room and the four games
│   └── achievements/  stars and toasts
├── utils/        small pure helpers (normalizing, filters, cameras, game rules, sound)
├── content/      static texts (home intro and lore, jukebox, timeline captions)
├── index.css     Tailwind import, theme tokens, utilities and keyframes
└── main.jsx      entry point with the providers
```

## Getting started

Requirements: **Node.js 20+** and npm.

```bash
npm install        # install dependencies
npm run dev        # start the dev server (http://localhost:5173)
npm run build      # production build into dist/
npm run preview    # serve the production build locally
```

Optional: copy `.env.example` to `.env.local` and set `VITE_FALLBACK_API_URL` to a deployed fork of the FNaF API (it must send CORS headers). It is only used when the main API fails. `VITE_FALLBACK_IMAGE_URL` works the same way for images. The site works without them.

## Copyright and credits

- *Five Nights at Freddy's* and all its characters belong to **Scott Cawthon**. This is a non-commercial student fan project with no affiliation.
- Character, location and book images and data come from the [FNaF API](https://github.com/emilia-gomes2008/fnaf-api).
- No game sprites, sound effects or music from the games are included. The office, arcade and games are drawn with code, and all sounds are generated in the browser.
- The jukebox plays only two public-domain melodies as the author's own 8-bit arrangements: Bizet's *Toreador March* (1875) and Henry Clay Work's *My Grandfather's Clock* (1876).
- Fan songs are only links to YouTube searches and belong to their artists.
- Wiki summaries come from the [Five Nights at Freddy's Wiki](https://fivenightsatfreddys.fandom.com/) (Fandom) under CC BY-SA.
