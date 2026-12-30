# Changelog

What changes in each version, for whoever uses or develops the project. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## Unreleased

### Added

- `npm run e2e` opens the pages in a browser. It fails if one of them logs an error, asks for a file that does not exist, shows text outside the application or keeps repainting while nobody touches it.
- GitHub checks types, lint, format, tests, the build and its size in every pull request.
- GitHub also looks for secrets, unsafe code, and new dependencies with known vulnerabilities or unexpected licenses.
- `npm run format` and `npm run format:check`, with Prettier, for the new folders only.
- MIT license, for the web application and for the Rust module. `package.json` names it too.
- Security policy, guide for contributors and `.editorconfig`.
- The version of Node in `package.json` and `.nvmrc`.
- `npm run unused`, also in every pull request. It fails when somebody adds a file that nothing imports or a dependency that nothing uses.
- Dependabot proposes the updates of npm, Cargo and the GitHub actions once a week.

### Changed

- Vite builds and serves the application, and Vitest runs its tests. They replace Create React App, which nobody maintains. `npm audit` goes from more than a hundred warnings, six of them critical, to none.
- React Router goes from version 6 to 7, jsPDF from 2 to 4 and TypeScript from 4.9 to 6.0.
- The application needs Chrome or Edge 111, Firefox 114, Safari 16.4 or a later version, all from 2023. Before, it also covered older ones.
- Building it needs Node 22.22.2, 24.15, 26 or a later version of those lines.
- `npm run build` no longer rewrites the lessons and does not need a Unix shell. It does not look at the types: `npm run verify` checks them first.
- `npm test` runs every test once and ends.
- `npm run lint` stops at a warning too, and covers the browser tests and the lessons. What was already wrong is counted in `eslint-suppressions.json`, and anything new fails.
- The type-check covers the tests.
- The first JavaScript file that a page downloads goes from 268 to 98 kB with gzip. three.js and the performance panel are loaded apart.
- The README says what works today and what does not.
- Eighteen old documents now warn that they do not describe the current state. Sixteen of them also warn that nothing in the repository backs the accessibility or the performance that they claim.
- `.gitignore` covers what Cargo, wasm-pack, Vite, Playwright and the TypeScript compiler write.

### Fixed

- A clean clone compiles without the Rust module.
- Pages no longer show a piece of source code.
- The theme button changes the theme, and the choice is still there after a reload. The application opens even if the stored preference is damaged.
- `/progress`, `/analytics` and lessons 11 to 22 no longer repaint without end.
- The progress panels notice what is recorded while they are open, and the time of a lesson starts from zero in the next one.
- Lessons 33, 39 and 57 no longer show a backslash in front of some quotes.
- Two fonts that no page used are no longer requested, and the step diagram no longer logs an error.

### Removed

- The source maps are no longer published with the application.
- npm scripts for Create React App, and two that only called `npm audit`: `eject`, `dev:clean`, `build:clean`, `audit-fix` and `security-check`.
- npm scripts that never failed or never started: `doctor`, `analyze`, `audit:a11y`, `audit:a11y:full`, `audit:a11y:ci`, `test:a11y`, `test:a11y:watch` and `test:viz`.
- Four checks that passed whatever they found: `test-accessibility.js`, `analyze-bundle.sh`, `scripts/accessibility-audit.js` and `scripts/doctor.js`.
- The scripts of old migrations, and `config.json`, which nothing read. All these files are still in the `archive/pre-cleanup` tag.
- 674 generated files that were in Git by mistake: the Rust build folder, old logs and the TypeScript cache.
