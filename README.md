# Intelligent Web Dashboard

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react&logoColor=black)
![Flask](https://img.shields.io/badge/Flask-Python-000000?style=flat-square&logo=flask&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Database-47A248?style=flat-square&logo=mongodb&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker&logoColor=white)

React + Flask + MongoDB full-stack app: sentiment analysis (with voice input), image classification, a live stats dashboard (Chart.js), and prediction history.

> Need a zero-backend Vercel preview? See [Fullstack-ai](https://github.com/jumakitula/Fullstack-ai).

```
Browser -> React (Vite) -> Flask REST API -> MongoDB
```

## Run locally

**Backend** (terminal 1)
```bash
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # Windows: copy .env.example .env
flask --app app run --debug --port 5000
```
If MongoDB isn't running, the API falls back to in-memory storage. Check `http://127.0.0.1:5000/api/health`.

**Frontend** (terminal 2) — needs Node 20.19+ or 22.12+
```bash
cd frontend
npm install
cp .env.example .env
npm run dev                     # http://localhost:5173
```

## API

| Method | Endpoint | Purpose |
|---|---|---|
| GET | /api/health | Server + database status |
| POST | /api/sentiment | `{"text": "..."}` -> `{label, score, text}` |
| POST | /api/classify | multipart field `image` -> `{label, confidence}` |
| GET | /api/predictions | Saved predictions |
| GET | /api/stats | Dashboard metrics |

The image classifier is a simple brightness/colour demo so it runs without TensorFlow. Replace the marked block in `backend/app.py` with a real model.

## Docker
```bash
docker compose up --build      # app at http://localhost:8080
```

## Deploy

1. **GitHub**
   ```bash
   git init && git branch -M main
   git add . && git commit -m "Initial project setup"
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```
2. **MongoDB Atlas** — create a cluster, a database user, and allow network access. Copy the connection string.
3. **Backend on Render** — New Web Service from your repo. Root Directory `backend`, build `pip install -r requirements.txt`, start `gunicorn app:app`. Set `MONGO_URI`, `DB_NAME`, `FRONTEND_ORIGIN`.
4. **Frontend on Vercel** — Import the repo, set Root Directory to `frontend`, add `VITE_API_URL=https://<your-render-app>.onrender.com/api`, deploy.
5. Set `FRONTEND_ORIGIN` on Render to your Vercel URL and redeploy.

Vercel hosts the React frontend only; Flask runs on Render because it needs a long-running server.
