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
