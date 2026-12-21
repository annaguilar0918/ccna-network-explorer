# vuln-triage-agent

A beginner-friendly, defensive AI skill and Python agent that turns raw security scan outputs (like Nmap and Semgrep) into structured, SOC-ready **Markdown Vulnerability Triage Reports** using the Google Gemini API.

> **Authorized Use & Defensive Disclaimer**
>
> This project is strictly intended for **authorized local home lab testing and educational use only**. Never scan or analyze systems you do not own or have explicit written permission to test. The AI skill prompt is explicitly engineered to be **defensive-only**—it maps weaknesses to CWE/CVE standards, rates severity, and recommends remediation steps, and refuses to generate exploit code, payloads, or attack commands.

---

## How It Works

`vuln-triage-agent` separates **reusable AI instructions** (`skill_prompt.md`) from the **Python runner** (`agent.py`), making it easy to version-control, audit, and reuse the skill across different tools or models.

```text
+--------------------------+       +-------------------------+
|  Scan Input              |       |  AI Skill Prompt        |
|  samples/sample_scan.txt |       |  skill_prompt.md        |
|  (Nmap / Semgrep / Code) |       |  (Defensive SOC Rules)  |
+------------+-------------+       +------------+------------+
             |                                  |
             +----------------+-----------------+
                              v
                  +-----------------------+
                  |  agent.py             |
                  |  (google-genai SDK)   |
                  +-----------+-----------+
                              |
                              v
                  +-----------------------+
                  |  report.md            |
                  |  Structured Markdown  |
                  |  Triage Report        |
                  +-----------------------+
```

1. **Scan Input:** `agent.py` reads local scan output (defaults to `samples/sample_scan.txt`, or any file path you pass as an argument).
2. **AI Skill Prompt:** `skill_prompt.md` provides strict system instructions telling Gemini to act as a defensive junior SOC analyst—identifying issues, mapping CWE/CVE identifiers, rating severity (`Low`, `Medium`, `High`, `Critical`), and recommending safe fixes.
3. **Markdown Triage Report:** Gemini returns a clean report that `agent.py` saves locally to `report.md`.

---

## Quick Start (3 Steps)

### Prerequisites
- Python **3.10+** installed
- A Google Gemini API key from [Google AI Studio](https://aistudio.google.com/apikey)

### Step 1: Clone the repository and install dependencies
```bash
git clone <your-repo-url>
cd <your-repo-folder>/vuln-triage-agent
pip install -r requirements.txt
```
*(Optional but recommended: create and activate a virtual environment first with `python -m venv .venv`.)*

### Step 2: Configure your API key securely
Copy `.env.example` to `.env` and paste in your Gemini API key:

```bash
# macOS / Linux
cp .env.example .env

# Windows (PowerShell)
Copy-Item .env.example .env
```

Open `.env` and update the placeholder:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
```

> **Security Note:** `.env` is listed in `.gitignore` so your API key is never committed to GitHub. Never hardcode API keys in `agent.py` or paste them into tracked files.

### Step 3: Run the triage agent
```bash
python agent.py
```

By default, this analyzes `samples/sample_scan.txt` and writes the output to `report.md`. You can also pass your own authorized local lab scan file:

```bash
python agent.py path/to/your_lab_scan.txt
```

---

## Project Structure

```text
vuln-triage-agent/
├── agent.py              # Main Python script (loads .env, calls Gemini API, saves report.md)
├── skill_prompt.md       # Reusable defensive SOC analyst system instructions
├── requirements.txt      # Python dependencies (google-genai, python-dotenv)
├── .env.example          # Safe template for GEMINI_API_KEY
├── .gitignore            # Excludes .env, report.md, __pycache__/, and *.pyc
├── README.md             # Project documentation and setup guide
└── samples/
    ├── sample_scan.txt   # Safe dummy Nmap + Semgrep output from an isolated lab VM
    └── sample_report.md  # Example triage report generated from sample_scan.txt
```

---

## Example Output

Want to see what the output looks like before adding an API key? Check out the included sample files:

- **Input:** [`samples/sample_scan.txt`](samples/sample_scan.txt) — Safe dummy Nmap & Semgrep output from an isolated `192.168.56.101` lab VM.
- **Output:** [`samples/sample_report.md`](samples/sample_report.md) — Example prioritized triage report with CWE mappings, severity justifications, and defensive remediation steps.

---

## Security & Portfolio Highlights

- **Zero Hardcoded Secrets:** API keys are loaded strictly via `python-dotenv` and excluded in `.gitignore`.
- **Private Output Protection:** Generated `report.md` files are git-ignored by default so local lab scan results are not accidentally pushed.
- **Defensive Guardrails:** `skill_prompt.md` explicitly prohibits exploit code, payloads, and offensive commands, and instructs the model never to fabricate CVE IDs.
- **Reusable Skill Design:** `skill_prompt.md` can be dropped into other AI workflows, IDE agents, or CI/CD review pipelines without modifying Python code.
