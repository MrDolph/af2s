# Quantum Practice integration

Prepared 11 December 2026. Current route: `/minitab/admin/quantum-practice`. Instructor login is required.

The initial public learning-section plan below is historical. The user subsequently required instructor-only access; this supersedes public-access statements. The original owner-only ChatGPT Site was read without altering its source, publication or audience. Source commit: `7742ee005830b90d5d02a28a8ff994ed85fdd1a4`.

The four original static assets are adapted under `public/quantum-practice-lab/`. A Next.js page supplies the shared af2s header, metadata and privacy explanation. An iframe isolates the original interface's global CSS and scripts from existing af2s simulations. Its full-page link supports small screens and direct workspace access. No dependency, API, account, credential or infrastructure change is required.

Retained: all 12 exercise templates, search/stage filters, status/evidence checks, browser-local research log and fixes, notebook JSON import/export, preparation downloads, clipboard copying and student-guide download. No calculations run on the site. Templates retain unresolved structure/pseudopotential and convergence gates; no computed material results are claimed.

Removed from public assets: owner's name, personal-research-space branding, machine specifications, previous Si/Ge run results and personal unresolved-issue history. Environment content is now a generic learning checklist. Historical memory figures were removed from the exercise data.

## Data handling

An empty notebook is created per browser using `af2s-qe-lab-v1`. Notebook content is not sent to an API, analytics, GitHub or ChatGPT Sites. The original site's browser storage is on another origin and is not automatically transferred. A user may explicitly export there and import here. Only compatible, validated backups are accepted; importing asks before replacing the notebook. Damaged browser data is not silently overwritten on load. Export current work before importing.

Browser-local does not mean authenticated, encrypted or safe on a shared device: other people using the browser and scripts running on the af2s origin may access browser storage. Do not put confidential participant information or sensitive research data here. Use a trusted device and keep exports private. Cloud syncing and a protected research vault are outside this integration.

## Local review

Working directory: `C:\DevCorner\afactor_edtech_stem_studio\af2s`.

```powershell
node checks/quantum-practice.cjs
node node_modules/typescript/bin/tsc --noEmit --incremental false
npm run build
npm run dev
```

Sign in at `http://localhost:3000/minitab/admin/login`, then open Quantum Practice on the instructor dashboard. Review the 12 cards, all four workspace views, narrow/mobile layout, exercise dialog, validation gate, persistence after reload, import replacement confirmation, and notebook/guide downloads. Enter synthetic notes only for testing. Check that personal entries never appear in network requests.

GitHub publication is pending final review. Repository remote: `https://github.com/MrDolph/af2s.git`. Never stage `.env.local`, notebook exports, original private source checkout or unrelated work. No original ChatGPT Site publication is needed.

## Verification — 11 December 2026

- `node checks/quantum-practice.cjs`: 25 checks passed, covering actual rendering functions, filters, all views, dialog, progress persistence/reload, evidence gates, backup validation, malformed storage recovery, escaping and exclusion of personal history/network-write code.
- `node checks/site-analytics.cjs`: existing analytics regression checks passed.
- `node checks/embed-layout.cjs`: all 43 existing embed layouts passed.
- JavaScript syntax checks passed for app, data and notebook validation scripts; Git diff whitespace check passed.
- Headless Chrome, fresh temporary profile, synthetic data only: desktop 1440×1000 and mobile 390×844 passed. Observed 12 cards, search, modal, validation rejection, saving/reloading progress, research log and fix creation, guide rendering and no horizontal mobile overflow. No JavaScript exceptions or external requests were observed for the isolated workspace. Screenshots and QA runner remain outside the repository in this chat's local visualization directory.
- First browser attempt expected one search result for “pseudopotentials”; two original exercise descriptions matched. Corrected the harness to search the exact exercise title, then the full run passed. No application patch was needed for that assertion.
- `npm run build`: initial run compiled, passed TypeScript and generated all 137 pages, then stopped with an existing Next.js 16.4.2 security upgrade reminder. The same command was retried as prompted and exited 0, retaining the warning. No dependency changes were made.
- Production `next start -p 3091`: `/quantum-practice` returned HTTP 200 with the workspace iframe/privacy notice. All five workspace assets returned HTTP 200 with exact SHA-256 matches to source. Temporary QA server stopped afterward.

The build warning remains unresolved. Upgrade the existing Next.js dependency in a separate reviewed change before public release. Vendor security information: https://nextjs.org/blog/november-2026-security-release. Successful compilation does not establish that the installed dependency is secure. Scientific calculation templates were retained rather than numerically executed or independently validated in this work.

No commit, GitHub push, original Sites publication, cloud configuration change or transfer of personal notebook entries was performed.


## Instructor-only correction — 11 December 2026

