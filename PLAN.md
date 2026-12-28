# ClauseLens project plan

## Product goal

Help people understand agreements by placing plain-language explanations close to the words and page where they appear. The visual direction uses the soft forest greens and warm light of the supplied reference image.

## First release

1. Responsive overview with a sample agreement, recent files, and clear review states.
2. PDF upload and page-by-page text extraction.
3. Group findings into obligations, dates, payments, clauses, and areas to review.
4. Present each finding beside its supporting quotation and page.
5. Answer document questions using relevant passages and show the sources.
6. Store documents and findings in MongoDB when configured.
7. Explain demo mode clearly when MongoDB is unavailable.

## Architecture

- React 19 and Vite for the interface.
- Tailwind CSS 4 for layout and utility styles, with custom CSS for the glass surfaces and background treatment.
- Python and FastAPI for the local API and PDF analysis.
- PyMuPDF for text extraction with page numbers.
- PyMongo for database storage.
- Deterministic findings and passage search for the first release. Add model assistance after the evidence workflow is solid.

## Milestones

### Foundation

Create the theme, dashboard, API, MongoDB adapter, and synthetic sample agreement.

### Review workflow

Add upload, text extraction, saved documents, and page-linked navigation.

### Evidence and questions

Add structured findings, verified quotations, passage retrieval, and document questions.

### Finish

Polish responsive layouts and states. Document startup, MongoDB configuration, and product limitations.

## Later opportunities

OCR, a side-by-side PDF viewer, optional model-powered interpretation, report export, and shared workspaces.
