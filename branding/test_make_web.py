"""Checks make_web.ui_options(): approved UI options reach the build, unapproved ones don't.

    python branding/test_make_web.py
"""
import json
import shutil
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
import make_web  # noqa: E402


class UiOptions(unittest.TestCase):
    def setUp(self):
        self.tmp = Path(tempfile.mkdtemp())
        ui = self.tmp / "branding" / "ui"
        ui.mkdir(parents=True)
        for name in ("tokens.css", "core.js", "login-glass.css", "home-hero.css", "home-hero.js", "cards-gloss.css"):
            (ui / name).write_text(f"/* {name} */", encoding="utf-8")
        self.approved = ui / "approved.json"
        self.out = self.tmp / "out"
        self.out.mkdir()
        make_web.ROOT, make_web.OUT = self.tmp, self.out

    def build(self, approved):
        self.approved.write_text(json.dumps(approved), encoding="utf-8")
        return make_web.ui_options()

    def test_nothing_approved_changes_nothing(self):
        self.assertEqual(self.build([]), "")
        self.assertFalse((self.out / "ui").exists())

    def test_approved_options_are_copied_and_linked_after_the_tokens(self):
        tags = self.build(["login-glass", "home-hero"])
        self.assertEqual(sorted(p.name for p in (self.out / "ui").iterdir()),
                         ["core.js", "home-hero.css", "home-hero.js", "login-glass.css", "tokens.css"])
        self.assertLess(tags.index("ui/tokens.css"), tags.index("ui/login-glass.css"))
        self.assertIn('<script src="ui/home-hero.js"></script>', tags)
        self.assertNotIn("cards-gloss", tags)

    def test_css_too_new_for_the_samsung_tv_fails(self):
        css = self.tmp / "branding" / "ui" / "login-glass.css"
        for bad in ("a { inset: 0; }", "a { width: min(1px, 2vw); }", "a:is(:hover) {}", "a { display: flex; gap: 1em; }"):
            css.write_text(bad, encoding="utf-8")
            with self.assertRaises(AssertionError, msg=bad):
                self.build(["login-glass"])
            shutil.rmtree(self.out / "ui")
        css.write_text("a { display: grid; gap: 1em; } /* min( in a comment is fine */", encoding="utf-8")
        self.build(["login-glass"])

    def test_unknown_option_fails_loudly(self):
        with self.assertRaises(AssertionError):
            self.build(["no-such-option"])


if __name__ == "__main__":
    unittest.main()
