"""Canonical matcher taxonomy and reusable skill detection."""

import json
import re
from dataclasses import dataclass
from pathlib import Path


@dataclass(frozen=True)
class SkillDefinition:
    name: str
    category: str
    vacancy_patterns: tuple[str, ...]
    evidence_patterns: tuple[str, ...]
    transferable_from: tuple[str, ...] = ()
    family: str | None = None


with Path(__file__).with_name("taxonomy.json").open(encoding="utf-8") as source:
    TAXONOMY = json.load(source)

SKILL_DEFINITIONS = tuple(
    SkillDefinition(
        definition["name"],
        definition["category"],
        tuple(definition["vacancyPatterns"]),
        tuple(definition["evidencePatterns"]),
        tuple(definition.get("transferableFrom", ())),
        definition.get("family"),
    )
    for definition in TAXONOMY["skills"]
)

SKILLS = {
    definition.name: definition.vacancy_patterns for definition in SKILL_DEFINITIONS
}
EVIDENCE_SKILLS = {
    definition.name: definition.evidence_patterns for definition in SKILL_DEFINITIONS
}
SKILL_CATEGORIES = {
    definition.name: definition.category for definition in SKILL_DEFINITIONS
}
TRANSFERABLE_EVIDENCE = {
    definition.name: definition.transferable_from
    for definition in SKILL_DEFINITIONS
    if definition.transferable_from
}
SKILL_FAMILIES = {
    definition.name: definition.family
    for definition in SKILL_DEFINITIONS
    if definition.family
}

AI_TOOL_PATTERNS = tuple(TAXONOMY["aiEvidence"]["toolPatterns"])
AI_APPLIED_PATTERNS = tuple(TAXONOMY["aiEvidence"]["appliedPatterns"])
AI_ENGINEERING_CONTEXT = re.compile(TAXONOMY["aiEvidence"]["contextPattern"], re.I)


def prefer_specific_skills(skills: list[str]) -> list[str]:
    """Resolve provider labels that contain both a tool and its broad family."""
    families = {SKILL_FAMILIES[skill] for skill in skills if skill in SKILL_FAMILIES}
    return [skill for skill in skills if skill not in families]


def _detect_specific_skills(
    text: str, patterns_by_skill: dict[str, tuple[str, ...]]
) -> list[str]:
    matches = {
        name: [
            match.span()
            for pattern in patterns
            for match in re.finditer(pattern, text, re.I)
        ]
        for name, patterns in patterns_by_skill.items()
    }
    detected = [name for name in patterns_by_skill if matches[name]]
    for specific, family in SKILL_FAMILIES.items():
        if specific not in detected or family not in detected:
            continue
        specific_spans = matches[specific]
        independent_family_match = any(
            all(
                family_end < specific_start - 1 or family_start > specific_end + 1
                for specific_start, specific_end in specific_spans
            )
            for family_start, family_end in matches[family]
        )
        if not independent_family_match:
            detected.remove(family)
    return detected


def detect_skills(text: str) -> list[str]:
    """Return the most specific taxonomy labels explicitly present in text."""
    return _detect_specific_skills(text, SKILLS)


def detect_evidence_skills(text: str) -> list[str]:
    """Require an applied context before treating generic AI text as evidence."""
    skills = _detect_specific_skills(
        text,
        {name: patterns for name, patterns in EVIDENCE_SKILLS.items() if name != "AI"},
    )
    has_ai_tool = any(re.search(pattern, text, re.I) for pattern in AI_TOOL_PATTERNS)
    has_applied_ai = any(
        re.search(pattern, text, re.I) for pattern in AI_APPLIED_PATTERNS
    )
    if has_applied_ai or (has_ai_tool and AI_ENGINEERING_CONTEXT.search(text)):
        skills.append("AI")
    return prefer_specific_skills(skills)
