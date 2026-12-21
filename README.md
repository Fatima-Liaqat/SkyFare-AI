# [SkyFare - Flight Price Prediction] (https://sky-fare-ai-6hfp.vercel.app/)

## Overview
SkyFare is a web application for estimating domestic flight ticket prices in India from itinerary details (airline, source and destination cities, departure and arrival time brackets, stops, cabin class, flight duration, and days left before departure).

The repository contains:
- **Backend:** FastAPI, Python, Pydantic
- **Frontend:** Next.js (App Router), React, Recharts
- **Database:** MongoDB

Users can register, sign in, request fare estimates, save itineraries to a watchlist, review prediction history, and inspect charts. Admin accounts can manage users and check system logs.

## How to Run the Project

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- MongoDB (local installation or MongoDB Atlas URI)

### 1. Run the Backend
1. Open a terminal in the `backend` folder.
2. Create and activate a virtual environment:
   - Windows (PowerShell): `.\venv\Scripts\Activate.ps1`
   - Windows (CMD): `venv\Scripts\activate.bat`
   - macOS / Linux: `source venv/bin/activate`
3. Install dependencies: `pip install -r requirements.txt`
4. Copy `.env.example` to `.env` and fill in your MongoDB URI, JWT secret key, and allowed frontend URL.
5. Start the server: `uvicorn app.main:app --reload`
6. Open `http://127.0.0.1:8000/docs` to verify the API.

### 2. Run the Frontend
1. Open a second terminal in the `frontend` folder.
2. Install packages: `npm install`
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_API_URL=http://127.0.0.1:8000`.
4. Start the app: `npm run dev`
5. Open `http://localhost:3000` in your browser.

### 3. Optional: Regenerate Model Artifacts
If you want to retrain from `Clean_Dataset.csv` (placed in the backend data folder), run `python -m app.pipeline.run_pipeline` from `backend`.
