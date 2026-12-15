# ueu-canvas

This is the source code for the [`@ueu/ueu-canvas`](https://www.npmjs.com/package/@ueu/ueu-canvas) npm package — a TypeScript library for interacting with the Canvas LMS API. It provides typed interfaces, data fetching utilities, and helpers for working with Canvas objects such as courses, enrollments, content items, terms, users, rubrics, and files.

The package is built with TypeScript (`tsc`) and publishes its compiled output from the `dist/` directory.

## What's in here

- **Courses** — fetch course data, manage blueprint courses, modules, sections, and course start dates
- **Content** — typed wrappers for Canvas content items: assignments, discussions, pages, and quizzes
- **Enrollments** — enrollment generators and role helpers
- **Terms** — term fetching and date parsing from term names
- **Users** — user generators
- **Fetch** — low-level utilities for paginated Canvas API requests (`getPagedDataGenerator`, `fetchJson`, typed GET/write configs)
- **Rubrics** — rubric and rubric association types and helpers
- **Files** — Canvas file types
- **Mocks** — mock data for testing

## Installation

```bash
npm install @ueu/ueu-canvas
```

## What you can import

`package.json` has an `exports` map, so these are the only import paths that work:

- `@ueu/ueu-canvas` is everything on the root. The root is a barrel, so importing one thing from it pulls the whole library into your bundle. In a small entry point (a background script, for example), import from a subpath instead.
- `@ueu/ueu-canvas/assert` is the tiny `assert(value, message?)` helper (plus `AssertionError`). Use it instead of the npm `assert` package.
- Subpaths for each part of the library: `/course`, `/content`, `/fetch`, `/term`, `/users`, `/enrollments`, and the files inside them (for example `/course/changeStartDate` or `/content/pages/PageKind`), plus the single-file modules `/Account`, `/baseCanvasObject`, `/canvasDataDefs`, `/canvasUtils`, `/date`, `/files`, `/instance`, `/NotImplementedException`, `/profile`, `/rubricTypes`, `/rubrics`, `/toolbox` and `/types`.
- Mock data for tests lives in `__mocks__` folders and is reachable the same way (for example `/course/__mocks__/mockCourseData` and `/__mocks__`).
- Not importable: `consts`, `fixes`, and anything else not listed above. They are internal.

TypeScript needs `moduleResolution` of `bundler`, `node16` or `nodenext` to find the types for subpaths.

Adding a file to a public folder makes it public. `npm run build` runs `scripts/checkExports.js`, which fails the build if an export points at a file that is missing and lists the compiled modules that are still private.

## Build

```bash
npm run build
```

## Test

```bash
npx jest
```

## Tag a release to get auto-publish to run

First merge a version bump of `package.json` to `main`. The publish workflow refuses a tag that does not equal `v<package.json version>` or that points at a commit not on `main`. The publish job runs in the `npm-publish` environment, so it waits for approval when that environment has required reviewers. Push one release tag at a time. A publish run that has started blocks later ones until it finishes, including while it waits for approval, so a tag pushed meanwhile queues as pending. GitHub keeps only one pending publish run, so a further tag pushed while one is pending cancels the pending run, and that version is not published.

```bash
git tag v1.1.1
```

```bash
git push origin v1.1.1
```

## Testing changes to ueu-canvas locally with lxd-tools

1. Build and pack ueu-canvas
``` bash
cd <local ueu-canvas repo>
npm run build && npm pack     # creates ueu-ueu-canvas-<version>.tgz
```

2. Install the tarball into lxd-tools and clear the webpack cache
``` bash
cd <local lxd-tools repo>
npm install --no-save <local ueu-canvas repo>/ueu-ueu-canvas-<version>.tgz
rm -rf node_modules/.cache/webpack/default-development
```

3. Test

4. After testing, restore the registry version and clear the cache again
``` bash
cd <local lxd-tools repo>
npm install
rm -rf node_modules/.cache/webpack/default-development
```

- `--no-save` leaves `package.json` and the lockfile untouched.
- Clear the cache after each install, not just once. Webpack caches the previous build of `ueu-canvas`, so without the wipe you may test stale code.
- Re-run `npm run build && npm pack` and repeat steps 2-3 after every change to `ueu-canvas`.
