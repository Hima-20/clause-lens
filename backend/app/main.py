import logging
import os
from copy import deepcopy
from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

import pymupdf
from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from pymongo import ASCENDING, MongoClient
from pymongo.errors import PyMongoError

from . import analysis
from . import ai
from .sample import SAMPLE_DOCUMENT

load_dotenv(Path(__file__).resolve().parents[1] / ".env")
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("clauselens")

app = FastAPI(title="ClauseLens", description="Evidence-led legal document workspace", version="0.1.0")
mongo_client = None
mongo_collection = None
demo_documents = {}
MAX_FILE_SIZE = 15 * 1024 * 1024


def utc_now():
    return datetime.now(timezone.utc)


def as_public(document: dict) -> dict:
    result = dict(document)
    for key in ("_id", "pages"):
        result.pop(key, None)
    for key in ("created_at", "updated_at", "reviewed_at"):
        value = result.get(key)
        if isinstance(value, datetime):
            result[key] = value.isoformat()
    result["page_count"] = result.get("page_count", len(document.get("pages", [])))
    result["finding_count"] = len(result.get("findings", []))
    return result


def all_documents():
    if mongo_collection is not None:
        return [as_public(item) for item in mongo_collection.find({}, {"pages": 0}).sort("updated_at", -1)]
    return [as_public(item) for item in sorted(
        demo_documents.values(), key=lambda item: item["updated_at"], reverse=True
    )]


def get_document(document_id: str):
    if mongo_collection is not None:
        found = mongo_collection.find_one({"id": document_id})
        return as_public(found) if found else None
    found = demo_documents.get(document_id)
    return as_public(found) if found else None


def get_document_with_pages(document_id: str):
    if mongo_collection is not None:
        found = mongo_collection.find_one({"id": document_id})
        return found
    return demo_documents.get(document_id)


def save_document(document: dict):
    document["findings"] = analysis.analyze_pages(document["pages"])
    if document.get("sample"):
        document["summary"] = ai.fallback_summary(document["findings"])
    else:
        document["summary"] = ai.summarize_pages(document["pages"], document["findings"])
    document["status"] = "reviewed"
    document["reviewed_at"] = utc_now()
    document["updated_at"] = utc_now()
    if mongo_collection is not None:
        mongo_collection.replace_one({"id": document["id"]}, document, upsert=True)
    else:
        demo_documents[document["id"]] = document
    return document


@app.on_event("startup")
def connect_database():
    global mongo_client, mongo_collection
    uri = os.getenv("MONGODB_URI", "").strip()
    if not uri:
        logger.info("MongoDB is not configured. Running in demo mode.")
        return
    try:
        mongo_client = MongoClient(uri, serverSelectionTimeoutMS=3000)
        mongo_client.admin.command("ping")
        database = mongo_client[os.getenv("MONGODB_DATABASE", "clauselens")]
        mongo_collection = database["documents"]
        mongo_collection.create_index([("id", ASCENDING)], unique=True)
        logger.info("MongoDB connected")
    except PyMongoError:
        logger.exception("MongoDB is unavailable. Running in demo mode.")
        mongo_client = None
        mongo_collection = None


@app.on_event("shutdown")
def close_database():
    if mongo_client is not None:
        mongo_client.close()


@app.get("/api/health")
def health():
    return {
        "status": "ready",
        "storage": "mongodb" if mongo_collection is not None else "demo",
        "ai": "openai" if ai.configured() else "document search",
    }


@app.get("/api/documents")
def list_documents():
    if mongo_collection is not None:
        if mongo_collection.count_documents({}) == 0:
            save_document(deepcopy(SAMPLE_DOCUMENT))
    elif SAMPLE_DOCUMENT["id"] not in demo_documents:
        save_document(deepcopy(SAMPLE_DOCUMENT))
    return {"documents": all_documents()}


@app.get("/api/documents/{document_id}")
def document_detail(document_id: str):
    document = get_document_with_pages(document_id)
    if document is None:
        raise HTTPException(404, "Document not found")
    result = as_public(document)
    result["pages"] = document.get("pages", [])
    result["findings"] = document.get("findings", [])
    return {"document": result}


@app.post("/api/documents/upload")
def upload_document(file: UploadFile = File(...)):
    if not file.filename or Path(file.filename).suffix.lower() != ".pdf":
        raise HTTPException(415, "Choose a PDF file.")
    content = file.file.read(MAX_FILE_SIZE + 1)
    if len(content) > MAX_FILE_SIZE:
        raise HTTPException(413, "This demo accepts PDFs up to 15 MB.")
    try:
        with pymupdf.open(stream=content, filetype="pdf") as pdf:
            pages = [
                {
                    "page": index,
                    "text": "\n\n".join(
                        " ".join(str(block[4]).split())
                        for block in page.get_text("blocks")
                        if len(block) > 6 and block[6] == 0 and str(block[4]).strip()
                    ),
                }
                for index, page in enumerate(pdf, start=1)
            ]
    except Exception as exc:
        raise HTTPException(400, "This PDF could not be opened. Please choose another file.") from exc
    if not any(page["text"] for page in pages):
        raise HTTPException(422, "No selectable text was found. Scanned PDFs need OCR first.")
    now = utc_now()
    document = {
        "id": uuid4().hex,
        "name": Path(file.filename).name,
        "original_name": Path(file.filename).name,
        "file_size": len(content),
        "page_count": len(pages),
        "created_at": now,
        "updated_at": now,
        "status": "reviewed",
        "sample": False,
        "pages": pages,
    }
    save_document(document)
    return {"document": as_public(document)}


@app.delete("/api/documents/{document_id}")
def remove_document(document_id: str):
    if document_id == SAMPLE_DOCUMENT["id"]:
        raise HTTPException(400, "The example agreement stays in the demo library.")
    if mongo_collection is not None:
        result = mongo_collection.delete_one({"id": document_id})
        removed = bool(result.deleted_count)
    else:
        removed = demo_documents.pop(document_id, None) is not None
    if not removed:
        raise HTTPException(404, "Document not found")
    return {"deleted": True, "id": document_id}


@app.post("/api/documents/{document_id}/questions")
def ask_document(document_id: str, payload: dict):
    question = str(payload.get("question", "")).strip()
    if not question:
        raise HTTPException(422, "Write a question about the document.")
    if len(question) > 1200:
        raise HTTPException(422, "Keep questions under 1,200 characters.")
    document = get_document_with_pages(document_id)
    if document is None:
        raise HTTPException(404, "Document not found")
    sources = analysis.retrieve(document.get("pages", []), question, limit=6)
    try:
        result = ai.answer_question(document.get("pages", []), question, sources)
    except Exception:
        logger.exception("AI question response failed")
        result = analysis.answer_question(document.get("pages", []), question)
        result["mode"] = "document search fallback"
    return result


@app.get("/", include_in_schema=False)
def homepage():
    index = Path(__file__).resolve().parents[2] / "frontend" / "dist" / "index.html"
    if index.exists():
        return FileResponse(index)
    return {"message": "ClauseLens API is running. Start the Vite frontend during development."}


static_dir = Path(__file__).resolve().parents[2] / "frontend" / "dist" / "assets"
if static_dir.exists():
    app.mount("/assets", StaticFiles(directory=static_dir), name="assets")
