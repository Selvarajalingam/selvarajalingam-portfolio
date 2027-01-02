# Design System: the full stop

`selva.` ends in a full stop, and so does every word of `teach. build. create. innovate.` That dot is one real object. It travels through the site, becomes the full stop of the headings, and changes material and page colour with each chapter.

## Grounds and materials
Defined once in `src/lib/grounds.ts`. A ground is a flat background, an ink, and the ball material that belongs to it.

| Ground | Background | Ink | Ball | Used by |
|---|---|---|---|---|
| silver | `#cfd1d4` | `#080808` | Red lacquer with gold dust | Home, Contact, Privacy, footer |
| board | `#14312a` | `#f1f4ef` | Chalk | teach, About |
| steel | `#e8eaec` | `#080808` | Polished steel | build, Work, Experience |
| lacquer | `#92000f` | `#ffffff` | Black lacquer | create, Ventures, Services |
| night | `#000000` | `#ffffff` | Light | innovate, The Lab, 404 |

Every project also keeps one colour (`projectGrounds`) on its homepage panel, its own page and every transition that leads to it. There is no light/dark switch: colour belongs to the chapter. `tests/grounds.test.ts` holds every ink above 7:1.

## Type
Mona Sans only (`src/fonts/mona-sans.woff2`, SIL Open Font License 1.1), using its weight and width axes. Display is set tight (-.045em to -.06em), sentence case, one colour. Skill weight carries meaning: bold is applied, regular is strengthening, light is learning, and the same is always said in words.

## Building blocks
- `Word`: a page-wide word whose full stop is a seat for the ball.
- `Dot`: a heading whose full stop is a seat. Pass the plain sentence; the component does the rest.
- `Chapter`: a chapter opener. The ball floods the page, then the word rises.
- `PageTop`: the large opening title of every inner page.
- `rows` with `data-stop="rail"`: a ruled list the ball rolls down.
- `ProjectPanel` / `ProjectArt`: project panels and their drawings. Every drawing is made of circles and leaves one for the ball. They are illustrations, never fake screens.
- `Closing`: the closing invitation, back on silver.

## Motion
`src/components/ball/engine.ts` derives everything from the scroll position; the list of `data-stop` values is at the top of that file. Internal links flood the screen with the next page's colour (`ball-stage.tsx`). Over long stretches of reading the ball leaves with one heading and arrives with the next, so it never crosses text or form fields.

### Objects on the board

In the teach chapter real-looking objects stand beside the steps, lit like the ones on the About page: three cloth books slide into a stack, a cradle of chalk balls swings, the Research Hub screens wake up, and small spheres show study. A fully lit sphere is finished, a partly lit one is current. A strip of yellow paper rolls out behind two phrases. No drawings, icons or third-party logos.

- `src/components/home/board-objects.tsx` holds the markup: always a finished picture, so everything is there without motion or JavaScript. `board-scenes.tsx` plays the filmed frames in `public/assets/teach/` over it as the page scrolls, and loads them only when they are near.
- The scroll lifts the first ball of the cradle and lets it go; after that it swings by itself and comes to rest. Its file stores only the side that moves; frame 16 is the whole cradle at rest.
- The spheres are decoration; the words beside them say the same.
- The objects sit in the space the ball's chalk line leaves free. After moving a step in `.path`, run `tests/e2e/board.spec.ts`, which checks that the line crosses nothing.

### The climb

The Experience page opens on the journey as a staircase from 2020 to 2026, climbed by the page's ball as the visitor scrolls, ending on the planet the intro film opens on.

- At the edge of the last step the ball balances, tips over the corner and falls. The planet starts at the moment it reaches the middle of the screen (`fallAt` in `score.ts`).
- The words and dates are the `timeline` in `src/content/about.json`. The steps, colours and pace are in `src/components/experience/score.ts`; the drawing is `climb-scene.ts`.
- Only milestones carry a year. The blank steps between them stand for the years in between, one each, and the ball skips up them.
- For another year without a milestone, add a blank step to `score.ts`. For a new milestone, also add its entry to `timeline` and its slug to `src/lib/content/about.ts`.
- The scene borrows the shared ball through `src/components/ball/guest.ts`, so there is still only one ball and one canvas.
- The picture is hidden from assistive technology. The list after it carries the content, and is what everyone sees with reduced motion or without WebGL or JavaScript.

### The About page

Light and form: one lamp, a few round objects, few words. No drawings, icons or cards.

- The title is drawn as solid letters by `src/components/about/relief.ts`, lit live, with real shadows. The real heading stays in place under it. Without WebGL the plain title shows.
- `src/components/about/scenes.ts` moves everything else from the scroll position and borrows the shared ball (`guest.ts`). The ball is always at one place: the title, a statement, a line of study, a project, the last word. It rolls or hops between them; it never drops in from nowhere and never crosses the pictures (`tests/e2e/about.spec.ts` checks this).
- The toolkit is one wall of type; weight says how a skill is used. Which tools light up for a project comes from the skill's `context` in `site.json` and the project's `technologies`, so a new skill or project needs no code.
- The statements, the study lines and the interests are in `src/content/about.json`. `portrait` is a cut-out with a transparent background, so the sitter stands in the page and the light moves behind him. To replace it, cut out the new photo, put it in `public/assets/about/` and fill in `src`, `alt`, `width` (at least 900) and `height` (at least 1200). `null` shows the light alone.
- With reduced motion or without JavaScript nothing is pinned and every section is complete.

### Project pages

One colour, one object, few words. `src/app/(site)/work/[slug]/page.tsx` builds all ten from `projects/index.json`.

- A project with approved screens (`gallery`) shows them large. Every other project has one filmed object in `public/assets/work/` (`<slug>.webp` is the finished picture, `<slug>.bin` and `<slug>-small.bin` the frames) and a line in `projectObjects`. A new project needs these three files, a colour in `projectGrounds` and a `statement`.
- `project-scenes.tsx` plays a fifth of the movement when the page opens; the scroll does the rest. The object stands still while the words pass.
- The end of a page is the next one: `data-stop="next"` makes the ball rise from below and flood the screen with the next project's colour. The section starts under the last words of the page, so no screen is empty. The last project leads to the first.
- Without motion, or if the frames do not arrive, the finished picture stays.

### Intro film

`src/components/intro/film.ts` plays a 7.7-second opening on the homepage, once per browser tab. The ball is revealed in the dark, bounces through the four chapter colours and lands as the full stop of the live `selva.` below it. The timings are the constants at the top of the file.

- `src/lib/intro.ts` decides before first paint whether it plays. It never plays on other pages, on deep links or with reduced motion. Open `/?intro` to replay it.
- There is no skip button. Escape jumps to the landing. A slow device jumps there by itself, and if the film cannot start within five seconds the site opens without it.
- Its code loads only when it is about to play. The ball uses the site's shader, compiled with `FILM` for the extra lighting.

The header has no bar. On flat colour it gets a soft backing in the page colour; on the first screen, chapter words, project panels and project pages, text fades out just below it instead (`fading` in `engine.ts`). Add new full-bleed blocks to that list so text never runs through the header.

Reduced motion: no floods, no smooth scrolling, nothing pinned. Every section paints its own colour. Without JavaScript or WebGL, flat CSS full stops remain and all content reads normally.

## Rules
- Mark up new sections with `groundProps(...)`; never hard-code a page colour.
- One ball. No second 3D object, glow, gradient text or glass.
- No all-caps labels, numbered markers or eyebrow labels.
- New type sizes come from the existing `clamp()` steps.
