# AMP SACCO

Fullstack AMP SACCO (member + admin). Monorepo with backend (Node/Express + Sequelize) and frontend (React).

## Quick start (dev)
1. Backend
   cd backend
   npm install
   cp .env.sample .env   # edit .env with DB credentials
   node seed.js          # optional: create sample admin/member
   npm run dev

2. Frontend
   cd frontend
   npm install
   npm start

Visit: http://localhost:4000  (single-port build) or http://localhost:3000 (dev frontend)
  
## Remix on v0.dev
To remix this project in v0.dev, paste in v0:

