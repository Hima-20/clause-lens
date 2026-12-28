# ClauseLens

ClauseLens is a local-first workspace for reviewing agreements. The visual direction takes its soft forest greens and warm light from the supplied reference image. The stack is React, Tailwind CSS, Python/FastAPI, and MongoDB.

## What is in this first version

- Responsive dashboard and a three-column review workspace
- Example service agreement so the workspace opens with useful content
- PDF upload, text extraction with page references, and clause/risk signals
- Questions answered by matching passages, with page-linked source excerpts
- MongoDB persistence when configured, plus clearly labeled in-memory demo mode

When configured, ClauseLens uses the OpenAI Responses API to summarize uploaded PDFs and answer questions using retrieved agreement passages. It validates returned citations against those source excerpts. Without an API key, the app keeps the local rule-based findings and passage search available. API use sends extracted text from uploaded agreements to OpenAI; configure this only for documents you are allowed to share with that provider. Scanned PDFs need OCR, which is not included yet. ClauseLens is a review aid, not legal advice.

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
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8001
```

Start the interface in another terminal:

```powershell
cd frontend
npm run dev
```

Open `http://127.0.0.1:5174/`. API documentation is at `http://127.0.0.1:8001/docs`.

## MongoDB

Copy `backend/.env.example` to `backend/.env` (PowerShell: `Copy-Item backend/.env.example backend/.env`). Set `OPENAI_API_KEY` to an API key and optionally change `OPENAI_MODEL` (default `gpt-4.1-mini`) to enable LLM summaries and answers. Keep this key private and out of Git. Requests send extracted agreement text to the OpenAI API. If AI is unavailable or no key is configured, the app falls back to local search. Set `MONGODB_URI` to your MongoDB connection string to persist uploaded documents. The default database name is `clauselens`; set `MONGODB_DATABASE` to change it. Without a reachable MongoDB instance, uploads are kept in memory until the API stops.

## Project plan

See [PLAN.md](PLAN.md) for the product scope, architecture, milestones, and next features.
