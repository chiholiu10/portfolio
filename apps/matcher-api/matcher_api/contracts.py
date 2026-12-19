"""Typed, JSON-compatible contracts shared by matcher modules."""

from typing import Literal, NotRequired, TypedDict

ExtractionMode = Literal["ai", "keywords"]
RequirementPriority = Literal["context", "nice-to-have", "must-have"]


class EvidenceClaim(TypedDict):
    id: str
    skill: str
    statement: str
    context: str
    ownership: Literal["individual", "shared", "team"]
    source: Literal["contribution", "technology", "impact", "result"]


class Project(TypedDict):
    id: str
    title: str
    summary: str
    claims: list[EvidenceClaim]


class UnclassifiedTool(TypedDict):
    name: str
    sourceText: str


class RequirementDetail(TypedDict):
    name: str
    category: str
    priority: RequirementPriority
    detail: NotRequired[str]
    sourceText: NotRequired[str]


class TransferableMatch(TypedDict):
    requirement: str
    evidenceSkill: str


class ProjectMatch(TypedDict):
    id: str
    title: str
    evidence: str
    skills: list[str]
    transferableSkills: list[TransferableMatch]


class MatchResult(TypedDict):
    mode: ExtractionMode
    requirements: list[str]
    requirementDetails: list[RequirementDetail]
    missing: list[str]
    matches: list[ProjectMatch]
