# Vulnerability Triage Report

## 1. Executive Summary
- **Target / Scope:** `lab-web-01.home.arpa` (`192.168.56.101`, isolated home lab VM) and `lab_app/app.py`
- **Input Source(s):** Nmap service scan and Semgrep static analysis (SAST)
- **Overall Risk Posture:** Critical
- **Summary:** The lab host exposes multiple high-risk application and network weaknesses, including a SQL injection flaw in `lab_app/app.py`, a Flask debug server bound to all interfaces, a hardcoded application secret, cleartext Telnet, and a network-accessible MySQL service. Remediating the SQL injection and disabling the exposed debug server and Telnet should be prioritized immediately.

### Findings Overview
| Severity | Count | Key Issues |
| :--- | :---: | :--- |
| Critical | 2 | SQL injection in `lab_app/app.py`; Flask `debug=True` bound to `0.0.0.0` |
| High | 3 | Cleartext Telnet service; Hardcoded Flask `SECRET_KEY`; MySQL exposed on the network |
| Medium | 2 | Anonymous FTP enabled over plaintext; Unencrypted HTTP service |
| Low | 1 | Nginx server version banner disclosure |

---

## 2. Detailed Findings

### [CRITICAL] Finding #1: SQL Injection via Formatted SQL Query
- **Affected Component:** `lab_app/app.py`, Line 24
- **Severity:** Critical — Unsanitized query parameter input (`user`) is interpolated directly into a SQL statement, which can allow unauthorized data disclosure or modification of the database.
- **CWE / CVE Mapping:** CWE-89 (Improper Neutralization of Special Elements used in an SQL Command / SQL Injection) | CVE: N/A (custom application code)
- **Observed Evidence:**
  `cursor.execute(f"SELECT id, role FROM users WHERE username = '{username}'")`
- **Defensive Remediation:**
  1. Replace string formatting with parameterized queries (prepared statements) supported by your database driver:
     ```python
     cursor.execute(
         "SELECT id, role FROM users WHERE username = %s",
         (username,),
     )
     ```
     *(Use `?` instead of `%s` if using `sqlite3`.)*
  2. Enforce least-privilege database accounts so the application user only has permissions needed for its queries.
  3. Re-run Semgrep against `lab_app/app.py` to confirm the `formatted-sql-query` rule passes.

---

### [CRITICAL] Finding #2: Flask Debug Mode Exposed on All Network Interfaces
- **Affected Component:** `lab_app/app.py`, Line 42
- **Severity:** Critical — Running Flask with `debug=True` on `0.0.0.0` exposes the interactive Werkzeug debugger and detailed stack traces to any host that can reach port 5000, creating a severe risk of arbitrary code execution.
- **CWE / CVE Mapping:** CWE-489 (Active Debug Code) | CVE: N/A (application configuration)
- **Observed Evidence:**
  `app.run(host="0.0.0.0", port=5000, debug=True)`
- **Defensive Remediation:**
  1. Disable debug mode by default and bind local development servers to `127.0.0.1`:
     ```python
     app.run(host="127.0.0.1", port=5000, debug=False)
     ```
  2. Use a production WSGI server (such as Gunicorn or Waitress) behind a reverse proxy for anything outside local loopback testing.
  3. Restrict port `5000/tcp` using the host firewall (e.g., `ufw`) so it is not directly reachable from the network.

---

### [HIGH] Finding #3: Cleartext Telnet Service Enabled
- **Affected Component:** `23/tcp` (`Linux telnetd`) on `192.168.56.101`
- **Severity:** High — Telnet transmits credentials and interactive session traffic in plaintext, allowing anyone on the same network segment to intercept administrative credentials.
- **CWE / CVE Mapping:** CWE-319 (Cleartext Transmission of Sensitive Information) | CVE: N/A (insecure protocol configuration)
- **Observed Evidence:**
  `23/tcp   open  telnet  Linux telnetd`
- **Defensive Remediation:**
  1. Stop and disable the Telnet daemon (`sudo systemctl disable --now inetd` or `telnet.socket`, depending on the host configuration) and uninstall the `telnetd` package.
  2. Use SSH (`OpenSSH`) with key-based authentication and `PasswordAuthentication no` for remote administration instead.
  3. Re-scan port 23 with Nmap to confirm the port is closed or filtered.

---

### [HIGH] Finding #4: Hardcoded Flask `SECRET_KEY` in Source Code
- **Affected Component:** `lab_app/app.py`, Line 9
- **Severity:** High — Storing `SECRET_KEY` directly in source code exposes session signing material to anyone with repository access, enabling session forgery and tampering with signed cookies or CSRF tokens.
- **CWE / CVE Mapping:** CWE-798 (Use of Hard-coded Credentials) | CVE: N/A (custom application code)
- **Observed Evidence:**
  `app.config["SECRET_KEY"] = "lab-demo-insecure-placeholder-key"`
- **Defensive Remediation:**
  1. Load `SECRET_KEY` from an environment variable (backed by a `.gitignore`d `.env` file or secret manager):
     ```python
     import os

     app.config["SECRET_KEY"] = os.environ["FLASK_SECRET_KEY"]
     ```
  2. Generate a cryptographically strong replacement key (e.g., `python -c "import secrets; print(secrets.token_hex(32))"`).
  3. Rotate the key immediately and ensure secrets are never committed to Git history.

