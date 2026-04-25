---
name: retro-export-formats
description: Maintains Retro Room end-of-retro exports. Use when adding or changing Markdown, CSV, Jira, Linear, GitHub, or other summary export formats.
---

# Retro Export Formats

## Export Contract

Every export should include:
- Room or retro title when available.
- Notes grouped by retro column.
- Vote counts for notes.
- Action items with owners and completion state when supported.
- No hidden author metadata for anonymous notes.

## Format Guidance

- Markdown: readable summary for humans.
- CSV: quoted fields with stable columns for spreadsheets.
- Jira: wiki-style headings and bullet lists.
- Linear and GitHub: Markdown issue draft with top notes and action checklist.

## Change Workflow

1. Identify whether the change affects all formats or one format.
2. Preserve stable CSV headers unless the user asks for a breaking change.
3. Keep issue-draft exports concise enough to paste into Linear or GitHub.
4. Add sample data coverage when export logic becomes complex.
5. Run `npm run build` after code changes.
