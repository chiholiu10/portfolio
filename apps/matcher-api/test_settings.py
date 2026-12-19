"""Security checks for environment-backed matcher configuration."""

import os
import unittest
from unittest.mock import patch

from pydantic import ValidationError

from matcher_api.settings import MatcherSettings, get_settings


class MatcherSettingsTests(unittest.TestCase):
    def tearDown(self):
        get_settings.cache_clear()

    def test_masks_secrets_in_repr_and_json(self):
        with patch.dict(
            os.environ,
            {
                "MATCHER_API_TOKEN": "matcher-secret-value",
                "GEMINI_API_KEY": "gemini-secret-value",
            },
            clear=True,
        ):
            settings = MatcherSettings()

        rendered = repr(settings) + settings.model_dump_json()
        self.assertNotIn("matcher-secret-value", rendered)
        self.assertNotIn("gemini-secret-value", rendered)
        self.assertIn("**********", rendered)
        self.assertEqual(
            settings.matcher_api_token.get_secret_value(), "matcher-secret-value"
        )
        self.assertEqual(
            settings.gemini_api_key.get_secret_value(), "gemini-secret-value"
        )

    def test_validates_non_secret_runtime_configuration(self):
        with patch.dict(os.environ, {"PORT": "70000"}, clear=True):
            with self.assertRaises(ValidationError):
                MatcherSettings()

        with patch.dict(
            os.environ,
            {"GEMINI_MODEL": "invalid model name"},
            clear=True,
        ):
            with self.assertRaises(ValidationError):
                MatcherSettings()

    def test_normalizes_and_rejects_blank_secrets(self):
        with patch.dict(
            os.environ,
            {"MATCHER_API_TOKEN": "  matcher-token  ", "GEMINI_API_KEY": "   "},
            clear=True,
        ):
            settings = MatcherSettings()

        self.assertEqual(settings.matcher_api_token.get_secret_value(), "matcher-token")
        self.assertIsNone(settings.gemini_api_key)

    def test_caches_process_configuration(self):
        get_settings.cache_clear()
        with patch.dict(os.environ, {"MATCHER_API_TOKEN": "first"}, clear=True):
            first = get_settings()
        with patch.dict(os.environ, {"MATCHER_API_TOKEN": "second"}, clear=True):
            second = get_settings()

        self.assertIs(first, second)
        self.assertEqual(second.matcher_api_token.get_secret_value(), "first")


if __name__ == "__main__":
    unittest.main()
