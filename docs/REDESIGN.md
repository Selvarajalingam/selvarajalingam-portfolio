# Redesign, December 2026

The interface was rebuilt around the full stop in `selva.` Content files, the contact flow, SEO gates and the GitHub adapter were kept. Older phase documents in this folder describe the previous interface and remain as history; where they mention themes, the sculpture or Three.js, `DESIGN_SYSTEM.md` replaces them.

## Replace before launch
| What | Where | Now |
|---|---|---|
| Resume | Put the PDF in `public/assets/resume/`, then set `src`, `label` and `"status": "approved"` under `resume` in `src/content/site.json` | A page marked as a sample |
| LinkedIn and Instagram | `social` in `src/content/site.json`: set the real `url` and delete `"placeholder": true` | They open the sites' front pages |
| Venture logos (optional) | See `CONTENT_GUIDE.md`, `logo` | Names set in type |
| Hearth and WaterBuddy screens (optional) | `gallery` in `src/content/projects/index.json`; files in `public/assets/projects/<slug>/` | Drawings |

Links marked `placeholder` are left out of structured data.

## Decisions
- **Alumni Connect** replaces the name Alumni Portal. `/work/alumni-portal` redirects to `/work/alumni-connect`.
- **University branding.** The owner may show Research Hub and Alumni Connect only without Rathinam branding. Their screens are the owner's unbranded images, and links to the two live deployments were removed because those sites carry the branding. A browser test keeps them out.
- The Experience page opens on the journey from 2020 to 2026. See "The climb" in `DESIGN_SYSTEM.md`. The homepage links to it. No package was added for it.
- A new intro film opens the homepage once per browser tab. See "Intro film" in `DESIGN_SYSTEM.md`. No package was added for it.
- The old theme switch, brand intro, 3D sculpture and Three.js were removed. Lenis 1.3.30 (MIT, no dependencies, no install scripts) was added for smooth scrolling.

## Checks
`npm run check`, then `npm run test:e2e` and `npm run test:audit`. After changing the first screen, run `npm run assets:og` to refresh the sharing image.