Removed Quantum Practice from both public navigation menus. Added its entry to the authenticated instructor dashboard. Moved its Next.js page to `/minitab/admin/quantum-practice`; the old page redirects there after authentication. The existing instructor gate now also protects `/quantum-practice` and every `/quantum-practice-lab/` HTML/JS/CSS URL. Valid student sessions do not grant access. Missing instructor configuration fails closed. Protected responses use `Cache-Control: private, no-store` and `X-Robots-Tag: noindex, nofollow`. The page also declares noindex metadata. The student toolbar is hidden in instructor routes so it cannot misleadingly offer a student logout there.

This reuses the existing instructor passcode mechanism, not a new individual identity system. Anyone given the instructor passcode can enter. Browser notes remain local and unencrypted; logging out does not erase browser storage. No passcode/environment value was read or changed. Workspace files must continue to be deployed through Next.js with the proxy enabled, never independently served as a public static folder. No commit, push or deployment was performed for this correction.

Instructor-access validation: `node checks/quantum-instructor-access.cjs` passed 46 isolated checks of the actual proxy with synthetic credentials. The existing 25 workspace checks, analytics regression and 43 embed layout checks also passed. A temporary production Next.js server with synthetic passcodes passed 30 actual HTTP checks: public menu entry absent, instructor dashboard entry present, anonymous/student/incorrect instructor blocked from both page and all five assets, correct instructor allowed, private/no-store/noindex headers present, and legacy URL redirects correctly. The first HTTP harness run incorrectly assumed an absolute Location header; corrected it to resolve relative redirects, then all checks passed. No application defect was implicated by that harness failure. Temporary server stopped.

The latest `npm run build` compiled, passed TypeScript, and generated all 137 static pages plus the dynamic instructor workspace, but exited 1 at the existing Next.js 16.4.2 security reminder. Do not describe this build invocation as a full pass. The access-control change does not resolve that dependency advisory; no dependency upgrade was attempted in this phase.

## Full-page return control — 11 December 2026

Added an explicit “Exit full page” control to the standalone workspace header. It returns the top-level tab to `/minitab/admin/quantum-practice`, retaining browser-local notebook data and the existing instructor access gate. The control is hidden inside the portal iframe, where the normal portal navigation is already present. The header stays visible while scrolling; on narrow screens the return control has its own full-width row. The separate Instructor dashboard link remains available.


## Server-enforced private delivery — 11 December 2026

Supersedes earlier public-folder descriptions. All workspace files have been moved out of public/ into src/private/quantum-practice. The existing URLs are delivered by an authenticated, dynamically executed Node route with an explicit filename allowlist. The route independently checks the instructor cookie, uses a constant-time comparison, denies absent/invalid sessions or missing configuration before reading any file, and never caches content. The instructor page independently checks the session on the server before rendering; proxy checks remain an additional layer. No public static workspace copy remains. Next.js file tracing explicitly includes the private files for deployments.

A small session guard hides browser-restored pages until a fresh authenticated check succeeds; it rechecks on focus/visibility/pageshow and every 30 seconds while visible, redirecting to instructor login on rejection or network failure. This does not erase browser-local notebook data or retract material already downloaded by an authenticated user. The existing instructor passcode is still the access credential; no login secret was read, changed or published. These changes remain local until published.

Private-delivery validation: 19 independent server/session tests passed, including direct page and handler calls that bypass the proxy, deny-before-read checks, missing configuration, malformed credentials, student sessions, filename traversal/unknown files, and restored-page/logout checks. Existing 25 workspace and 46 proxy access checks passed; analytics and 43 embed regressions passed. The production build exited 0 and TypeScript passed. All six private files were verified in the server route deployment trace and no public workspace directory exists. A temporary production server using synthetic credentials passed 38 HTTP checks, including all private files and the authenticated session endpoint. Temporary server stopped. The existing Next.js dependency was not upgraded in this work; successful build does not resolve its previously reported advisory. No commit, push or deployment was performed.

## Single-scroll instructor workspace — 11 December 2026

Replaced the fixed iframe height and 640px minimum with a scoped viewport-height flex shell. The header and introduction retain their natural height; the workspace fills the remaining space with min-height: 0. The host page no longer scrolls independently of the workspace. No authentication routes, credentials or notebook storage changed. The 25 workspace and 19 independent server/session checks passed. Chrome preview of the exact new layout stylesheet against the last authenticated production bundle passed at desktop 1440×1000, mobile 390×844 and landscape 844×390: no outer or horizontal overflow, workspace scrolling retained, all 12 cards present. The preview initially ran before React hydration completed, which replaced its temporary DOM changes; waiting for hydration resolved that harness issue. This was a layout preview, not a new full production build. Changes remain local.
