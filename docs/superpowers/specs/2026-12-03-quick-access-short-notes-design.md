# Quick Access and JEE Short Notes — Design

## Intent
Make the existing top-left library mark a working Quick Access control so students can jump to their subject libraries and reach verified chapter-wise JEE Main revision notes and formula sheets.

## Goals
- Open an accessible slide-out drawer from the header icon.
- Provide shortcuts to Physics, the three Chemistry branches, and Mathematics in the existing local library.
- Provide searchable, subject-filtered chapter-wise revision-note and formula-sheet links for all 97 verified PrepWiser entries (37 Physics, 29 Chemistry, 31 Mathematics).
- Let users save note chapters as favourites using a separate, versioned localStorage key.
- Clearly disclose that links open an external website and full sheets/PDF downloads may require free Google sign-in.

## Non-goals
- Do not copy, bundle, or redistribute third-party PDFs.
- Do not modify Dexie schemas, existing notes, uploaded PDFs, bookmarks, or backup/import behavior.
- Do not require a new dependency or account connection.

## Approaches
- **Chosen: lightweight external-link catalog.** Store verified chapter URLs in a static typed catalog; render a drawer with search, subject tabs, and favourites. This keeps the app small and preserves local user data.
- Bundle PDFs locally. Rejected because it increases app size and creates update/copyright complications.
- Link only to subject index pages. Rejected because it adds extra navigation and does not meet the requested chapter-wise access.

## Constraints and decisions
- Reuse the existing React, TypeScript, lucide-react, and CSS theme.
- Use the exact chapter URLs verified from the public PrepWiser subject indexes.
- Persist only the new favourites list under `jee-vault-short-note-favorites-v1`.
- External links open in a new tab with `noopener noreferrer`.
