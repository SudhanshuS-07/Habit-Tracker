# Habit Tracker

A responsive, local-first dashboard for managing daily routines. Built with HTML, CSS and vanilla JavaScript, without external dependencies.

## Features

- Add, rename, delete and complete daily habits.
- Track completion percentage and remaining habits.
- Save habits in browser local storage and reset completion on the next local calendar day.
- Reject duplicate names and invalid saved entries.
- Responsive dashboard, keyboard focus indicators and live status messages.

## Getting started

Download or clone this repository and open `index.html` in a modern browser. No build step or package installation is required. Browser storage behavior for local files may vary.

## Architecture

| File | Responsibility |
| --- | --- |
| index.html | Semantic dashboard structure |
| style.css | Responsive layout and interaction styling |
| script.js | Habit state, persistence, validation, rendering and daily statistics |

Saved data uses the `habit-tracker-v1` key with a local calendar date and an array of habit names and completion flags. The decoder validates entries and clears completion flags from earlier dates.

## Testing

JavaScript syntax and saved-data decoding were checked, including duplicate names, invalid entries, non-boolean completion flags, malformed data shape and previous-day completion. Statistics logic was checked for empty, partial and complete lists during development.

Manual browser verification checklist (not yet executed):

- Add, rename, complete and delete a habit; verify counters.
- Reject blank and duplicate names.
- Reload and verify persistence.
- Verify daily rollover and keyboard focus.
- Check narrow mobile layouts and storage-disabled behavior.

## Limitations

This is a single-device daily tracker, not a historical analytics or cloud synchronization service. Clearing browser storage removes saved habits. Full browser and visual verification remains outstanding.
