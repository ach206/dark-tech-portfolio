# Website action plan

What's left after the new landing page, in suggested order. Each feature is its own branch.

**Must ship before launch:** 1 to 5. **Can follow after:** 6 to 8.

## 1. Ship the landing page
`feature/update-landing-2026` (current branch)

- [ ] Commit the landing page work, leaving out the `.next` build files
- [ ] Open a pull request, but hold the public launch until 2 and 3 are in (the stats are still placeholders)

## 2. Real stats
`feature/wakatime-stats`

- [ ] Connect WakaTime to the activity chart and minutes count (`src/lib/activity.js`)
- [ ] Sort WakaTime projects into Web, UX and AI
- [ ] Keep the API key in an environment variable
- [ ] Decide what shows if WakaTime is down
- [ ] Replace the placeholder project count of 48 (`src/data/studio.js`)

## 3. Start a project
`feature/contact`

- [ ] Choose where the button goes: email, form or booking link (currently LinkedIn)
- [ ] Build it and update the link (`src/data/studio.js`)
- [ ] If it's a form: add spam protection and a confirmation message

## 4. Share cards and search
`feature/share-preview`

- [ ] Rewrite the share title and description to match the new voice
- [ ] Design a new share image and link it with a full web address
- [ ] Give each page its own title and description
- [ ] Add a sitemap and robots file

## 5. Site cleanup
`chore/cleanup`

- [ ] Delete the 20 leftover template pages (`/_blog`, `/_contacts`, `/_works` and so on) and the sample API route
- [ ] Remove the images, styles and packages only those pages use
- [ ] Stop tracking `.next` in git
- [ ] Update outdated packages, including Next.js, then retest
- [ ] Add a 404 page in the new style

## 6. About page
`feature/about-redesign`

- [ ] Move to the new design, navigation and footer
- [ ] Rewrite the copy: studio first, less "AI SaaS company"

## 7. Portfolio page
`feature/portfolio-redesign`

- [ ] Move to the new design
- [ ] Turn Unshackle into a proper case study, with a sincere tone and no satire
- [ ] Add more projects to back up the project count

## 8. Founder page
`feature/founder-redesign`

- [ ] Move to the new design
- [ ] Tighten the bio and make the talks stand out (GitHub Universe, SXSW, 200OK)

## Launch day

- [ ] Add analytics, if wanted
- [ ] Check every link, the share card and all pages on the live site
- [ ] Deploy. Preferably on a Friday.
