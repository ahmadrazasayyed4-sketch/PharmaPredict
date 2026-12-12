# Deploy PharmaPredict (Render + MongoDB Atlas)

Architecture: frontend (Render static site) -> backend (Render Node web
service) -> forecast service (Render Python web service). Backend and
forecast share one MongoDB Atlas database.

## 1. MongoDB Atlas (free)
1. Create a free M0 cluster at mongodb.com/atlas.
2. Database Access: create a database user with a password.
3. Network Access: allow access from anywhere (0.0.0.0/0) so Render can connect.
4. Copy the connection string and add the database name, e.g.
   mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/pharmapredict?retryWrites=true&w=majority

## 2. Render Blueprint
1. Render dashboard -> New -> Blueprint -> select this repo.
2. Render reads render.yaml at the repo root and creates 3 services.
   Fill the prompted values:
   - pharmapredict-forecast: MONGO_URI = Atlas string
   - pharmapredict-backend: MONGO_URI = same Atlas string;
     JWT_SECRET and JWT_REFRESH_SECRET are generated automatically;
     CLIENT_URL and FORECAST_SERVICE_URL are filled in step 3.
   - pharmapredict-frontend: VITE_API_URL = https://<backend-url>/api
     (Vite bakes this in at build time, so redeploy the frontend after
     changing it.)
3. Apply the blueprint and wait for all 3 services to go live.

## 3. Connect the services
- Backend FORECAST_SERVICE_URL = https://<forecast-url> (no trailing slash)
- Backend CLIENT_URL = https://<frontend-url>
- Frontend VITE_API_URL = https://<backend-url>/api, then redeploy frontend.
- Redeploy backend after changing its env vars.
- Optional: SMTP_* / TWILIO_* env vars on the backend enable password-reset
  email and SMS alerts. The app runs without them.

## 4. Seed demo data (once, from your computer)
In pharmapredict/backend/, create .env with MONGO_URI=<Atlas string>, then:
  npm install
  node scripts/seed.js
  node scripts/smart_forecast_seed.js
Warning: seed.js deletes existing suppliers/medicines/sales/purchases/alerts.
Only run it on a fresh/demo database. Then register a user in the app.

## 5. Check
- https://<backend-url>/api/health -> {"status":"ok"}
- https://<forecast-url>/health -> status ok, db connected
- Open the frontend, register/login, open Forecast and predict a medicine.

Note: Render free web services sleep after inactivity, so the first request
(especially Forecast, which wakes two services) can take about a minute.
