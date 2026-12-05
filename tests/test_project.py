import json
import re
import subprocess
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]


class IdentityDemoTests(unittest.TestCase):
    def test_realm_uses_safe_browser_flow(self):
        realm = json.loads(
            (ROOT / "keycloak/realm/auth-sandbox-realm.json").read_text(encoding="utf-8")
        )
        self.assertEqual(realm["realm"], "auth-sandbox")
        self.assertEqual(realm["loginTheme"], "rolf")
        self.assertEqual(realm["attributes"]["corporateEmailRequired"], "true")
        self.assertEqual(realm["attributes"]["corporateEmailDomain"], "example.test")
        self.assertTrue(realm["verifyEmail"])
        self.assertTrue(
            all(
                user.get("email", "").endswith("@example.test")
                and user.get("emailVerified") is True
                for user in realm["users"] if not user.get("serviceAccountClientId")
            )
        )
        client = next(item for item in realm["clients"] if item["clientId"] == "web-client")
        self.assertTrue(client["publicClient"])
        self.assertTrue(client["standardFlowEnabled"])
        self.assertFalse(client["directAccessGrantsEnabled"])
        self.assertFalse(client["implicitFlowEnabled"])
        self.assertEqual(client["attributes"]["pkce.code.challenge.method"], "S256")
        self.assertEqual(len([u for u in realm["users"] if not u.get("serviceAccountClientId")]), 5)
        collector = next(u for u in realm["users"] if u.get("serviceAccountClientId") == "event-collector")
        self.assertEqual(collector["clientRoles"], {"realm-management": ["view-events"]})
        mapper = next(
            item for item in client["protocolMappers"] if item["name"] == "groups"
        )
        self.assertEqual(mapper["config"]["access.token.claim"], "true")
        self.assertEqual(mapper["config"]["id.token.claim"], "true")
        self.assertTrue(
            (ROOT / "keycloak/themes/rolf/login/login.ftl").is_file()
        )

    def test_react_client_uses_keycloak_and_backend(self):
        app = (ROOT / "src/App.tsx").read_text(encoding="utf-8")
        auth = (ROOT / "src/auth.ts").read_text(encoding="utf-8")
        package = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))
        self.assertIn('href="/wiki/"', app)
        self.assertIn('Auth.api<ApiProfile>("/api/me")', app)
        self.assertIn('pkceMethod: "S256"', auth)
        self.assertIn('onLoad: "check-sso"', auth)
        self.assertIn('url: configuredUrl || `${window.location.origin}/auth`', auth)
        self.assertIn("Подключить FreeOTP+ впервые", app)
        self.assertIn("Открываем проверку TOTP Keycloak", app)
        self.assertNotIn("Получить код в push", app)
        self.assertNotIn('type="password"', app)
        self.assertIn("keycloak-js", package["dependencies"])

    def test_https_proxy_keeps_oidc_on_https(self):
        proxy = (ROOT / "nginx/https.conf").read_text(encoding="utf-8")
        compose = (ROOT / "docker-compose.yml").read_text(encoding="utf-8")
        self.assertIn("listen 443 ssl", proxy)
        self.assertIn("proxy_set_header X-Forwarded-Proto https", proxy)
        self.assertIn("proxy_set_header X-Forwarded-Port $public_port", proxy)
        self.assertIn("KC_PROXY_HEADERS: xforwarded", compose)
        self.assertIn("KC_HOSTNAME: ${IDENTITY_ORIGIN:-https://192.168.1.24}", compose)
        self.assertNotIn("KC_PROXY_HEADERS: none", compose)

    def test_account_console_is_not_misconfigured_with_missing_theme(self):
        realm = json.loads(
            (ROOT / "keycloak/realm/auth-sandbox-realm.json").read_text(encoding="utf-8")
        )
        self.assertNotIn("accountTheme", realm)

    def test_backend_validates_jwt(self):
        server = (ROOT / "backend/server.mjs").read_text(encoding="utf-8")
        self.assertIn("jwtVerify(token, jwks, { issuer })", server)
        self.assertIn("payload.azp !== clientId", server)
        self.assertIn("emailVerified", server)
        self.assertIn("Corporate email is not verified", server)
        self.assertIn('app.get("/api/me"', server)

    def test_compose_connects_all_services(self):
        result = subprocess.run(
            ["docker", "compose", "config", "--quiet"],
            cwd=ROOT,
            capture_output=True,
            text=True,
            check=False,
        )
        self.assertEqual(result.returncode, 0, result.stderr)
        compose = (ROOT / "docker-compose.yml").read_text(encoding="utf-8")
        for service in ("keycloak:", "backend:", "web-client:"):
            self.assertIn(service, compose)
        self.assertNotIn("container_name:", compose)

    def test_personal_data_export_is_ignored(self):
        ignore = (ROOT / ".gitignore").read_text(encoding="utf-8").splitlines()
        self.assertIn("persons.json", ignore)


class WikiTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.wiki = ROOT / "llm-wiki/wiki"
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

    def test_manifest_covers_all_wiki_pages(self):
        manifest = json.loads(
            (ROOT / "public/wiki/manifest.json").read_text(encoding="utf-8")
        )
        manifest_paths = {item["path"] for item in manifest}
        wiki_paths = {page.relative_to(self.wiki).as_posix() for page in self.pages}
        self.assertEqual(manifest_paths, wiki_paths)

    def test_wiki_manifest_has_unique_slugs_and_paths(self):
        manifest = json.loads(
            (ROOT / "public/wiki/manifest.json").read_text(encoding="utf-8")
        )
        self.assertEqual(len(manifest), len({item["slug"] for item in manifest}))
        self.assertEqual(len(manifest), len({item["path"] for item in manifest}))

    def test_wiki_mermaid_blocks_are_closed(self):
        unclosed = []
        for page in self.pages:
            mermaid_count = sum(
                1
                for line in page.read_text(encoding="utf-8").splitlines()
                if line.strip() == "```mermaid"
            )
            closing_count = sum(
                1
                for line in page.read_text(encoding="utf-8").splitlines()
                if line.strip() == "```"
            )
            if mermaid_count and closing_count < mermaid_count:
                unclosed.append(str(page.relative_to(self.wiki)))
        self.assertEqual(unclosed, [])


if __name__ == "__main__":
    unittest.main()
