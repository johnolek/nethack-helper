# NetHack helper

A local NetHack 5.0 reference site; see README.md for the layout.

## Workflow
- Work in `.claude/worktrees/<topic>` on a branch named for the topic, then fast-forward `main` locally. No PRs. John pushes.
- A push to `main` runs the check, the specs and the build, then deploys `dist/` to GitHub Pages.
- Commit messages are a single title line saying what it adds or fixes. No body, no
  attribution trailer.

## Commands
- `npm run dev -- --port 3520` dev server
- `npm test` specs (vitest); `npm run check` svelte-check and tsc
- `node scripts/build-data.ts` rebuilds `src/data/generated/`; do not edit it
- `node scripts/build-sources.ts` checks every Sources line; run it after editing one

## The site
- Vite, Svelte 5, TypeScript. One page with `#/` routes. Nothing from the network.
- Hand-written pages are `src/pages/**/*.svelte`; a file's path is its address. Role notes are in `src/role-notes/`.
- `src/lib/objects.ts`, `monsters.ts`, `roles.ts`, `name-links.ts` and what they import are also loaded by `vite.config.ts`: write their imports with the `.ts` extension, and JSON imports with `with { type: "json" }`.
- In a page: a table goes inside `<div class="table-wrap">`, a literal `{` is `&#123;`, a section ends with `<p class="src">…</p>`.
- A bullet that only titles a sub-list is a heading: `h3` under an `h2`, `h4` under an `h3`. One-line bullets go above the first heading or under the heading they describe.
- Check facts against `nethack-git/` (the 5.0 source) before writing them. The wiki dump
  mostly describes 3.6.
- The look: everything you operate is the game screen (monospace, the game's colours,
  inverse-video menu headings, square corners, 1px rules, no gradients or shadows);
  prose is set in a book serif. Keep it that way.
- Every change to the monster card makes a monster easier to understand at a glance.

## Writing
- Describe what the game does and what each choice costs. Avoid prescriptive tips
  ("never", "always", "do X") that make one way of playing sound like the only way.
- Reference pages assume no particular role. Anything role-specific goes on that role's
  page (`#/role/<name>`), and on the Runs page through the role's reminders.
- No personal play history (past characters, deaths) outside the Runs page.
- No character data entry outside the Runs page's notes.
