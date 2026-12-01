import json
import unittest

from requirement_extractor import _fallback_unclassified, _parse_requirements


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


if __name__ == "__main__":
    unittest.main()
