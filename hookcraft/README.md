# HookCraft — Landing Page Hook Generator

AI-powered tool that generates compelling headlines, descriptions, and CTAs for business landing pages using Claude AI.

## Features
- Generate hooks from keywords using Claude API
- 6 tone options (Professional, Bold, Friendly, Luxury, Urgent, Minimal)
- Generate full landing pages with one click
- Save & browse history (SQLite)
- Export as HTML or TXT
- Deploy-ready (Railway / Render / Vercel)

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment
```bash
cp .env.example .env
```
Edit `.env` and add your Anthropic API key:
```
ANTHROPIC_API_KEY=sk-ant-your-key-here
```

Get your API key from: https://console.anthropic.com

### 3. Run locally
```bash
npm run dev
```
Visit: http://localhost:3000

## Deploy to Railway (free)

1. Push this folder to GitHub
2. Go to https://railway.app → New Project → Deploy from GitHub
3. Add environment variable: `ANTHROPIC_API_KEY`
4. Done! Railway auto-detects Node.js

## Deploy to Render (free)

1. Push to GitHub
2. Go to https://render.com → New Web Service
3. Connect your repo
4. Build command: `npm install`
5. Start command: `npm start`
6. Add env var: `ANTHROPIC_API_KEY`

## Project Structure
```
hookcraft/
├── server.js          # Express server
├── package.json
├── .env.example
├── routes/
│   └── api.js         # API endpoints (generate, page, history)
├── db/
│   └── database.js    # SQLite setup
└── public/
    └── index.html     # Frontend
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/generate | Generate hook from keywords |
| POST | /api/page | Generate full landing page HTML |
| GET | /api/history | Get saved results |
| DELETE | /api/history/:id | Delete a result |
