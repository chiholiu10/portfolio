"""Build a reproducible, stratified benchmark for developer-tool extraction."""

from __future__ import annotations

DOMAIN_COUNTS = {
    "frontend": 20,
    "full-stack": 15,
    "backend-python": 15,
    "devops-platform": 15,
    "ai-llm": 15,
    "data": 10,
    "integration": 10,
}

GENERIC_ROLE_LABELS = [
    "Backend",
    "Cloud",
    "Databases",
    "DevOps",
    "Engineer",
    "Frontend",
    "Full-stack",
    "Platform",
]

ROLE_NAMES = {
    "frontend": "web interface engineer",
    "full-stack": "application engineer",
    "backend-python": "server-side engineer",
    "devops-platform": "operations engineer",
    "ai-llm": "applied intelligence engineer",
    "data": "data engineer",
    "integration": "connected-systems engineer",
}

SCENARIOS = {
    "frontend": [
        ("React and TypeScript", ["React", "TypeScript"]),
        ("Vue, JavaScript and CSS", ["Vue", "JavaScript", "CSS"]),
        (
            "Angular, TypeScript and automated testing",
            ["Angular", "TypeScript", "Testing"],
        ),
        (
            "Storybook, a design system and reusable components",
            ["Storybook", "Design system", "Components"],
        ),
        ("AEM, React and WCAG accessibility", ["AEM", "React", "Accessibility"]),
    ],
    "full-stack": [
        (
            "Next.js, Node.js, PostgreSQL and REST APIs",
            ["Next.js", "Node.js", "PostgreSQL", "APIs"],
        ),
        (
            "React, Node.js, GraphQL and Docker",
            ["React", "Node.js", "GraphQL", "Docker"],
        ),
        (
            "TypeScript, Node.js, CI/CD and Jest testing",
            ["TypeScript", "Node.js", "CI/CD", "Jest"],
        ),
    ],
    "backend-python": [
        (
            "Python, PostgreSQL, Docker and REST APIs",
            ["Python", "PostgreSQL", "Docker", "APIs"],
        ),
        (
            "Python, automated testing and OWASP security",
            ["Python", "Testing", "Security", "OWASP Top 10"],
        ),
        ("Node.js, PostgreSQL and GraphQL", ["Node.js", "PostgreSQL", "GraphQL"]),
    ],
    "devops-platform": [
        (
            "Docker, CI/CD, AWS and infrastructure as code",
            ["Docker", "CI/CD", "AWS", "Infrastructure as Code"],
        ),
        (
            "AWS CDK, Docker and OWASP security",
            ["AWS CDK", "Docker", "Security", "OWASP Top 10"],
        ),
        ("CI/CD and quality engineering", ["CI/CD", "Quality engineering"]),
    ],
    "ai-llm": [
        ("applied AI, Python and REST APIs", ["AI", "Python", "APIs"]),
        ("AI features with Next.js and TypeScript", ["AI", "Next.js", "TypeScript"]),
        (
            "AI services using Python, PostgreSQL and Docker",
            ["AI", "Python", "PostgreSQL", "Docker"],
        ),
    ],
    "data": [
        ("PostgreSQL, Python and REST APIs", ["PostgreSQL", "Python", "APIs"]),
        ("PostgreSQL and GraphQL", ["PostgreSQL", "GraphQL"]),
    ],
    "integration": [
        ("Node.js API integrations", ["Node.js", "APIs", "Integrations"]),
        (
            "Kafka, Kong and API-first architecture",
            ["Kafka", "Kong", "API-first architecture"],
        ),
        ("Sanity, a headless CMS and REST APIs", ["Sanity", "Headless CMS", "APIs"]),
    ],
}

TEMPLATES = [
    "We are hiring a {role}. Required developer tools: {tools}.",
    "For this {role} vacancy, hands-on experience is required with {tools}.",
    "The {role} joins a multidisciplinary product team. The technical stack is {tools}.",
    "Deze vacature voor {role} vereist aantoonbare ervaring met {tools}.",
    "As a {role}, you will build production software using {tools}.",
]


def build_developer_tool_cases() -> list[dict]:
    cases = []
    for domain, count in DOMAIN_COUNTS.items():
        scenarios = SCENARIOS[domain]
        for index in range(count):
            tools, expected = scenarios[index % len(scenarios)]
            template = TEMPLATES[index % len(TEMPLATES)]
            cases.append(
                {
                    "id": f"{domain}-{index + 1:02d}",
                    "domain": domain,
                    "vacancy": template.format(role=ROLE_NAMES[domain], tools=tools),
                    "expectedRequirements": expected,
                    "forbiddenRequirements": GENERIC_ROLE_LABELS,
                }
            )
    return cases
