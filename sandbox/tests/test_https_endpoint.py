"""Optional HTTPS availability check for a deployed endpoint."""

import os
import unittest
from urllib.error import HTTPError, URLError
from urllib.parse import urlparse
from urllib.request import ProxyHandler, build_opener


class HttpsEndpointTests(unittest.TestCase):
    def test_https_endpoint_is_available_with_valid_certificate(self):
        url = os.environ.get("TEST_HTTPS_URL")
        if not url:
            self.skipTest("Set TEST_HTTPS_URL to check a deployed HTTPS endpoint")
        parsed = urlparse(url)
        if parsed.scheme != "https" or not parsed.hostname or parsed.username or parsed.password:
            self.fail("TEST_HTTPS_URL must be an HTTPS URL without embedded credentials")
        # Test direct network access, without an environment-configured proxy.
        opener = build_opener(ProxyHandler({}))
        try:
            with opener.open(url, timeout=10) as response:
                self.assertEqual(response.geturl().split(":", 1)[0].lower(), "https",
                                 "Endpoint redirected to an insecure URL")
                self.assertEqual(response.status, 200)
        except (HTTPError, URLError, TimeoutError, OSError) as exc:
            self.fail(f"HTTPS endpoint is unavailable or TLS validation failed: {exc}")


if __name__ == "__main__":
    unittest.main()
