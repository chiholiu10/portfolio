import json
import unittest
import urllib.error
import urllib.request
from unittest.mock import Mock, patch

from matcher_api.requirement_extractor import (
    DeterministicRequirementExtractor,
    GeminiRequirementExtractor,
    _fallback_unclassified,
    _parse_requirements,
    _retry_delay,
    _send_with_retry,
    build_requirement_extractor,
)
from matcher_api.settings import MatcherSettings


def provider_payload(requirements):
    return {
        "candidates": [
            {
                "content": {
                    "parts": [{"text": json.dumps({"requirements": requirements})}]
                }
            }
        ]
    }


class RequirementExtractorTests(unittest.TestCase):
    def test_factory_uses_deterministic_extractor_without_provider_key(self):
        extractor = build_requirement_extractor(MatcherSettings(gemini_api_key=None))

        self.assertIsInstance(extractor, DeterministicRequirementExtractor)

    def test_factory_keeps_gemini_behind_the_extractor_protocol(self):
        extractor = build_requirement_extractor(
            MatcherSettings(gemini_api_key="test-key")
        )

        self.assertIsInstance(extractor, GeminiRequirementExtractor)

    def test_keeps_only_unmapped_developer_tools(self):
        labels, unclassified = _parse_requirements(
            provider_payload(
                [
                    {
                        "text": "React experience",
                        "label": "React",
                        "unmappedTool": None,
                    },
                    {
                        "text": "Experience with Terraform",
                        "label": None,
                        "unmappedTool": "Terraform",
                    },
                    {
                        "text": "Strong stakeholder communication",
                        "label": None,
                        "unmappedTool": "Stakeholder communication",
                    },
                    {
                        "text": "Experience with databases",
                        "label": None,
                        "unmappedTool": "databases",
                    },
                ]
            )
        )

        self.assertEqual(labels, ["React"])
        self.assertEqual(
            unclassified,
            [
                {
                    "name": "Terraform",
                    "sourceText": "Experience with Terraform",
                }
            ],
        )

    def test_keyword_fallback_keeps_high_confidence_unknown_tools(self):
        result = _fallback_unclassified(
            "Experience with Terraform and Datadog. "
            "Experience with executive stakeholders."
        )

        self.assertEqual(
            {item["name"] for item in result},
            {"Terraform", "Datadog"},
        )

    def test_keyword_fallback_does_not_split_known_tool_names(self):
        result = _fallback_unclassified("Ervaring met Next.js, Node.js en CI/CD.")

        self.assertEqual(result, [])

    def test_closes_http_error_response(self):
        response = Mock()
        error = urllib.error.HTTPError(
            "https://example.test",
            400,
            "Bad request",
            hdrs=None,
            fp=response,
        )
        request = urllib.request.Request("https://example.test")

        with (
            patch(
                "matcher_api.requirement_extractor.urllib.request.urlopen",
                side_effect=error,
            ),
            self.assertRaises(urllib.error.HTTPError),
        ):
            _send_with_retry(request)

        response.close.assert_called_once_with()

    def test_retry_delay_respects_provider_header_and_caps_it(self):
        error = urllib.error.HTTPError(
            "https://example.test",
            429,
            "Rate limited",
            hdrs={"Retry-After": "30"},
            fp=Mock(),
        )

        self.assertEqual(_retry_delay(0, error), 8.0)

    @patch("matcher_api.requirement_extractor.time.sleep")
    @patch("matcher_api.requirement_extractor.random.uniform", return_value=0.05)
    def test_transient_network_failure_retries_with_backoff(self, _random, sleep):
        request = urllib.request.Request("https://example.test")
        response = Mock()
        response.__enter__ = Mock(return_value=response)
        response.__exit__ = Mock(return_value=None)
        response.read.return_value = b"{}"

        with patch(
            "matcher_api.requirement_extractor.urllib.request.urlopen",
            side_effect=[OSError("temporary"), response],
        ):
            self.assertEqual(_send_with_retry(request), {})

        sleep.assert_called_once_with(0.25)


if __name__ == "__main__":
    unittest.main()
