import unicodedata
import re


def clean_and_normalize_text(text: str) -> str:
    """
    Tien xu ly va chuan hoa van ban tieng Viet ve dang Unicode NFC.
    Giai quyet triet de loi lech ma chu giua cac bo go.
    """
    if not text:
        return ""

    normalized_text = unicodedata.normalize("NFC", text)

    normalized_text = re.sub(r"\s+", " ", normalized_text)

    return normalized_text.strip()
