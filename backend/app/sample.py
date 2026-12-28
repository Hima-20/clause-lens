from datetime import datetime, timezone

SAMPLE_DOCUMENT = {
    "id": "sample-service-agreement",
    "name": "Northstar · Service Agreement.pdf",
    "original_name": "Northstar-Service-Agreement.pdf",
    "file_size": 248_320,
    "page_count": 3,
    "created_at": datetime(2026, 5, 12, 10, 30, tzinfo=timezone.utc),
    "updated_at": datetime(2026, 5, 12, 10, 30, tzinfo=timezone.utc),
    "status": "reviewed",
    "sample": True,
    "pages": [
        {
            "page": 1,
            "text": (
                "NORTHSTAR · PROFESSIONAL SERVICES AGREEMENT\n\n"
                "This Professional Services Agreement begins on May 1, 2026, between Northstar Studio, "
                "the Client, and Fern & Field, the Provider.\n\n"
                "1. Services. The Provider shall deliver the design research and product strategy "
                "services described in the attached statement of work.\n\n"
                "2. Fees. The Client shall pay the Provider a monthly fee of INR 80,000. "
                "Each invoice is due within 14 days of receipt. Fees exclude applicable taxes.\n\n"
                "3. Confidentiality. Each party shall protect the other party's confidential information "
                "using reasonable care. Confidentiality obligations continue for three years after termination."
            ),
        },
        {
            "page": 2,
            "text": (
                "4. Intellectual Property. Upon full payment, the Client owns the final deliverables "
                "created specifically for this project. The Provider retains ownership of its pre-existing "
                "materials, methods, and know-how.\n\n"
                "5. Termination. Either party may terminate this agreement with 30 days' written notice. "
                "The Client shall pay for all completed work through the effective termination date.\n\n"
                "6. Liability. Neither party will be liable for indirect or consequential damages. "
                "The total aggregate liability of either party shall not exceed the fees paid during the "
                "six months preceding the event giving rise to the claim."
            ),
        },
        {
            "page": 3,
            "text": (
                "7. Dispute Resolution. The parties shall first attempt to resolve disputes through "
                "good-faith discussion. Any unresolved dispute shall be submitted to arbitration in "
                "Bengaluru, India.\n\n"
                "8. Governing Law. This agreement is governed by the laws of India.\n\n"
                "9. Entire Agreement. This document and its statement of work contain the entire agreement "
                "between the parties. Changes must be in writing and signed by both parties.\n\n"
                "END OF SAMPLE AGREEMENT · CREATED FOR PRODUCT DEMONSTRATION"
            ),
        },
    ],
}
