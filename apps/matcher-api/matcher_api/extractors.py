"""Application boundary for vacancy requirement extraction."""

from dataclasses import dataclass
from typing import Protocol

from .contracts import ExtractionMode, UnclassifiedTool


@dataclass(frozen=True)
class ExtractionResult:
    """Normalized result returned by every extraction implementation."""

    requirements: tuple[str, ...]
    unclassified_tools: tuple[UnclassifiedTool, ...]
    mode: ExtractionMode


class RequirementExtractor(Protocol):
    """Extract explicit developer requirements from untrusted vacancy text."""

    def extract(self, vacancy: str) -> ExtractionResult: ...
