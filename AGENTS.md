# Code Architecture Rules

## Hard Rule: Maximum 100 Lines Per Source File

- Every source code file (`.ts`, `.tsx`, `.js`, `.jsx`, etc.) created or substantially modified MUST stay **<= 100 lines**.
- **How to comply**: Split large pages, components, hooks, services, helpers, and constants into small, single-responsibility files within the same feature folder.
- **Exceptions**: Auto-generated files and lockfiles.
- **Verification**: Before finishing any task, verify line counts of all created and modified files and split any file exceeding 100 lines.
