"""Private vacancy matcher package."""

from .matcher import match_vacancy
from .taxonomy import detect_evidence_skills, detect_skills

__all__ = ["detect_evidence_skills", "detect_skills", "match_vacancy"]
