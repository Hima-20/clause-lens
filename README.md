# ClauseLens

ClauseLens is a local-first workspace for reviewing agreements. The visual direction takes its soft forest greens and warm light from the supplied reference image. The stack is React, Tailwind CSS, Python/FastAPI, and MongoDB.

## What is in this first version

- Responsive dashboard and a three-column review workspace
- Example service agreement so the workspace opens with useful content
- PDF upload, text extraction with page references, and clause/risk signals
- Questions answered by matching passages, with page-linked source excerpts
- MongoDB persistence when configured, plus clearly labeled in-memory demo mode

The initial analysis is deterministic and rule based. It is not connected to a generative AI model and is not legal advice. Scanned PDFs need OCR, which is not included yet. The review UI keeps extracted passages beside findings so they can be checked against the agreement.

## Run locally on Windows

Requirements: Python 3.11 or newer and Node.js 20.19 or newer.

From the project root, prepare the Python environment:

```powershell
cd backend
py -3 -m venv ..\.venv
..\.venv\Scripts\python.exe -m pip install -r requirements.txt
cd ..
```

Install frontend packages once:

```powershell
cd frontend
npm install
cd ..
```

Start the API in one terminal:

```powershell
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Start the interface in another terminal:

```powershell
cd frontend
npm run dev
```

Open the local address Vite prints, usually `http://127.0.0.1:5173/`. API documentation is at `http://127.0.0.1:8000/docs`.

## MongoDB

Copy `backend/.env.example` to `backend/.env` and set `MONGODB_URI` to your MongoDB connection string. The default database name is `clauselens`; set `MONGODB_DATABASE` to change it. Keep `.env` out of Git. Without a reachable MongoDB instance, ClauseLens starts in demo mode and stores uploads in memory until the API stops.

## Project plan

See [PLAN.md](PLAN.md) for the product scope, architecture, milestones, and next features.
