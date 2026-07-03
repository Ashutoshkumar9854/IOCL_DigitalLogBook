# IOCL Digital Logbook System

Local development instructions

Prerequisites
- Node.js 16+ installed

Install dependencies (root will install subproject deps):

```powershell
npm install
npm run install-deps
```

Start both backend and frontend dev servers:

```powershell
npm run dev
```

Backend: http://localhost:5000/
Frontend: http://localhost:5174/ (Vite may pick a different free port)

Notes
- I added `scripts/dev-runner.js` and a root `dev` script to run both dev servers concurrently without requiring the global `concurrently` binary.
- If you prefer the original approach, run `npm run start` to start built servers.
