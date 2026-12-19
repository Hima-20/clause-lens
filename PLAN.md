# ClauseLens build plan

## Product

Help people review agreements by showing important clauses, obligations, dates and potential concerns alongside the source passage and page number. Answers should acknowledge when the document does not contain enough evidence. The application provides educational information and encourages professional review for legal decisions.

## First release

1. A dashboard with a sample agreement and a document library.
2. PDF upload with page-aware text extraction and clear feedback for scanned PDFs.
3. A review workspace with findings by category, source quotations and page navigation.
4. Questions answered using relevant document passages, with citations.
5. Saved documents and review results that survive a restart.
6. Tests, a reproducible local setup and a short demonstration guide.

## Proposed architecture

- React and Vite for the interface.
- FastAPI for document operations and analysis endpoints.
- SQLite for local document metadata, page text and findings.
- PyMuPDF for PDF text extraction.
- An analysis service with a deterministic sample mode and an optional model integration. Model output will be checked against source quotations.

## Milestones

### 1. Working foundation

Create the frontend and backend, persistent storage, a sample agreement and a repeatable local startup process.

### 2. Document review

Implement PDF upload, extraction, structured findings and linked page navigation. Handle empty or scanned files explicitly.

### 3. Evidence-based questions

Retrieve relevant passages, produce answers with citations and surface insufficient evidence. Add optional model-generated analysis once the local workflow works.

### 4. Polish and verification

Refine responsive layouts and loading states. Test extraction, citation matching, persistence and the main review flow. Document limitations and prepare a demo.

## Scope decisions

Start with a single-user local application. Accounts, collaboration, OCR and hosted deployment can follow after the review workflow is validated. The initial release will preserve the distinction between extracted facts and model interpretations.
