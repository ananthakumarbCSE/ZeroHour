# ZeroHour Deployment Guide

## Overview
This repository contains a monorepo-style app with two main parts:
- `backend/` — Node/Express server with SQLite storage and Gemini AI integration
- `frontend/` — Vite + React UI

The backend uses a shared Gemini API key from its environment. The frontend no longer prompts users for a Gemini API key.

## Google AI Studio Deployment

### 1. Confirm required project files
Make sure the following files are present in the repository root:
- `Dockerfile`
- `metadata.json`
- `backend/`
- `frontend/`

`metadata.json` should contain the server-side capability for Gemini, which is already configured.

### 2. Configure secrets in AI Studio
In the AI Studio app settings, add these environment variables:
- `GEMINI_API_KEY` — your Gemini API key
- `JWT_SECRET` — a strong secret string
- `PORT=3000` (optional, default is 3000)

### 3. Deploy using the root Dockerfile
Google AI Studio can build the app from the root `Dockerfile`.
The Docker image should run the backend server and expose port 3000.

### 4. AI Studio runtime behavior
- The backend server will listen on `http://localhost:3000` inside the container.
- The frontend app is bundled into the backend runtime by the production build.
- All `/api` routes are handled by the backend.

### 5. Verify after deployment
Open the AI Studio app URL and confirm the site loads.
If you need a direct status check, call:
- `https://<your-app-url>/api/health`

## Local Development

### Prerequisites
- Node.js 20+
- npm

### Backend setup
1. Open a terminal and go to the backend folder:
   ```powershell
   cd D:\hackathons\Vibe2ship\ZeroHour\backend
   ```
2. Install backend dependencies:
   ```powershell
   npm install
   ```
3. Create or update `.env` in `backend/` with:
   ```dotenv
   GEMINI_API_KEY=YOUR_GEMINI_API_KEY_HERE
   JWT_SECRET=zerohour-development-secret-only-12345
   ```

### Frontend setup
1. Open another terminal and go to the frontend folder:
   ```powershell
   cd D:\hackathons\Vibe2ship\ZeroHour\frontend
   ```
2. Install frontend dependencies:
   ```powershell
   npm install
   ```

### Run locally

#### Start backend
From `ZeroHour/backend`:
```powershell
npm run dev
```

This starts the backend on:
- `http://localhost:3000`

#### Start frontend
From `ZeroHour/frontend`:
```powershell
npm run dev
```

This starts the frontend on:
- `http://localhost:5174`

If port `5174` is already in use, Vite will choose the next available port.

## How the app works in AI Studio
- The backend uses the shared Gemini key from `GEMINI_API_KEY`.
- User settings only store `ai_tone`; they no longer store a per-user Gemini key.
- Authentication and register/login are fully backend-dependent.
- `metadata.json` enables the app to declare server-side Gemini capability.

## Troubleshooting

### If the AI Studio build fails
- Confirm the app is using the root `Dockerfile`
- Verify `metadata.json` exists and is valid JSON
- Confirm the environment variables are set in the app settings

### If the app starts but the UI cannot authenticate
- Verify the backend is healthy: `/api/health`
- Ensure `GEMINI_API_KEY` is defined in the AI Studio environment
- Ensure `JWT_SECRET` is set and stable across restarts

### If the frontend fails on startup
- Make sure the frontend port in Vite is available
- Check the build logs for missing dependencies or build errors

## Notes
- This repository uses a shared backend Gemini key.
- Do not rely on users entering their own Gemini keys.
- If you want persistence beyond the container, replace SQLite with an external database.

## Useful AI Studio commands

Use the AI Studio deployment flow to connect your repo and specify the root folder.
If you need to test locally before deployment, use:
```powershell
cd D:\hackathons\Vibe2ship\ZeroHour\backend
npm run dev
```
```powershell
cd D:\hackathons\Vibe2ship\ZeroHour\frontend
npm run dev
```
