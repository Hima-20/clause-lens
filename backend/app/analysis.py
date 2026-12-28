import re


TERM_RULES = [
    ("termination", "Termination", re.compile(
        r".{0,110}(?:terminat(?:e|ion)|cancel|end this agreement).{0,180}", re.I)),
    ("payment", "Payment", re.compile(
        r".{0,110}(?:payment|invoice|fee|payable|compensation).{0,180}", re.I)),
    ("deadline", "Deadline", re.compile(
        r".{0,110}(?:within \d+ days|no later than|deadline|due date|days' notice).{0,180}", re.I)),
    ("confidentiality", "Confidentiality", re.compile(
        r".{0,110}(?:confidential|non-disclosure|proprietary information).{0,180}", re.I)),
    ("liability", "Liability", re.compile(
        r".{0,110}(?:liability|liable|indemnif|damages).{0,180}", re.I)),
    ("disputes", "Dispute resolution", re.compile(
        r".{0,110}(?:arbitrat|mediat|jurisdiction|governing law|dispute).{0,180}", re.I)),
    ("obligation", "Obligation", re.compile(
        r".{0,110}(?:shall|must|required to|agrees to|is responsible for).{0,180}", re.I)),
]


def normalized_quote(value: str) -> str:
    return re.sub(r"\s+", " ", value).strip()


def analyze_pages(pages: list[dict]) -> list[dict]:
    findings, seen, counts = [], set(), {}
    for page in pages:
        text = normalized_quote(page.get("text", ""))
        if not text:
            continue
        for category, label, pattern in TERM_RULES:
            if counts.get(category, 0) >= 8:
                continue
            for match in pattern.finditer(text):
                quote = normalized_quote(match.group())
                identity = (category, page["page"], quote.casefold())
                if identity in seen:
                    continue
                seen.add(identity)
                findings.append({
                    "id": f"{category}-{page['page']}-{len(findings) + 1}",
                    "category": category,
                    "label": label,
                    "page": page["page"],
                    "evidence": quote,
                    "summary": describe_finding(category),
                    "severity": severity(category, quote),
                })
                counts[category] = counts.get(category, 0) + 1
                if counts[category] >= 8:
                    break
    return findings


def describe_finding(category: str) -> str:
    summaries = {
        "termination": "Review how this agreement can end and whether notice or conditions apply.",
        "payment": "Check the amount, timing, conditions, and any fees in this payment clause.",
        "deadline": "Confirm the relevant date or notice period and add it to your calendar.",
        "confidentiality": "Review what information is covered and how long the requirement lasts.",
        "liability": "Check which party bears responsibility and whether any limits or exclusions apply.",
        "disputes": "Review the process and location specified for handling disagreements.",
        "obligation": "Identify the responsible party and the action or standard required.",
    }
    return summaries.get(category, "Review the cited passage in context.")


def severity(category: str, quote: str) -> str:
    if re.search(r"sole discretion|unlimited|without notice|irrevocably", quote, re.I):
        return "attention"
    if category in {"liability", "termination", "deadline"}:
        return "review"
    return "informational"


STOP_WORDS = set(
    "a an and are as at be been by can could did do does for from had has have how "
    "i if in into is it may me must of on or our should that the their there these "
    "they this to was we were what when where which who will with would you your".split()
)


def retrieve(pages: list[dict], question: str, limit: int = 3) -> list[dict]:
    words = set(re.findall(r"[a-z0-9]+", question.casefold())) - STOP_WORDS
    if not words:
        return []
    scored = []
    for page in pages:
        sentences = re.split(r"(?<=[.!?])\s+|(?<=;)\s+", page.get("text", ""))
        for sentence in sentences:
            clean = normalized_quote(sentence)
            if not clean:
                continue
            tokens = re.findall(r"[a-z0-9]+", clean.casefold())
            overlap = len(words & set(tokens))
            if overlap:
                score = overlap / max(1, len(words)) + overlap / max(8, len(tokens))
                scored.append({"page": page["page"], "text": clean, "score": score})
    scored.sort(key=lambda item: (-item["score"], item["page"]))
    selected, used = [], set()
    for item in scored:
        key = (item["page"], item["text"].casefold())
        if key not in used:
            used.add(key)
            selected.append({k: item[k] for k in ("page", "text")})
        if len(selected) >= limit:
            break
    return selected


def answer_question(pages: list[dict], question: str) -> dict:
    sources = retrieve(pages, question)
    if not sources:
        return {
            "answer": "I couldn’t find a passage that clearly matches that question. Try a clause title or a key term from the agreement.",
            "citations": [],
            "mode": "document search",
        }
    return {
        "answer": (
            f"I found {len(sources)} relevant passage{'s' if len(sources) != 1 else ''}. "
            "Review these exact excerpts in context."
        ),
        "citations": sources,
        "mode": "document search",
    }