---

### [HIGH] Finding #5: MySQL Database Exposed on Network Interface
- **Affected Component:** `3306/tcp` (`MySQL 8.0.28-0ubuntu0.20.04.3`) on `192.168.56.101`
- **Severity:** High — Exposing a database server directly over the network increases the attack surface for credential stuffing, unauthorized queries, and version-specific database vulnerabilities.
- **CWE / CVE Mapping:** CWE-668 (Exposure of Resource to Wrong Sphere) | CVE: N/A (exact patch level and configuration require local verification; note that MySQL 8.0.28 is an older 8.0 point release and should be updated to the latest supported Ubuntu security package)
- **Observed Evidence:**
  `3306/tcp open  mysql   MySQL 8.0.28`
- **Defensive Remediation:**
  1. Bind MySQL to loopback only by setting `bind-address = 127.0.0.1` in `/etc/mysql/mysql.conf.d/mysqld.cnf`, then restart MySQL (`sudo systemctl restart mysql`).
  2. Block external access to `3306/tcp` at the host firewall (`sudo ufw deny 3306/tcp`), allowing only specific trusted subnets if remote DB access is strictly required.
  3. Apply Ubuntu security updates (`sudo apt update && sudo apt upgrade`) to bring MySQL up to a current patched release.

---

### [MEDIUM] Finding #6: Anonymous FTP Login Enabled Over Unencrypted FTP
- **Affected Component:** `21/tcp` (`vsftpd 3.0.3`) on `192.168.56.101`
- **Severity:** Medium — Anonymous FTP allows unauthenticated users to browse hosted files, and standard FTP transmits both credentials and file contents in plaintext.
- **CWE / CVE Mapping:** CWE-287 (Improper Authentication) and CWE-319 (Cleartext Transmission of Sensitive Information) | CVE: N/A (service misconfiguration)
- **Observed Evidence:**
  `21/tcp   open  ftp     vsftpd 3.0.3` / `ftp-anon: Anonymous FTP login allowed (FTP code 230)`
- **Defensive Remediation:**
  1. If file transfer is not needed on this lab host, stop and remove `vsftpd`.
  2. If file transfer is required, replace plain FTP with **SFTP** (over SSH) or enforce **FTPS** with TLS.
  3. Disable anonymous access in `/etc/vsftpd.conf` by setting `anonymous_enable=NO` and restarting `vsftpd`.

---

### [MEDIUM] Finding #7: Unencrypted HTTP Web Portal Without HTTPS
- **Affected Component:** `80/tcp` (`nginx 1.18.0 (Ubuntu)`) on `192.168.56.101`
- **Severity:** Medium — Serving the web portal solely over HTTP exposes session cookies, form inputs, and page traffic to interception or modification on the local network.
- **CWE / CVE Mapping:** CWE-319 (Cleartext Transmission of Sensitive Information) | CVE: N/A (transport configuration)
- **Observed Evidence:**
  `80/tcp   open  http    nginx 1.18.0 (Ubuntu)` (no `443/tcp` HTTPS listener observed)
- **Defensive Remediation:**
  1. Enable HTTPS on port `443/tcp` using a trusted certificate (or an internal lab CA certificate for `.home.arpa`).
  2. Configure Nginx on port 80 to redirect all HTTP requests permanently to HTTPS (`return 301 https://$host$request_uri;`).
  3. Add standard security headers (`Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, and `Content-Security-Policy`) and update Nginx via Ubuntu security updates.

---

### [LOW] Finding #8: Web Server Version Banner Disclosure
- **Affected Component:** `80/tcp` (`nginx 1.18.0 (Ubuntu)`) on `192.168.56.101`
- **Severity:** Low — Advertising the exact web server version and OS in HTTP headers (`Server: nginx/1.18.0 (Ubuntu)`) helps external observers fingerprint the stack, though it does not constitute a standalone compromise.
- **CWE / CVE Mapping:** CWE-200 (Exposure of Sensitive Information to an Unauthorized Actor) | CVE: N/A (information disclosure hardening)
- **Observed Evidence:**
  `_http-server-header: nginx/1.18.0 (Ubuntu)`
- **Defensive Remediation:**
  1. Add `server_tokens off;` inside the `http { ... }` block of `/etc/nginx/nginx.conf`.
  2. Test and reload Nginx (`sudo nginx -t && sudo systemctl reload nginx`).
  3. Verify with a header check that the version number is no longer returned.

---

## 3. Prioritized Remediation Roadmap
- **Immediate (Fix First):** Parameterize the SQL query in `lab_app/app.py`, disable Flask `debug=True` / bind to `127.0.0.1`, move `SECRET_KEY` to an environment variable, disable Telnet, and bind MySQL to `127.0.0.1`.
- **Short-Term (Next Lab Session):** Disable anonymous FTP (or switch to SFTP), configure HTTPS with HTTP-to-HTTPS redirection on Nginx, and apply OS package updates (`apt upgrade`).
- **Ongoing Hygiene:** Disable Nginx `server_tokens`, enable a default-deny host firewall (`ufw`), and add automated Semgrep checks to your local development workflow.

---

## 4. Defensive Disclaimer
> This triage report was generated for **authorized local home lab testing and educational purposes only**. Validate all findings against your environment before applying production changes.
