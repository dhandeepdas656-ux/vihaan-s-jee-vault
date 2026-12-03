# Quick Access and Short Notes Implementation Plan

> **For agentic workers:** Implement inline on the feature branch, then verify with the catalog test, production build, and browser smoke test.

**Goal:** Add a working header Quick Access drawer with subject shortcuts and 97 chapter-specific revision-note/formula-sheet links.

**Architecture:** Add a typed static chapter catalog and a focused React drawer component. Connect it to the existing app header and theme variables without touching the local database.

**Tech Stack:** React 18, TypeScript, lucide-react, CSS, Node built-in test runner.

**Spec:** `docs/superpowers/specs/2026-12-03-quick-access-short-notes-design.md`

## Global Constraints
- Do not alter Dexie schema or existing file/backup data.
- Use verified PrepWiser chapter URLs; do not invent URL slugs.
- Keep external PDFs hosted by their publisher.
- Keep favourites in a new versioned localStorage key.

## Review Focus
- Search returns no false positives and empty states are readable.
- Favourites persist safely and malformed localStorage does not crash the drawer.
- All 97 catalog entries have unique chapter names and valid subject-specific URL paths.
- Header control is keyboard-accessible and has a clear close action.
- Mobile drawer fits the viewport and does not overlap the app underneath.

---

### Task 1: Catalog and data validation

**Files:**
- Create: `src/shortNotes.ts`
- Create: `tests/short-notes.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces `shortNoteResources: ShortNoteResource[]` and the `NotesSubject` type.

- [x] Catalog populated from the three verified public subject indexes.
- [x] Add Node test validating counts, unique chapter names, and URL prefixes.
- [x] Add `test:short-notes` npm script.

### Task 2: Quick Access drawer

**Files:**
- Create: `src/QuickAccess.tsx`
- Modify: `src/App.tsx`
- Modify: `src/style.css`

**Interfaces:**
- Consumes `shortNoteResources` and `Subject`.
- Produces `QuickAccess({ onSelectSubject })`.

- [x] Add subject shortcuts, Chemistry branch shortcuts, chapter search, subject tabs, external note/formula links, and favourites.
- [x] Replace the static header logo mark with the interactive menu trigger.
- [x] Style drawer responsively using existing theme variables.

### Task 3: Verification and deployment

**Files:**
- Verify: `tests/short-notes.test.mjs`
- Verify: `npm run build`
- Verify: live browser smoke test after deployment.

- [x] Run catalog validation and production build (GitHub Actions: test and build passed).
- [x] Inspect drawer, subject tabs, search, and links for all three subjects in the live browser.
- [x] Confirm the production deployment succeeds (GitHub Pages deploy job passed).
