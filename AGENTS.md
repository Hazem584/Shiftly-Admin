# Code Architecture Rules

## Hard Rule: Maximum 100 Lines Per Source File

- Every source code file (`.ts`, `.tsx`, `.js`, `.jsx`, etc.) created or substantially modified MUST stay **<= 100 lines**.
- **How to comply**: Split large pages, components, hooks, services, helpers, and constants into small, single-responsibility files within the same feature folder.
- **Exceptions**: Auto-generated files and lockfiles.
- **Verification**: Before finishing any task, verify line counts of all created and modified files and split any file exceeding 100 lines.

## Hard Rule: Maximum One Class Per Source File

- Every new or modified hand-written source file may declare **at most one class**. Files with no class are allowed.
- Count public, private, abstract, sealed, and nested class declarations. Put each additional class in its own file and keep related files in the same feature or layer.
- Check the class count in each new or modified source file before finishing. Auto-generated files are exempt.

## Admin engineering rules

1. **Architecture** — Keep React views, application hooks, domain types and repository implementations separate. Access services through the existing providers.
2. **Feature tests** — Add unit tests for logic and hooks and component tests for admin workflows, including denied access and API failures.
3. **Regression tests** — Add a reproducer for each bug fix and verify the expected behavior after the fix.
4. **Responsive layout** — Verify phone, tablet and desktop browser layouts, especially data tables, filters, navigation and dialogs.
5. **Localization** — Use typed message keys, add Arabic and English translations, format dates and numbers by locale, and check RTL.
6. **Themes** — Use shared CSS variables and check readability, focus, hover and disabled states in light and dark modes.
7. **Performance** — Lazy-load pages, paginate large data sets, cancel stale requests, and avoid duplicate reads or polling hidden pages.
8. **Error handling** — Show loading, empty, success and recoverable error states. Preserve filters and form input on failure. Prevent duplicate actions.
9. **Validation** — After final edits run `npm run typecheck`, `npm run build` and the complete `npm test` from this repository. If backend code also changed, run its full build and test suite and check the admin API contracts.
10. **Database safety** — Use authorized API operations for changes. Verify destructive actions identify the intended workspace and record. Review and test any related server migration on an isolated database before production deployment.
11. **Security** — Respect admin permissions in navigation and actions, verify server enforcement, and keep credentials, tokens and sensitive records out of client logs and bundles.
12. **Cleanup** — Remove obsolete components, unused imports, styles and debug output made unnecessary by the task. Preserve unrelated edits.
13. **Documentation** — Update the README, admin workflow notes and relevant API documentation for changed behavior, permissions or setup.
14. **Final report** — Summarize changes, checks and outcomes, failures, skipped checks, known limitations and deployment needs.
