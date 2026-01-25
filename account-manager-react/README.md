# Introduction
AccountManager_JS (Web GUI) is a React‑based interface for managing accounts, transactions, and groups. It provides fast, spreadsheet‑like data grids and visual summaries so you can explore, edit, and export your financial data with confidence.

Key capabilities:
- AG Grid–powered tables with inline editing, multi‑column filter/sort, quick search, and CSV export (visible columns/rows).
- Summaries and charts: dual donut charts bound to the grid’s current state (filter/sort/quick search) for Net1 and Net2.
- Grouping: view balances by group/subgroup; donut drilldown can navigate from groups to subgroups.
- Consistent numeric formatting (thousand separators, 2 decimals) with the current currency prefix.
- Import/refresh data from files while preserving existing semantics.

Tech stack: React 18, Vite, MUI v5, AG Grid v31 (Quartz), ECharts 5, moment.

Status: Migrated to Vite/React 18/MUI v5, upgraded AG Grid to v31 Quartz, replaced `ElementSummary` with `ElementSummary2`, added compact 12px body text and grid density, and bound donuts to the grid state.

Development
- Dev: `npm run dev` (http://localhost:3000/)
- Build: `npm run build` → outputs `dist/`
- Preview static build: `npm run preview`

# Theming

- App‑level light/dark toggle switches MUI palette and AG Grid theme class.
- AG Grid: light = `ag-theme-quartz`, dark = `ag-theme-quartz-dark`.
- Only `ag-grid.css` and `ag-theme-quartz.css` are imported; dark is enabled via container class (future‑proof per AG Grid docs).
- Compact grid variables applied for both themes (12px font, 26px row height, 28px header).

# Grids and Charts
Formatting
- Columns fit container width and re‑fit on grid resize.
- Compact density: 12px grid font, 26px rows, 28px headers; sensible `minWidth` defaults.
- Semantic dividers in `ElementSummary2`.

Donuts
- Slices use absolute values; color reflects sign (green/red).
- Tooltips show signed values with currency and percent of the visible total.
- Emphasis labels tuned for compact UI.
- Slice click drilldown: click a master group slice to show its subgroups in both donuts; click any subgroup slice to return to top level. Single-level depth. Min % threshold applies at sublevel; Income/Outcome is ignored while drilled, and changing it resets to top level.


# Current Work
- Review the position of donuts labels when they're truncated on the outside

## Potential Improvements
- Consider migrating from `moment` in the future if helpful.
- Explore AG Grid Theme Builder for a bespoke theme, if needed.

# Build & Run Options

## Vite
- Dev: `npm run dev`
- Build: `npm run build` → `dist/`
- Serve: `npx serve -s dist -l 3000`

## WebView Host (single icon + logs)
Path: `account-manager-react/AccountManagerWebHost`
- `dotnet restore`
- `dotnet run`
- Automatically finds the React root (looks for `dist`) and serves it with `npx serve`. Logs are shown in‑app; press F9 to toggle.

Publish and pin (one‑time, to get a taskbar icon)
- Build UI first: `npm run build` (creates `dist/`)
- Publish the host:
  - `cd account-manager-react/AccountManagerWebHost`
  - Recommended: `dotnet publish -c Release -r win-x64 -p:PublishSingleFile=true --self-contained false`
  - Optional (no .NET runtime needed): add `--self-contained true` (larger exe)
- Pin the exe:
  - `bin/Release/net10.0-windows/win-x64/publish/AccountManagerWebHost.exe` → Right‑click → Pin to taskbar

Notes
- If the embedded browser is blank or you are prompted, install “Microsoft Edge WebView2 Runtime (Evergreen)” once.
- After pinning: for UI changes, just run `npm run build` again; no need to re‑pin.

Replicating this in another repo — info to provide
- Project basics
  - Repo path and preferred host location (e.g., `<repo>/web/AccountManagerWebHost`)
  - App/window title and default/min window size
  - .NET target (e.g., `net10.0-windows`) and publish mode (self‑contained vs framework‑dependent)
- Static UI details
  - Root folder that will contain `dist/` and the build command (e.g., `npm run build`)
  - Serve port (default 3000) and whether to use `npx serve` (or another static server)
- Theming/UX
  - Light/dark toggle behavior or OS auto
  - App icon `.ico` to embed
  - Logs pane preferences (visible by default, toggle hotkey, auto‑scroll)
- Environment/constraints
  - Env vars/proxy requirements
  - AV/EDR restrictions (we publish with .NET; no PS‑to‑EXE)
  - Code‑signing needs (if any)
- Summary to give to agent:
  - Repo path and desired host folder (e.g., <repo>/web/Host)
  - Web root (where dist will live) and build command (e.g., npm run build)
  - Icon .ico path, window title, default/min window size
  - Port (default 3000), serve choice (npx serve or other)
  - .NET target (e.g., net10.0-windows) and publish mode (self-contained or not)
  - Logs pane: default visible? toggle key? keep F9?
  - Any env vars/proxy or AV/code-signing constraints