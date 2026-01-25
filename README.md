# AccountManager_JS

A full‑stack personal finance manager:
- Frontend: React 18 + Vite, MUI v5, AG Grid v31 (Quartz theme), ECharts 5
- Backend: Flask API (Python 3.12.7), SQLite (created locally at first run)
- Desktop host: .NET 10 WebView2 (single taskbar icon, embedded logs)

For detailed frontend notes, see `account-manager-react/README.md`.

## Repository structure
- `account-manager-react/` — React app
  - `src/` — UI (AG Grid tables, donut charts, summaries)
  - `dist/` — Vite production output (created by `npm run build`)
  - `AccountManagerWebHost/` — WinForms WebView2 host (serves `dist/`, shows logs)
- `AccountManager_flaskApi/` — Flask API and local SQLite database (auto‑created)

## Prerequisites
- Node.js 18+ and npm
- Python 3.12.7 with pip/venv
- .NET SDK 10.0.x (for the WebView host)
- Microsoft Edge WebView2 Runtime (Evergreen) installed (one‑time)

## Backend (Flask API)
Location: `AccountManager_flaskApi/`

- Create and activate a virtual environment, then install dependencies:
  - Windows PowerShell:
    - `python -m venv .venv`
    - `.venv\Scripts\Activate.ps1`
  - Install:
    - `pip install flask flask-cors sqlalchemy pandas numpy`
- Run the API:
  - `python app.py`
- Defaults and notes:
  - Listens on `http://localhost:4996/`
  - Creates `AccountManager_flaskApi/account-manager.db` if not present
  - CORS allows localhost dev by default; adjust as needed if serving elsewhere

## Frontend (React + Vite)
Location: `account-manager-react/`

- Install: `npm ci`
- Dev: `npm run dev` (default `http://localhost:3000/`)
- Build: `npm run build` → outputs to `dist/`
- API base URL:
  - Frontend fetches the backend at `http://localhost:4996/` by default
  - You can set `VITE_API_BASE_URL` in `.env` to point to a different host/port

See `account-manager-react/README.md` for theming, grids/charts behavior, and WebView host details.

## Desktop Host (single icon + logs)
Location: `account-manager-react/AccountManagerWebHost/`

- Run (serves the built UI and shows logs; F9 toggles logs pane):
  - `dotnet restore`
  - `dotnet run`
- Publish and pin (one‑time to get a taskbar icon):
  - Build UI first: `cd .. && npm run build`
  - `cd AccountManagerWebHost`
  - `dotnet publish -c Release -r win-x64 -p:PublishSingleFile=true --self-contained false`
  - Pin `bin/Release/net10.0-windows/win-x64/publish/AccountManagerWebHost.exe` to taskbar

Troubleshooting notes are also captured in `account-manager-react/README.md`.

## Configuration and security
- Do not hardcode private IPs or secrets in code.
  - Frontend should use `VITE_API_BASE_URL` when differing from localhost.
  - Backend CORS can be narrowed/expanded via configuration if needed.
- Git hygiene:
  - Ensure local SQLite files are ignored (e.g., `AccountManager_flaskApi/*.db`)
  - Do not commit machine‑specific or credential files

## Troubleshooting
- CORS errors: verify API is running; if hosting UI/API on different hosts/ports, adjust CORS and `VITE_API_BASE_URL` accordingly.
- Port conflicts: change the dev server or API port and update configuration.
- WebView host shows blank page: ensure `dist/` exists and WebView2 Runtime is installed.