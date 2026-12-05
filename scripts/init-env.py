"""Generate local bootstrap credentials without overwriting an installation."""
from pathlib import Path
import secrets


root = Path(__file__).resolve().parents[1]
lines = (root / ".env.example").read_text(encoding="utf-8").splitlines()
with (root / ".env").open("x", encoding="utf-8") as target:
    for line in lines:
        if line.endswith("=GENERATE"):
            line = line.removesuffix("GENERATE") + secrets.token_urlsafe(48)
        print(line, file=target)
