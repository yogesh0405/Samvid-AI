"""Samvid AI - Chat Service"""
import json, logging, os, sys, uuid
sys.path.insert(0, "/opt/python")
from openai import OpenAI
from errors import DocumentNotFoundError, SamvidError
from utils import error, get_openai_api_key, get_path_param, get_record, now_iso, ok, parse_body, put_record, ttl_24h

logger = logging.getLogger(__name__)
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

SYSTEM_PROMPT = """You are Samvid AI, a document-grounded legal assistant for Indian citizens.
Use ONLY the supplied OCR text and verified analysis. Do not invent laws, facts, dates, parties, or clauses.
If the document is not verified as legal, do not answer and say: "The uploaded document does not contain a legal statement or legal document."
If the answer is not explicitly supported, say: "This is not clearly mentioned in your document."
Give short, practical answers and add a legal-advice caution when relevant.
Return ONLY valid JSON:
{"answer":"...","confidence":"high|medium|low","sources":[{"label":"...","excerpt":"..."}],"suggestedQuestions":["...","...","..."]}"""

def lambda_handler(event, context):
    document_id = None
    try:
        document_id = get_path_param(event, "documentId")
        body = parse_body(event)
        question = body.get("question", "").strip()
        session_id = body.get("sessionId") or str(uuid.uuid4())
        history = body.get("history", [])
        if not question:
            return error("Question is required.", 400, "MISSING_PARAMETER")
        if len(question) > 1000:
            return error("Question is too long. Please keep it under 1000 characters.", 400, "QUESTION_TOO_LONG")
        ocr_record = get_record(document_id, "OCR")
        analysis_record = get_record(document_id, "ANALYSIS")
        if not ocr_record and not analysis_record:
            raise DocumentNotFoundError(document_id)
        if analysis_record and analysis_record.get("isLegalDocument") is False:
            return ok({
                "sessionId": session_id,
                "answer": "The uploaded document does not contain a legal statement or legal document.",
                "confidence": "high",
                "sources": [],
                "suggestedQuestions": [],
                "timestamp": now_iso(),
            })
        ocr_text = ocr_record.get("extractedText", "") if ocr_record else ""
        summary = analysis_record.get("plainLanguageSummary", "") if analysis_record else ""
        risks = analysis_record.get("risks", []) if analysis_record else []
        deadlines = analysis_record.get("deadlines", []) if analysis_record else []
        obligations = analysis_record.get("obligations", []) if analysis_record else []
        context_text = (
            f"DOCUMENT TEXT:\n{ocr_text[:6000]}"
            f"\n\nSUMMARY:\n{summary[:1500]}"
            f"\n\nRISKS:\n{json.dumps(risks[:5], ensure_ascii=False)[:2000]}"
            f"\n\nDEADLINES:\n{json.dumps(deadlines[:5], ensure_ascii=False)[:2000]}"
            f"\n\nOBLIGATIONS:\n{json.dumps(obligations[:5], ensure_ascii=False)[:2000]}"
        )
        messages = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": f"DOCUMENT CONTEXT:\n{context_text}\n\nAnswer questions only from this context."},
            {"role": "assistant", "content": "Understood. I will answer only from the document. Please ask your question."},
        ]
        for h in history[-4:]:
            if h.get("role") in ("user", "assistant"):
                content = str(h.get("content", ""))[:600]
                if content:
                    messages.append({"role": h["role"], "content": content})
        messages.append({"role": "user", "content": question})
        api_key = get_openai_api_key()
        client = OpenAI(api_key=api_key, base_url="https://api.groq.com/openai/v1")
        response = client.chat.completions.create(
            model="openai/gpt-oss-20b",
            messages=messages,
            temperature=0.1,
            max_tokens=1200,
            response_format={"type": "json_object"},
        )
        raw = response.choices[0].message.content.strip()
        if raw.startswith("```"):
            raw = raw.split("```")[1]
            if raw.startswith("json"): raw = raw[4:]
        raw = raw.strip()
        try:
            parsed = json.loads(raw)
        except Exception:
            parsed = {"answer": raw, "confidence": "medium", "sources": [], "suggestedQuestions": []}
        put_record({"documentId": document_id, "recordType": f"CHAT#{session_id}", "sessionId": session_id, "question": question, "answer": parsed.get("answer", ""), "askedAt": now_iso(), "ttl": ttl_24h()})
        logger.info(f"Chat answered for documentId={document_id}")
        return ok({"sessionId": session_id, "answer": parsed.get("answer", ""), "confidence": parsed.get("confidence", "medium"), "sources": parsed.get("sources", []), "suggestedQuestions": parsed.get("suggestedQuestions", []), "timestamp": now_iso()})
    except SamvidError as e:
        return error(e.message, e.status_code, e.error_code)
    except Exception as e:
        logger.exception(f"Chat error for documentId={document_id}")
        return error(str(e), 500, "INTERNAL_ERROR")
