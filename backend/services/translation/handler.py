"""
Samvid AI - Translation Service using Groq (free)
"""
import json, logging, os, sys
sys.path.insert(0, "/opt/python")
from openai import OpenAI
from errors import DocumentNotFoundError, SamvidError
from utils import error, get_openai_api_key, get_path_param, get_record, now_iso, ok, parse_body, put_record, ttl_24h

logger = logging.getLogger(__name__)
logger.setLevel(os.environ.get("LOG_LEVEL", "INFO"))

LANGUAGE_NAMES = {
    "en": "English", "hi": "Hindi", "ta": "Tamil",
    "te": "Telugu", "mr": "Marathi",
    "bn": "Bengali", "gu": "Gujarati", "kn": "Kannada",
    "ml": "Malayalam", "pa": "Punjabi", "or": "Odia",
}


def translate_analysis_with_groq(analysis, lang_name, api_key):
    payload = {
        "plain_language_summary": analysis.get("plainLanguageSummary", ""),
        "risk_summary": analysis.get("riskSummary", ""),
        "document_type_detected": analysis.get("documentTypeDetected", ""),
        "key_points": [
            {"heading": item.get("heading", ""), "detail": item.get("detail", "")}
            for item in analysis.get("keyPoints", [])
        ],
        "actions_to_take": [
            {
                "action": item.get("action", ""),
                "note": item.get("note") or "",
            }
            for item in analysis.get("actionsToTake", [])
        ],
    }
    client = OpenAI(api_key=api_key, base_url="https://api.groq.com/openai/v1")
    response = client.chat.completions.create(
        model="openai/gpt-oss-20b",
        messages=[
            {
                "role": "system",
                "content": (
                    f"Translate every text value into natural {lang_name}. "
                    "Preserve names and legal terms where appropriate. "
                    "Return ONLY valid JSON with the same keys and array lengths."
                ),
            },
            {"role": "user", "content": json.dumps(payload, ensure_ascii=False)},
        ],
        temperature=0.1,
        max_tokens=4000,
        response_format={"type": "json_object"},
    )
    raw = response.choices[0].message.content.strip()
    if raw.startswith("```"):
        raw = raw.split("```")[1]
        if raw.startswith("json"):
            raw = raw[4:]
    return json.loads(raw.strip())


def lambda_handler(event, context):
    document_id = None
    try:
        document_id = get_path_param(event, "documentId")
        body = parse_body(event)
        lang_code = (body.get("target_language") or body.get("targetLanguage", "hi")).lower().strip()

        if lang_code not in LANGUAGE_NAMES:
            return error(f"Unsupported language: {lang_code}", 400, "UNSUPPORTED_LANGUAGE")

        analysis = get_record(document_id, "ANALYSIS")
        if not analysis:
            raise DocumentNotFoundError(document_id)

        lang_name = LANGUAGE_NAMES[lang_code]
        api_key = get_openai_api_key()
        logger.info(f"Translating documentId={document_id} to {lang_name} via Groq")
        existing = get_record(document_id, f"TRANSLATION#{lang_code}")
        if existing:
            translated = existing.get("translatedContent", {})
            return ok({
                "document_id": document_id,
                "target_language": lang_code,
                "target_language_name": lang_name,
                "translated_content": translated,
                "cached": True,
            })

        translated_result = translate_analysis_with_groq(analysis, lang_name, api_key)
        translated = {
            "plain_language_summary": translated_result.get("plain_language_summary", ""),
            "risk_summary": translated_result.get("risk_summary", ""),
            "document_type_detected": translated_result.get("document_type_detected", ""),
            "key_points": [
                {
                    "heading": item.get("heading", ""),
                    "detail": item.get("detail", ""),
                    "important": original.get("important", False),
                }
                for item, original in zip(
                    translated_result.get("key_points", []),
                    analysis.get("keyPoints", []),
                )
            ],
            "actions_to_take": [
                {
                    "action": item.get("action", ""),
                    "priority": original.get("priority", ""),
                    "deadline": original.get("deadline"),
                    "note": item.get("note") or None,
                }
                for item, original in zip(
                    translated_result.get("actions_to_take", []),
                    analysis.get("actionsToTake", []),
                )
            ],
        }

        translation_record = {
            "documentId": document_id,
            "recordType": f"TRANSLATION#{lang_code}",
            "targetLanguage": lang_code,
            "targetLanguageName": lang_name,
            "translatedContent": translated,
            "translatedAt": now_iso(),
            "translationEngine": "GROQ_LLAMA",
            "ttl": ttl_24h(),
        }
        put_record(translation_record)

        logger.info(f"Translation complete for documentId={document_id} -> {lang_name}")
        return ok({
            "document_id": document_id,
            "target_language": lang_code,
            "target_language_name": lang_name,
            "translated_content": translated,
        })

    except SamvidError as e:
        logger.warning(f"Translation error: {e.message}")
        return error(e.message, e.status_code, e.error_code)
    except Exception as e:
        logger.exception(f"Unexpected error in translation handler for documentId={document_id}")
        return error("Translation failed unexpectedly.", 500, "INTERNAL_ERROR")
