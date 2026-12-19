import os
import unittest
from unittest.mock import Mock, patch

from matcher_api import detect_evidence_skills, detect_skills, match_vacancy
from matcher_api.extractors import ExtractionResult
from matcher_api.requirement_extractor import DeterministicRequirementExtractor
from matcher_api.settings import get_settings
from matcher_api.taxonomy import (
    EVIDENCE_SKILLS,
    SKILL_CATEGORIES,
    SKILL_DEFINITIONS,
    SKILL_FAMILIES,
    SKILLS,
    TRANSFERABLE_EVIDENCE,
)


def project(project_id, title, skills):
    return {
        "id": project_id,
        "title": title,
        "summary": title,
        "claims": [
            {
                "id": f"{project_id}-{index}",
                "skill": skill,
                "statement": f"Verified contribution demonstrating {skill} in delivery.",
                "context": title,
                "ownership": "individual",
                "source": "contribution",
            }
            for index, skill in enumerate(skills)
        ],
    }


class TaxonomyTests(unittest.TestCase):
    def test_definitions_have_unique_names_and_complete_categories(self):
        names = [definition.name for definition in SKILL_DEFINITIONS]
        self.assertEqual(len(names), len(set(names)))
        self.assertEqual(set(names), set(SKILLS))
        self.assertEqual(set(names), set(EVIDENCE_SKILLS))
        self.assertEqual(set(names), set(SKILL_CATEGORIES))
        self.assertTrue(all(SKILLS[name] for name in names))
        self.assertTrue(all(EVIDENCE_SKILLS[name] for name in names))

    def test_transferable_evidence_references_known_skills(self):
        referenced = {
            skill
            for alternatives in TRANSFERABLE_EVIDENCE.values()
            for skill in alternatives
        }
        self.assertTrue(set(TRANSFERABLE_EVIDENCE).issubset(SKILLS))
        self.assertTrue(referenced.issubset(SKILLS))

    def test_specific_skills_reference_known_families(self):
        self.assertTrue(set(SKILL_FAMILIES).issubset(SKILLS))
        self.assertTrue(set(SKILL_FAMILIES.values()).issubset(SKILLS))

    def test_specific_tools_do_not_collapse_into_broad_families(self):
        cases = {
            "React Native": ["React Native"],
            "React.js": ["React"],
            "Vuex": ["Vuex"],
            "Playwright testing": ["Playwright"],
            "Jest tests": ["Jest"],
            "Cypress testing": ["Cypress"],
            "React Testing Library": ["React Testing Library"],
            "Redux state management": ["Redux"],
            "FastAPI APIs": ["FastAPI"],
            "Contentful headless CMS": ["Contentful"],
            "AWS CDK": ["AWS CDK"],
            "Docker Compose": ["Docker Compose"],
            "GitHub Actions CI/CD": ["GitHub Actions"],
        }

        for text, expected in cases.items():
            with self.subTest(text=text):
                self.assertEqual(detect_skills(text), expected)

    def test_generic_capabilities_remain_available_without_a_named_tool(self):
        cases = {
            "automated testing": ["Testing"],
            "state management": ["State management"],
            "headless CMS": ["Headless CMS"],
            "REST API integrations": ["APIs", "Integrations"],
        }

        for text, expected in cases.items():
            with self.subTest(text=text):
                self.assertEqual(detect_skills(text), expected)

    def test_related_exact_tools_are_kept_separate(self):
        self.assertEqual(
            detect_skills("React and React Native"), ["React", "React Native"]
        )
        self.assertEqual(
            detect_skills("Jest, Playwright and Cypress"),
            ["Jest", "Playwright", "Cypress"],
        )


