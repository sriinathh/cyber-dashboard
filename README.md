# CyberShield — Real-Time SOC Dashboard

This workspace contains a backend (Express + Socket.io) and a frontend (React) demo for a SOC-style dashboard.

Running backend:
```
cd backend
npm install
node server.js
```

Running frontend:
```
cd frontend
npm install
npm start
```

Notes:
- Backend will attempt an SSH connection if `SSH_HOST` is set; otherwise it uses a local simulator.
- Frontend connects to `http://localhost:4000` by default.
