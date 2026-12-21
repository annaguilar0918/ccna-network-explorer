import os
import sys
from pathlib import Path
from dotenv import load_dotenv
from google import genai
from google.genai import types

BASE_DIR = Path(__file__).resolve().parent
SKILL_FILE = BASE_DIR / "skill_prompt.md"
DEFAULT_SCAN_FILE = BASE_DIR / "samples" / "sample_scan.txt"
OUTPUT_FILE = BASE_DIR / "report.md"

DEFAULT_MODEL = "gemini-3.5-flash-lite"


def load_api_key() -> str:
    """Load GEMINI_API_KEY securely from the local .env file."""
    load_dotenv(dotenv_path=BASE_DIR / ".env")
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key or api_key == "your_api_key_here":
        print(
            "Error: GEMINI_API_KEY is not configured.\n"
            "1. Copy .env.example to .env\n"
            "2. Replace 'your_api_key_here' with your real Gemini API key\n"
            "3. Re-run: python agent.py",
            file=sys.stderr,
        )
        sys.exit(1)
    return api_key


def read_file(path: Path, label: str) -> str:
    """Read a text file or exit cleanly if missing."""
    if not path.exists():
        print(f"Error: {label} not found at: {path}", file=sys.stderr)
        sys.exit(1)
    return path.read_text(encoding="utf-8")


def generate_triage_report(api_key: str, skill_prompt: str, scan_output: str) -> str:
    """Send scan output to Gemini using the google-genai SDK."""
    model_name = os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL
    client = genai.Client(api_key=api_key)

    user_message = (
        "Analyze the following authorized lab scan output and generate a structured "
        "vulnerability triage report in Markdown.\n\n"
        f"```\n{scan_output}\n```"
    )

    response = client.models.generate_content(
        model=model_name,
        contents=user_message,
        config=types.GenerateContentConfig(
            system_instruction=skill_prompt,
            temperature=0.2,
        ),
    )
    return response.text


def main() -> None:
    api_key = load_api_key()

    print(f"[*] Loading skill prompt from: {SKILL_FILE.name}")
    skill_prompt = read_file(SKILL_FILE, "Skill prompt")

    scan_path = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_SCAN_FILE
    print(f"[*] Reading scan input from:   {scan_path}")
    scan_output = read_file(scan_path, "Scan input")

    print("[*] Analyzing scan output with Gemini...")
    report_markdown = generate_triage_report(api_key, skill_prompt, scan_output)

    OUTPUT_FILE.write_text(report_markdown, encoding="utf-8")
    print(f"[+] Report saved to: {OUTPUT_FILE}")


if __name__ == "__main__":
    main()