class MatcherTests(unittest.TestCase):
    def setUp(self):
        get_settings.cache_clear()

    def tearDown(self):
        get_settings.cache_clear()

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_ranks_verified_projects_and_reports_missing_experience(self):
        result = match_vacancy(
            "React TypeScript Python developer who writes tests",
            [
                project("vue-case", "Vue case", ["Vue", "Testing"]),
                project("react-case", "React case", ["React", "TypeScript", "Testing"]),
            ],
        )
        self.assertEqual(result["matches"][0]["id"], "react-case")
        self.assertEqual(result["missing"], ["Python"])
        self.assertEqual(result["mode"], "keywords")

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_never_returns_unrelated_projects(self):
        result = match_vacancy(
            "Python developer building Python services",
            [project("a", "React", ["React"])],
        )
        self.assertEqual(result["matches"], [])

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_matches_concrete_tools_instead_of_a_full_stack_role_label(self):
        result = match_vacancy(
            "A Full Stack Engineer working with an Angular frontend and Java services.",
            [project("code-stackers", "CodeStackers", ["JavaScript", "CSS"])],
        )

        self.assertEqual(result["requirements"], ["Angular", "Java"])
        self.assertEqual(result["missing"], ["Angular", "Java"])
        self.assertEqual(result["matches"], [])

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_recognizes_postgresql_as_a_concrete_developer_tool(self):
        result = match_vacancy(
            "Experience with databases, especially PostgreSQL.",
            [project("postgres-case", "PostgreSQL case", ["PostgreSQL"])],
        )

        self.assertEqual(result["requirements"], ["PostgreSQL"])
        self.assertEqual(result["missing"], [])
        self.assertEqual(result["matches"][0]["id"], "postgres-case")

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_excludes_weak_matches_relative_to_the_best_evidence(self):
        result = match_vacancy(
            "React TypeScript testing and accessibility",
            [
                project(
                    "strong",
                    "Strong",
                    ["React", "TypeScript", "Testing", "Accessibility"],
                ),
                project("weak", "Weak", ["React"]),
            ],
        )

        self.assertEqual([match["id"] for match in result["matches"]], ["strong"])

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_adds_a_project_that_covers_a_requirement_the_top_case_misses(self):
        result = match_vacancy(
            "UX design system components and AI experience",
            [
                project(
                    "broad-frontend-case",
                    "Broad frontend case",
                    ["UX", "Design system", "Components"],
                ),
                project("ai-case", "AI case", ["AI"]),
            ],
        )

        self.assertEqual(
            [match["id"] for match in result["matches"]],
            ["broad-frontend-case", "ai-case"],
        )
        self.assertEqual(result["missing"], [])

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_classifies_priority_category_and_constraints(self):
        result = match_vacancy(
            "Senior React developer. TypeScript is nice to have. Hybrid role, Dutch required.",
            [project("react-case", "React case", ["React"])],
        )
        details = {item["name"]: item for item in result["requirementDetails"]}
        self.assertEqual(details["React"]["category"], "technology")
        self.assertEqual(details["TypeScript"]["priority"], "nice-to-have")
        self.assertIn("Seniority: Senior", details)
        self.assertEqual(details["Seniority: Senior"]["priority"], "must-have")
        self.assertIn("Work arrangement: hybrid", details)
        self.assertIn("Language: Dutch", details)

    def test_does_not_treat_lead_yourself_as_seniority(self):
        result = match_vacancy(
            "Lead yourself and work in a hybrid, remote environment.",
            [],
            DeterministicRequirementExtractor(),
        )

        names = [item["name"] for item in result["requirementDetails"]]
        self.assertNotIn("Seniority: Lead", names)
        self.assertEqual(names, ["Work arrangement: hybrid / remote"])

    def test_classifies_dutch_profile_requirements_in_english(self):
        result = match_vacancy(
            "Minimaal 8 jaar ervaring. Nederlands vereist. Hybride werken en thuiswerken.",
            [],
            DeterministicRequirementExtractor(),
        )

        names = [item["name"] for item in result["requirementDetails"]]
        self.assertIn("Experience: 8 years", names)
        self.assertIn("Language: Dutch", names)
        self.assertIn("Work arrangement: hybrid / remote", names)

    def test_does_not_treat_experience_upper_bound_as_minimum(self):
        result = match_vacancy(
            "3+ years of engineering experience, and less than 8 years.",
            [],
            DeterministicRequirementExtractor(),
        )

        names = [item["name"] for item in result["requirementDetails"]]
        self.assertIn("Experience: 3+ years", names)
        self.assertNotIn("Experience: 8 years", names)

    def test_skill_matching_uses_word_boundaries(self):
        self.assertNotIn("AI", detect_skills("maintainability"))
        self.assertEqual(detect_skills("Playwright"), ["Playwright"])

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_does_not_use_one_testing_tool_as_exact_evidence_for_another(self):
        result = match_vacancy(
            "Playwright experience is required.",
            [project("jest-case", "Jest case", ["Jest"])],
        )

        self.assertEqual(result["requirements"], ["Playwright"])
        self.assertEqual(result["matches"], [])
        self.assertEqual(result["missing"], ["Playwright"])

    def test_avoids_components_and_client_facing_false_positives(self):
        skills = detect_skills(
            "AWS serverless components help our business serve customers."
        )
        self.assertNotIn("Components", skills)
        self.assertNotIn("Client-facing", skills)
        self.assertIn("AWS", skills)

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_understands_hema_architecture_requirements_and_priority(self):
        result = match_vacancy(
            """The challenge
            We use Apache Kafka and KONG as an API management platform in a MACH architecture.
            You'll bring
            Typescript, React, Next,js and AWS services with AWS CDK or similar infrastructure-as-code tools.
            A good understanding of security threats such as OWASP Top10.
            Familiarity with a headless CMS platform (Sanity is a plus).
            A strong focus on quality and the ability to take the lead in Solution Architecture.
            """,
            [],
        )
        details = {item["name"]: item for item in result["requirementDetails"]}

        for requirement in (
            "React",
            "Next.js",
            "TypeScript",
            "AWS",
            "AWS CDK",
            "Infrastructure as Code",
            "Kafka",
            "Kong",
            "MACH architecture",
            "Security",
            "OWASP Top 10",
            "Headless CMS",
            "Sanity",
            "Quality engineering",
            "Technical leadership",
            "Solution Architecture",
        ):
            self.assertIn(requirement, details)
        self.assertEqual(details["Kafka"]["priority"], "context")
        self.assertEqual(details["Sanity"]["priority"], "nice-to-have")
        self.assertEqual(details["Headless CMS"]["priority"], "must-have")
        self.assertEqual(details["AWS CDK"]["priority"], "must-have")

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_marks_related_evidence_as_transferable_without_claiming_exact_use(self):
        result = match_vacancy(
            "Engineer with direct Sanity and OWASP Top 10 experience required.",
            [project("portfolio", "Portfolio", ["Headless CMS", "Security"])],
        )

        match = result["matches"][0]
        self.assertEqual(set(match["skills"]), {"Sanity", "OWASP Top 10"})
        self.assertEqual(
            match["transferableSkills"],
            [
                {"requirement": "Sanity", "evidenceSkill": "Headless CMS"},
                {"requirement": "OWASP Top 10", "evidenceSkill": "Security"},
            ],
        )
        self.assertEqual(result["missing"], [])

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_matches_delivery_and_backend_integration_skills(self):
        result = match_vacancy(
            "Node.js and GraphQL experience. Docker and CI/CD are required.",
            [
                project(
                    "portfolio",
                    "Portfolio platform",
                    ["Node.js", "GraphQL", "Docker", "CI/CD"],
                )
            ],
        )

        self.assertEqual(
            result["matches"][0]["skills"],
            ["Node.js", "GraphQL", "Docker", "CI/CD"],
        )
        self.assertEqual(result["missing"], [])

    def test_ai_evidence_requires_an_applied_practice_or_concrete_tool(self):
        self.assertNotIn("AI", detect_evidence_skills("Momants.ai Agent"))
        self.assertNotIn(
            "AI", detect_evidence_skills("Designed the frontend of an AI agent widget")
        )
        self.assertNotIn(
            "AI", detect_evidence_skills("Python FastAPI CRUD application")
        )
        self.assertNotIn("AI", detect_evidence_skills("Node.js CRUD API"))
        self.assertNotIn("AI", detect_evidence_skills("Technologies: Gemini"))
        self.assertEqual(
            detect_evidence_skills("Used Gemini with validated structured output"),
            ["Gemini"],
        )

    def test_keeps_unknown_developer_tools_for_manual_review(self):
        extraction = ExtractionResult(
            requirements=("React",),
            unclassified_tools=(
                {
                    "name": "Terraform",
                    "sourceText": "Experience with Terraform is required",
                },
                {
                    "name": "Datadog",
                    "sourceText": "Knowledge of Datadog monitoring",
                },
            ),
            mode="ai",
        )
        extractor = Mock()
        extractor.extract.return_value = extraction
        result = match_vacancy(
            """You'll bring
            - React experience
            - Experience with Terraform is required
            - Knowledge of Datadog monitoring
            """,
            [project("react-case", "React case", ["React"])],
            extractor,
        )

        unclassified = [
            item
            for item in result["requirementDetails"]
            if item["category"] == "unclassified"
        ]
        self.assertEqual(len(unclassified), 2)
        self.assertTrue(all(item["sourceText"] for item in unclassified))
        self.assertEqual(
            {item["name"] for item in unclassified}, {"Terraform", "Datadog"}
        )
        self.assertIn("React", result["requirements"])


if __name__ == "__main__":
    unittest.main()


class ProviderRecoveryTests(unittest.TestCase):
    def test_provider_failure_falls_back_without_fabricating_ai(self):
        import os
        from unittest.mock import patch

        with (
            patch.dict(os.environ, {"GEMINI_API_KEY": "test-key"}),
            patch(
                "matcher_api.requirement_extractor.urllib.request.urlopen",
                side_effect=OSError("offline"),
            ) as provider,
            patch("matcher_api.requirement_extractor.time.sleep"),
        ):
            result = match_vacancy(
                "React TypeScript developer",
                [project("example", "Example", ["React", "TypeScript"])],
            )
        self.assertEqual(provider.call_count, 2)
        self.assertEqual(result["mode"], "keywords")
        self.assertEqual(result["matches"][0]["id"], "example")
