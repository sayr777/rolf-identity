import json
import re
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class AuthSandboxTests(unittest.TestCase):
    def test_realm_uses_safe_browser_flow(self):
        realm = json.loads(
            (ROOT / "keycloak/realm/auth-sandbox-realm.json").read_text(encoding="utf-8")
        )
        self.assertEqual(realm["realm"], "rolf-local")
        client = next(item for item in realm["clients"] if item["clientId"] == "web-client")
        self.assertTrue(client["publicClient"])
        self.assertTrue(client["standardFlowEnabled"])
        self.assertFalse(client["directAccessGrantsEnabled"])
        self.assertFalse(client["implicitFlowEnabled"])
        self.assertEqual(client["attributes"]["pkce.code.challenge.method"], "S256")
        users = realm["users"]
        self.assertEqual(len(users), 35)
        self.assertEqual(len({user["username"] for user in users}), len(users))
        usernames = {user["username"] for user in users}
        self.assertTrue({"demo-admin", "demo-manager", "demo-analyst", "demo-operator", "demo-user"} <= usernames)
        self.assertEqual(sum(user["username"].startswith("synth-") for user in users), 30)
        self.assertTrue(
            all("default-roles-rolf-local" in user["realmRoles"] for user in users)
        )
        mapper = next(
            item for item in client["protocolMappers"] if item["name"] == "groups"
        )
        self.assertEqual(mapper["config"]["claim.name"], "groups")
        self.assertEqual(mapper["config"]["access.token.claim"], "true")
        self.assertEqual(mapper["config"]["id.token.claim"], "true")
        self.assertTrue(all(user.get("groups") for user in users))

    def test_all_local_html_resources_exist(self):
        html_path = ROOT / "web-client/index.html"
        html = html_path.read_text(encoding="utf-8")
        refs = re.findall(r'(?:src|href)="([^"]+)"', html)
        local_refs = [
            ref for ref in refs
            if not ref.startswith(("http://", "https://", "#"))
        ]
        missing = [
            ref for ref in local_refs
            if not ((ROOT.parent / "public" if ref.startswith("wiki/") else html_path.parent) / ref).is_file()
        ]
        self.assertEqual(missing, [])

    def test_welcome_page_has_demo_credentials_fields(self):
        html = (ROOT / "web-client/index.html").read_text(encoding="utf-8")
        self.assertIn('id="username"', html)
        self.assertIn('id="password"', html)
        self.assertIn("demo-user / demo-pass", html)
        app = (ROOT / "web-client/js/app.js").read_text(encoding="utf-8")
        self.assertNotIn('byId("password").value.trim()', app)

    def test_help_opens_mounted_wiki(self):
        html = (ROOT / "web-client/index.html").read_text(encoding="utf-8")
        compose = (ROOT / "docker-compose.yml").read_text(encoding="utf-8")
        manifest = json.loads(
            (ROOT.parent / "public/wiki/manifest.json").read_text(encoding="utf-8")
        )
        self.assertIn('href="wiki/index.html"', html)
        self.assertIn("../public/wiki:/usr/share/nginx/html/wiki:ro", compose)
        self.assertIn(">❓ Помощь</a>", html)
        self.assertIn(
            "../llm-wiki/wiki:/usr/share/nginx/wiki-content:ro",
            compose,
        )
        self.assertTrue(any(page["slug"] == "index" for page in manifest))

    def test_javascript_syntax(self):
        for script in (ROOT / "web-client/js").glob("*.js"):
            result = subprocess.run(
                ["node", "--check", str(script)],
                capture_output=True,
                text=True,
                check=False,
            )
            self.assertEqual(result.returncode, 0, result.stderr)

    def test_authorization_policy(self):
        result = subprocess.run(
            ["node", "--test", "tests/policy.test.mjs"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)

    def test_keycloak_adapter_uses_published_module(self):
        auth = (ROOT / "web-client/js/auth.js").read_text(encoding="utf-8")
        self.assertIn("keycloak-js@26.1.0/lib/keycloak.js", auth)
        self.assertNotIn("/dist/keycloak.min.js", auth)

    def test_compose_is_valid(self):
        result = subprocess.run(
            ["docker", "compose", "config", "--quiet"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_compose_does_not_claim_global_container_names(self):
        compose = (ROOT / "docker-compose.yml").read_text(encoding="utf-8")
        self.assertNotIn("container_name:", compose)

    def test_keycloak_health_and_metrics_are_enabled(self):
        compose = (ROOT / "docker-compose.yml").read_text(encoding="utf-8")
        self.assertIn('KC_HEALTH_ENABLED: "true"', compose)
        self.assertIn('KC_METRICS_ENABLED: "true"', compose)

    def test_personal_data_export_is_ignored(self):
        ignore = (ROOT / ".gitignore").read_text(encoding="utf-8").splitlines()
        self.assertIn("persons.json", ignore)


class WikiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.wiki = ROOT.parent / "llm-wiki/wiki"
        cls.pages = list(cls.wiki.rglob("*.md"))

    def test_every_page_has_frontmatter(self):
        missing = [
            str(page.relative_to(self.wiki))
            for page in self.pages
            if not page.read_text(encoding="utf-8").startswith("---\n")
        ]
        self.assertEqual(missing, [])

    def test_required_frontmatter_fields_exist(self):
        required = {"title", "date", "tags"}
        invalid = []
        for page in self.pages:
            text = page.read_text(encoding="utf-8")
            frontmatter = text.split("---", 2)[1]
            fields = {
                line.split(":", 1)[0].strip()
                for line in frontmatter.splitlines()
                if ":" in line
            }
            if not required.issubset(fields):
                invalid.append(str(page.relative_to(self.wiki)))
        self.assertEqual(invalid, [])

    def test_wikilinks_resolve(self):
        stems = {page.stem for page in self.pages}
        broken = []
        for page in self.pages:
            for target in re.findall(r"\[\[([^]]+)\]\]", page.read_text(encoding="utf-8")):
                target = target.split("|", 1)[0].split("#", 1)[0]
                if target not in stems:
                    broken.append((str(page.relative_to(self.wiki)), target))
        self.assertEqual(broken, [])

    def test_conventions_page_exists(self):
        self.assertTrue((self.wiki / "conventions.md").is_file())


if __name__ == "__main__":
    unittest.main()
