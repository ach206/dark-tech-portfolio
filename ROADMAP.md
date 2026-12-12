# Creative Ambition redesign roadmap

**Ground rules**
- Production stays as-is until launch. `main` only gets emergency fixes, which are then merged back into `redesign`.
- Every redesign branch from the phases below starts from `redesign` and merges back into it through a PR. We've already redesigned Phase 1's first branch titled `feature/update-landing-2026` but have some minor additional updates for it as seen below.

## Phase 0: Setup

**You, in account settings**
- [x] Vercel Node version: keep 22 or 24, change anything else to 24

**In the repo**
- [x] Create `redesign` from `main` and pin Node `24.x`
- [x] Protect `main` and `redesign`: PRs only, no force-pushes, no required approvals since I'm the only team member for this repo

## Phase 1: Foundation

**1. `feature/update-landing-2026`**
- [x] Update its outdated `ROADMAP.md` with the contents of this roadmap titled `creative_ambition_redesign_roadmap.md`
- [ ] Merge into `redesign`. `feature/update-landing-2026` will be the brand identity standard for subsequent redesign changes going forward.

**2. `chore/ci`**
- [ ] Run lint, build, unit tests and browser tests on every PR
- [ ] Scan the landing page for accessibility, then add each page as it's redesigned
- [ ] Require these checks on `redesign`

**3. `chore/cleanup`**
- [ ] Stop tracking `.next`
- [ ] Delete the 20 template pages, sample API route, 17 unused components, and unused images and styles
- [ ] Remove the popups and leftover helper code
- [ ] Remove `grained`, `parallax-js`, `isotope-layout`, `swiper`, `jarallax` and `simple-parallax-js`
- [ ] Rename the package from `cvio` and write a real README

**4. `chore/next-16-node-26`**
- [ ] Upgrade to Next 16, React 19 and a current ESLint
- [ ] Fix the old link and image patterns and the config
- [ ] Change the pin to Node `26.x`, add `.nvmrc`, and install Node 26 locally
- [ ] Recheck the `/about` preloader in dev mode
- [ ] Clear the remaining `npm audit` warnings

## Phase 2: Pages

**5. `feature/design-system`**
- [ ] Turn the landing page's colors, type, buttons, filters, nav, footer and stretchy headline into shared pieces
- [ ] Load fonts through `next/font`
- [ ] Add the 404: "It worked on our machine."

**6. `feature/start-a-project`** (`/start`)
- [ ] Headline: "Okay, say more."
- [ ] Fields: what you need, when, the idea, name, email
- [ ] Logo rings draw in as fields are completed
- [ ] Spam protection, a visible email address, and errors that keep what was typed
- [ ] Success message: "Deployed to our inbox."
- [ ] Point every "Start a project" button here
- [ ] *Later:* optional booking after they submit

**7. `feature/work`** (`/work`, replaces Portfolio)
- [ ] "Proof of work. All of it shipped. Some of it on a Friday."
- [ ] Giant rows for the best 5 or 6, each with its own one-liner, then a compact list
- [ ] Web, UX and AI filters once there's enough to filter
- [ ] One data entry plus one image per project, checked by a test
- [ ] "Start with this one" on prototypes, which pre-fills the form
- [ ] Once a sister company project is up: "We trust this studio with our own companies. Yours will be fine."
- [ ] Redirect `/portfolio`

| Label | Line in the key |
|---|---|
| Client | Built for someone else. They have the invoice to prove it. |
| Sister company | Same founder. Different company. Still picked us. |
| Studio product | Our idea. Our code. |
| Prototype | Go ahead, steal this idea. We'll help. |

**8. `feature/studio`** (`/studio`, replaces About and Founder)
- [ ] "Who deploys on Fridays? Hi. The studio is one human and an AI that never asks for Fridays off. The person you talk to is the person who builds it."
- [ ] First-person bio with your engineering experience, talks and accolades
- [ ] Say that you review everything AI helps make
- [ ] "Build, educate, motivate, repeat" as the studio's values
- [ ] One sincere line about Unshackle
- [ ] Redirect `/about` and `/founder`

## Phase 3: Launch prep

**9. `feature/wakatime-stats`**
- [ ] Replace the sample activity data with WakaTime, with a fallback if it's down
- [ ] Replace the placeholder 48 with your real project count

**10. `feature/share-preview`**
- [ ] New share image, page titles and descriptions in the new voice
- [ ] Sitemap and robots file

**11. `chore/remove-legacy`**
- [ ] Delete the old theme's styles, icon fonts, layouts and `typed.js`
- [ ] Delete the Unshackle logo

## Phase 4: Launch
- [ ] Test on a real iPhone and Android phone, by keyboard and with VoiceOver
- [ ] Add the form and WakaTime keys to Vercel's production settings
- [ ] Confirm there are at least three projects and no placeholders
- [ ] Turn off Vercel's automatic production domains
- [ ] Merge `redesign` into `main`
- [ ] Test the staged build, including links, redirects, share cards and a real form submission
- [ ] **Promote it. On a Friday.**
- [ ] If you're on Vercel's Hobby plan, hold off on a second deploy until you're sure, because rollback only goes back one

## Phase 5: After launch
- [ ] Delete `redesign`; new work branches from `main`
- [ ] Require the PR checks on `main`
- [ ] Turn automatic production domains back on, with checks required before a deploy goes live
- [ ] Start monthly dependency updates, a weekly site check and form failure alerts
- [ ] Add analytics, if you want them