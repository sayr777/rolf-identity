import importlib.util
import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch
from urllib.parse import parse_qs, urlparse

from fastapi.testclient import TestClient


ROOT = Path(__file__).resolve().parents[1]


class AccessApprovalSecurityTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        cls.env = patch.dict(os.environ, {
            "SESSION_SECRET": "test-secret-" + "x" * 40,
            "ACCESS_APPROVAL_DB": str(Path(cls.temp.name) / "test.db"),
        })
        cls.env.start()
        spec = importlib.util.spec_from_file_location("access_approval", ROOT / "access-approval/app.py")
        cls.module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(cls.module)
        cls.client_context = TestClient(cls.module.app)
        cls.client = cls.client_context.__enter__()

    @classmethod
    def tearDownClass(cls):
        cls.client_context.__exit__(None, None, None)
        cls.env.stop()
        cls.temp.cleanup()

    def setUp(self):
        self.client.cookies.clear()

    def test_identity_cannot_be_supplied_by_client(self):
        for kwargs in ({"headers": {"x-demo-user": "demo-manager"}},
                       {"params": {"demo_user": "demo-manager"}}):
            with self.subTest(kwargs=kwargs):
                self.assertEqual(self.client.get("/api/me", **kwargs).status_code, 401)
                self.assertEqual(self.client.get("/api/approver/tree", **kwargs).status_code, 401)
                self.assertEqual(self.client.post("/api/admin/groups", json={}, **kwargs).status_code, 401)
                self.assertEqual(self.client.post("/api/requests/1/approve", json={}, **kwargs).status_code, 401)

    def test_manager_login_alone_grants_no_privileges(self):
        self.client.cookies.set("access_approval_session", self.module.SESSION.dumps({
            "login": "demo-manager", "roles": [],
        }))
        self.assertEqual(self.client.get("/api/approver/tree").status_code, 403)
        self.assertEqual(self.client.post("/api/admin/groups", json={}).status_code, 403)
        self.assertEqual(self.client.post("/api/requests/1/approve", json={}).status_code, 403)

    def test_invalid_signature_is_rejected(self):
        self.client.cookies.set("access_approval_session", "forged")
        self.assertEqual(self.client.get("/api/me").status_code, 401)

    def test_callback_requires_browser_bound_state(self):
        self.assertEqual(self.client.get("/auth/callback?code=x&state=x").status_code, 400)
        response = self.client.get("/auth/login", follow_redirects=False)
        params = parse_qs(urlparse(response.headers["location"]).query)
        self.assertEqual(params["code_challenge_method"], ["S256"])
        self.assertTrue(params["state"])
        self.assertEqual(self.client.get("/auth/callback?code=x&state=wrong").status_code, 400)

    def test_known_default_secret_is_rejected(self):
        with patch.object(self.module, "SESSION_SECRET", "local-access-approval-secret"):
            with self.assertRaises(RuntimeError):
                self.module.startup()


if __name__ == "__main__":
    unittest.main()
