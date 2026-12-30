import importlib.util
import tempfile
import subprocess
import unittest
from pathlib import Path

SPEC = importlib.util.spec_from_file_location("rebuild_index", Path(__file__).with_name("rebuild-index.py"))
module = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(module)

class IndexTests(unittest.TestCase):
    def test_catalog_links_and_privacy(self):
        files = module.catalog({
            "README.md": 3, "Microprocessors/PQY/Space & #.pdf": 5,
            "PQY/private.pdf": 9, "Scraper/config.json": 2,
            "Microprocessors/.hidden": 6, "index.html": 10,
        })
        self.assertEqual([f["path"] for f in files], ["Microprocessors/PQY/Space & #.pdf", "README.md"])
        self.assertEqual(files[0]["href"], "Microprocessors/PQY/Space%20%26%20%23.pdf")
        self.assertEqual(files[0]["size"], 5)
        self.assertEqual(files[1]["top"], "__ROOT__")

    def test_stage_uses_committed_bytes_not_worktree_or_untracked(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            subprocess.run(["git", "init", "-q", tmp], check=True)
            (root/"README.md").write_bytes(b"one")
            subprocess.run(["git", "add", "README.md"], cwd=root, check=True)
            (root/"README.md").write_bytes(b"changed")
            (root/"private.txt").write_text("untracked")
            self.assertEqual(module.staged_blobs(root), {"README.md": 3})

    def test_quick_link_rejects_absent_target(self):
        html = Path(__file__).with_name("index.html").read_text()
        with self.assertRaisesRegex(ValueError, "Unavailable quick link"):
            module.rebuild(html, {"README.md": 3})

    def test_rebuild_is_repeatable_and_filters(self):
        html = Path(__file__).with_name("index.html").read_text()
        blobs = {"README.md": 3, "Microprocessors/dyna85.html": 10,
                 "Computer Graphics and Visualization/Study-site/index.html": 5,
                 "PQY/private.pdf": 8}
        result = module.rebuild(html, blobs)
        self.assertEqual(module.rebuild(result, blobs), result)
        self.assertNotIn("PQY/private.pdf", result)
        self.assertIn("Microprocessors/dyna85.html", result)

if __name__ == "__main__":
    unittest.main()
