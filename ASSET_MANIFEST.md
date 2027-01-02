# Asset Manifest

## Suggested folders
```text
public/assets/
  brand/{wordmark,symbols,og}/
  portrait/
  projects/<slug>/
  projects/{research-hub,alumni-portal,hearth,waterbuddy,career-crafter,full-stack-todo,duo-chat,sentiment-analysis,phishing-detection,diwali-sales-analysis}/
  ventures/{cloudapex,bigintellects,canyonink,chennai-buyers}/
  lab/ experience/ resources/ resume/ icons/
```

## Rules
- Prefer user-supplied originals.
- Generated art only for supporting visuals or temporary placeholders.
- No unlicensed stock or replacement logos when authentic logos exist.
- Temporary generated portrait must be fictional and never represented as Selvarajalingam.
- Product mockups are illustrative, not actual screenshots.
- Never include confidential university, student, alumni, staff, customer, payment or credential data.
- Optimise images, specify dimensions and alt text, keep source/export organised.

## Manifest fields
Path; purpose/page; source/owner; status (`approved`, `temporary`, `needs replacement`); dimensions/aspect ratio; alt text; replacement instructions; licensing/permission notes.

## Initial status
- `selva.` wordmark: create original vector/typographic treatment.
- Brand symbol: create.
- The ball: original WebGL shader plus CSS fallback.
- Portrait: missing; temporary fictional visual only if needed.
- Project screenshots: missing/partial; request approved genuine images.
- Architecture diagrams: create only from verified architecture.
- Venture logos: user says existing logos are available; await files.
- Resume: temporary “Sample Resume — Updating” only.
- OG image: generated from the homepage first screen with `npm run assets:og`.
- Social icons: licensed icon set or inline SVG.

Decorative visuals use empty alt text. Informative screenshots describe the actual screen. Diagrams need a text equivalent.

## Phase 3 implemented artwork

| Path | Purpose/source | Status | Dimensions/alt | Replacement/licensing |
| --- | --- | --- | --- | --- |

At that phase, no portrait, genuine project screenshot, venture logo or resume PDF has been supplied or generated as a substitute. The 3D/vector form is abstract supporting artwork, not a product screenshot or identity portrait.

## Phase 7 venture assets

No authentic logo files are present. The four pages use plain text venture names within the portfolio theme, without invented brand colours or logo substitutes. Supply approved originals under `public/assets/ventures/{cloudapex,bigintellects,canyonink,chennai-buyers}/`, confirm source/permission, then configure the optional `logo` metadata in the venture index. Preserve official colours and review light/dark readability; an approved background or theme variant may need a deliberate follow-up once the real asset is known. The build rejects missing files and metadata for another venture's folder.

## Phase 10 social and icon artwork

| Path | Purpose/source | Status | Dimensions/description | Replacement |
| --- | --- | --- | --- | --- |
| `src/app/icon.svg` | Original s-and-ball site icon | Ready | 64×64 SVG | Edit the vector source |


## December 2026 redesign
| Asset | Origin | Status |
|---|---|---|
| `public/assets/projects/research-hub/devices.webp`, `public/assets/projects/alumni-connect/devices.webp` | Unbranded showcase images supplied by the owner on 27 December 2026; devices cut out of their backgrounds | Approved by the owner |
| `public/assets/teach/{books,cradle,sphere-lit,sphere-half}.webp`, `{books,cradle}.bin`, `{books,cradle}-small.bin` and `sphere.bin` | Three books, a cradle of chalk balls and a chalk sphere, modelled and rendered in Blender for this project, 31 December 2026. The titles are plain text in the site font; no logos or stock models. The `.bin` files hold WebP frames one after another. | Used on the homepage |
| `public/assets/work/{career-crafter,full-stack-todo,duo-chat,sentiment-analysis,phishing-detection,diwali-sales-analysis,hearth,waterbuddy}.webp`, `.bin` and `-small.bin` | A compass, an abacus, speech bubbles, scales, an envelope on a hook, oil lamps, two keys and a glass of water, modelled and rendered in Blender for this project, 31 December 2026. Lettering is the site font; no logos, stock models or generated images. The `.bin` files hold WebP frames one after another. | Used on the project pages |
| `public/assets/teach/screens-off.webp` | The owner-supplied Research Hub image above with its two screens darkened in code, 31 December 2026. No Rathinam branding. | Used on the homepage |
| `public/assets/textures/paper.webp` | Paper grain generated in code for this project, 30 December 2026. | Used on the homepage |
| `public/assets/about/portrait.webp` | Portrait supplied by the owner, 2 January 2027. Its Content Credentials name ChatGPT as the generator, so it is an AI-made image, not a camera photo. The background was removed with rembg (isnet-general-use); the face was not changed. OpenAI's terms give the output to the user. Source photo and its photographer: not confirmed yet. | Used on About |
| `public/assets/about/{ball,bowl,lens}.webp` and `.bin` | A football, a lacquer bowl and a camera lens, modelled and rendered in Blender for this project, 30 December 2026. No club badges, brands or stock models. The `.bin` files hold the 22 frames of each scene as WebP images one after another. | Used on About |
| `public/assets/resume/sample.pdf` | Placeholder made from this repository's own content, marked as a sample on the page | Replace |
| `src/fonts/mona-sans.woff2` | Mona Sans, SIL Open Font License 1.1 (`src/fonts/OFL-Mona-Sans.txt`) | Licensed |
