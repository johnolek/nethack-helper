# NetHack helper

A local NetHack 5.0 reference site; see README.md for the layout.

## Workflow
- Commit straight to `main`. No branches, no PRs.
- A push to `main` deploys `site/` to GitHub Pages (`.github/workflows/pages.yml`).
- Commit messages are a single title line saying what it adds or fixes. No body, no
  attribution trailer.

## The site
- One page (`site/index.html`) with `#/` routes, opened from `file://`. No build step,
  no ES modules, no `fetch`, no web fonts or anything else from the network.
- Hand-written pages live in `site/pages/*.js` as HTML in `String.raw` template strings.
- Data marked GENERATED is rebuilt with `python3 tools/build_data.py`; do not edit it.
- Check facts against `nethack-git/` (the 5.0 source) before writing them. The wiki dump
  mostly describes 3.6.
- The look: everything you operate is the game screen (monospace, the game's colours,
  inverse-video menu headings, square corners, 1px rules, no gradients or shadows);
  prose is set in a book serif. Keep it that way.

## Writing
- Describe what the game does and what each choice costs. Avoid prescriptive tips
  ("never", "always", "do X") that make one way of playing sound like the only way.
- Reference pages assume no particular role. Anything role-specific goes on that role's
  page (`#/role/<name>`), and on the Runs page through the role's reminders.
- No personal play history (past characters, deaths) outside the Runs page.
- No character data entry outside the Runs page's notes.
