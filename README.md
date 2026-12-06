# Mahak Jain — Portfolio

## Setup
1. `npm run install:all`
2. Copy `server/.env.example` to `server/.env` and fill it in (MongoDB URI, Cloudinary keys, admin email and password, a long JWT secret).
3. `npm run dev` — site at http://localhost:5173, admin at http://localhost:5173/admin

## Customise
- Name, copy, email: `client/src/Public.jsx`
- Categories: `client/src/lib.js` and the `CATEGORIES` list in `server/index.js`
- Colours and fonts: `client/tailwind.config.js`
