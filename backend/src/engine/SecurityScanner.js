// ============================================================
//  DevSecure — SecurityScanner.js (Multi-Language)
//  Supports: PHP, Python, JavaScript, Java, C, C++
// ============================================================

class SecurityScanner {
  constructor(code, language) {
    this.code     = code;
    this.language = language.toLowerCase();
    this.lines    = code.split("\n");
    this.findings = [];
  }

  // ── UNIVERSAL PATTERNS (all languages) ───────────────────
  getUniversalPatterns() {
    return [
      // ── HARDCODED PASSWORDS ──
      {
        id: "HARDCODED_PASSWORD",
        pattern: /(password|passwd|pwd|pass)\s*=\s*["'][^"']{3,}["']/i,
        severity: "high",
        message: "Hardcoded password detected in source code.",
        suggestion: "Store credentials in environment variables, never in source code.",
        owasp: "OWASP A07:2021 - Identification and Authentication Failures",
      },
      // ── HARDCODED API KEYS / SECRETS ──
      {
        id: "HARDCODED_SECRET",
        pattern: /(api_key|apikey|secret_key|secret|admin_key|auth_key|token|access_key)\s*=\s*["'][^"']{4,}["']/i,
        severity: "high",
        message: "Hardcoded secret or API key found in source code.",
        suggestion: "Move all secrets to environment variables or a secrets manager.",
        owasp: "OWASP A07:2021 - Identification and Authentication Failures",
      },
      // ── WEAK MD5 HASHING ──
      {
        id: "WEAK_HASH_MD5",
        pattern: /\b(md5|MD5)\s*[\(\[]/,
        severity: "medium",
        message: "MD5 is a weak hashing algorithm — not safe for passwords or sensitive data.",
        suggestion: "Use bcrypt, argon2, or SHA-256 instead of MD5.",
        owasp: "OWASP A02:2021 - Cryptographic Failures",
      },
      // ── WEAK SHA1 HASHING ──
      {
        id: "WEAK_HASH_SHA1",
        pattern: /\b(sha1|SHA1|sha-1)\s*[\(\[]/,
        severity: "medium",
        message: "SHA1 is a weak hashing algorithm.",
        suggestion: "Use SHA-256 or bcrypt for cryptographic operations.",
        owasp: "OWASP A02:2021 - Cryptographic Failures",
      },
    ];
  }

  // ── PHP PATTERNS ──────────────────────────────────────────
  getPHPPatterns() {
    return [
      {
        id: "PHP_SQLI",
        pattern: /(\$_(GET|POST|REQUEST|COOKIE|SERVER)\s*\[.+?\])\s*[\.\+]/i,
        severity: "critical",
        message: "SQL Injection — PHP user input concatenated into query.",
        suggestion: "Use PDO prepared statements: $stmt = $pdo->prepare('SELECT * FROM users WHERE id = ?'); $stmt->execute([$id]);",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PHP_SQLI_2",
        pattern: /(mysql_query|mysqli_query|pg_query)\s*\(.*\$_(GET|POST|REQUEST)/i,
        severity: "critical",
        message: "SQL Injection — user input passed directly to database query.",
        suggestion: "Use prepared statements with parameterized queries.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PHP_XSS",
        pattern: /echo\s+.*\$_(GET|POST|REQUEST|COOKIE)\s*\[/i,
        severity: "high",
        message: "XSS — unescaped user input echoed directly to page.",
        suggestion: "Use htmlspecialchars($value, ENT_QUOTES, 'UTF-8') before echoing.",
        owasp: "OWASP A03:2021 - Cross-Site Scripting",
      },
      {
        id: "PHP_EVAL",
        pattern: /\beval\s*\(/i,
        severity: "critical",
        message: "Dangerous eval() call — allows arbitrary code execution.",
        suggestion: "Remove eval() entirely. Never pass user input to it.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PHP_SHELL",
        pattern: /\b(shell_exec|exec|system|passthru|popen)\s*\(/i,
        severity: "critical",
        message: "Command injection risk — dangerous shell execution function.",
        suggestion: "Avoid shell execution functions. Sanitize all input if unavoidable.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PHP_DEBUG",
        pattern: /\b(var_dump|print_r|phpinfo)\s*\(/i,
        severity: "low",
        message: "Debug function left in code — leaks system information.",
        suggestion: "Remove all debug output before production deployment.",
        owasp: "OWASP A05:2021 - Security Misconfiguration",
      },
    ];
  }

  // ── PYTHON PATTERNS ───────────────────────────────────────
  getPythonPatterns() {
    return [
      {
        id: "PY_SQLI_CONCAT",
        pattern: /["']\s*SELECT.{0,60}(WHERE|FROM).{0,60}["']\s*\+/i,
        severity: "critical",
        message: "SQL Injection — string concatenation used to build SQL query.",
        suggestion: "Use parameterized queries: cursor.execute('SELECT * FROM users WHERE id = %s', (user_id,))",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PY_SQLI_FORMAT",
        pattern: /["'].{0,30}(SELECT|INSERT|UPDATE|DELETE).{0,60}%s.{0,30}["']\s*%/i,
        severity: "critical",
        message: "SQL Injection — unsafe string formatting in SQL query.",
        suggestion: "Use parameterized queries instead of string formatting for SQL.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PY_SQLI_FSTRING",
        pattern: /f["'].{0,30}(SELECT|INSERT|UPDATE|DELETE|WHERE).{0,80}["']/i,
        severity: "critical",
        message: "SQL Injection — f-string used to build SQL query with variables.",
        suggestion: "Never use f-strings for SQL queries. Use parameterized queries.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PY_XSS",
        pattern: /["']\s*<[a-z]+[^>]*>\s*["']\s*\+\s*\w/i,
        severity: "high",
        message: "XSS — user input concatenated into HTML string.",
        suggestion: "Use a template engine with auto-escaping (e.g. Jinja2 with autoescape=True).",
        owasp: "OWASP A03:2021 - Cross-Site Scripting",
      },
      {
        id: "PY_XSS_FORMAT",
        pattern: /(return|render|response).{0,40}["']<.{0,60}\{.{0,30}\}.{0,60}>["']/i,
        severity: "high",
        message: "XSS — unescaped variable rendered inside HTML response.",
        suggestion: "Use Jinja2 or similar templating engine with escaping enabled.",
        owasp: "OWASP A03:2021 - Cross-Site Scripting",
      },
      {
        id: "PY_DEBUG_TRUE",
        pattern: /debug\s*=\s*True/i,
        severity: "high",
        message: "Debug mode enabled — exposes stack traces and system info in production.",
        suggestion: "Set debug=False in production. Use environment variables to control this.",
        owasp: "OWASP A05:2021 - Security Misconfiguration",
      },
      {
        id: "PY_HOST_EXPOSED",
        pattern: /host\s*=\s*["']0\.0\.0\.0["']/i,
        severity: "medium",
        message: "Server exposed on all interfaces (0.0.0.0) — accessible from outside.",
        suggestion: "Bind to 127.0.0.1 in development. Use a proper server (gunicorn/nginx) in production.",
        owasp: "OWASP A05:2021 - Security Misconfiguration",
      },
      {
        id: "PY_EVAL",
        pattern: /\beval\s*\(/i,
        severity: "critical",
        message: "Dangerous eval() — executes arbitrary Python code.",
        suggestion: "Remove eval() entirely. Use safe alternatives like ast.literal_eval() for data.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PY_EXEC",
        pattern: /\bexec\s*\(/i,
        severity: "critical",
        message: "Dangerous exec() — executes arbitrary code.",
        suggestion: "Avoid exec() entirely in production code.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PY_SHELL",
        pattern: /\b(os\.system|subprocess\.call|subprocess\.Popen|os\.popen)\s*\(/i,
        severity: "high",
        message: "Shell command execution — potential command injection.",
        suggestion: "Validate and sanitize all input. Use subprocess with a list of arguments, not shell=True.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PY_SHELL_TRUE",
        pattern: /shell\s*=\s*True/i,
        severity: "high",
        message: "subprocess called with shell=True — enables shell injection.",
        suggestion: "Use shell=False and pass arguments as a list.",
        owasp: "OWASP A03:2021 - Injection",
      },
      {
        id: "PY_PICKLE",
        pattern: /\b(pickle\.loads|pickle\.load|cPickle)\s*\(/i,
        severity: "high",
        message: "Unsafe deserialization — pickle can execute arbitrary code.",
        suggestion: "Never unpickle data from untrusted sources. Use JSON instead.",
        owasp: "OWASP A08:2021 - Software and Data Integrity Failures",
      },
    ];
  }

  // ── JAVASCRIPT PATTERNS ───────────────────────────────────
  getJavaScriptPatterns() {
    return [
      // ── SQL INJECTION: string concatenation ──
      {
        id: "JS_SQLI",
        pattern: /["']\s*(SELECT|INSERT|UPDATE|DELETE|WHERE|FROM).{0,80}["']\s*\+/i,
        severity: "critical",
        message: "SQL Injection — string concatenation used to build SQL query.",
        suggestion: "Use parameterized queries with your database library.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── SQL INJECTION: template literals with interpolation ──
      {
        id: "JS_SQLI_TEMPLATE",
        pattern: /`[^`]*(SELECT|INSERT|UPDATE|DELETE|WHERE|FROM)[^`]*\$\{.+?\}[^`]*`/i,
        severity: "critical",
        message: "SQL Injection — template literal with variable interpolation used in SQL query.",
        suggestion: "Never use template literals for SQL. Use parameterized queries: db.query('SELECT * FROM users WHERE id = ?', [id])",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── COMMAND INJECTION: exec/execSync ──
      {
        id: "JS_COMMAND_EXEC",
        pattern: /\b(exec|execSync)\s*\([^)]*(`|\+|\$\{)/i,
        severity: "critical",
        message: "Command Injection — exec/execSync called with dynamic input.",
        suggestion: "Never pass user input to exec(). Use execFile() with a fixed command and separate args array.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── COMMAND INJECTION: spawn/fork with dynamic args ──
      {
        id: "JS_COMMAND_SPAWN",
        pattern: /\b(spawn|fork)\s*\([^)]*(`|\+|\$\{)/i,
        severity: "high",
        message: "Command Injection risk — spawn/fork called with dynamic input.",
        suggestion: "Validate and sanitize all arguments before passing to spawn/fork.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── COMMAND INJECTION: bare exec import pattern ──
      {
        id: "JS_REQUIRE_EXEC",
        pattern: /require\s*\(\s*['"]child_process['"]\s*\)/i,
        severity: "medium",
        message: "child_process module imported — verify no unsanitized input reaches exec/spawn.",
        suggestion: "Audit all exec/spawn calls to ensure user input is never passed directly.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── WEAK CRYPTO: Node.js crypto.createHash with sha1/md5 ──
      {
        id: "JS_WEAK_CRYPTO",
        pattern: /crypto\.createHash\s*\(\s*['"`](md5|sha1|sha-1)['"`]\s*\)/i,
        severity: "medium",
        message: "Weak cryptographic algorithm — MD5/SHA1 used via Node.js crypto module.",
        suggestion: "Use crypto.createHash('sha256') or bcrypt for password hashing.",
        owasp: "OWASP A02:2021 - Cryptographic Failures",
      },
      // ── WEAK CRYPTO: general createCipher (deprecated) ──
      {
        id: "JS_DEPRECATED_CIPHER",
        pattern: /crypto\.createCipher\s*\(/i,
        severity: "medium",
        message: "crypto.createCipher() is deprecated — uses weak key derivation.",
        suggestion: "Use crypto.createCipheriv() with a proper key and IV instead.",
        owasp: "OWASP A02:2021 - Cryptographic Failures",
      },
      // ── XSS: innerHTML ──
      {
        id: "JS_INNERHTML",
        pattern: /\.innerHTML\s*=/i,
        severity: "high",
        message: "XSS risk — innerHTML assignment can execute injected scripts.",
        suggestion: "Use textContent or innerText. If HTML is needed, sanitize with DOMPurify.",
        owasp: "OWASP A03:2021 - Cross-Site Scripting",
      },
      // ── XSS: document.write ──
      {
        id: "JS_DOCUMENT_WRITE",
        pattern: /document\.write\s*\(/i,
        severity: "high",
        message: "XSS risk — document.write with user input can inject scripts.",
        suggestion: "Avoid document.write entirely. Use DOM manipulation methods.",
        owasp: "OWASP A03:2021 - Cross-Site Scripting",
      },
      // ── HARDCODED SECRETS ──
      {
        id: "JS_HARDCODED_SECRET",
        pattern: /(apiKey|api_key|secretKey|secret_key|authToken|password)\s*[:=]\s*["'`][^"'`]{4,}["'`]/i,
        severity: "high",
        message: "Hardcoded secret found in JavaScript source.",
        suggestion: "Use environment variables (process.env.SECRET) and never commit secrets to source control.",
        owasp: "OWASP A07:2021 - Identification Failures",
      },
      // ── DEBUG CONSOLE ──
      {
        id: "JS_CONSOLE_LOG",
        pattern: /console\.(log|debug|info|warn)\s*\(/i,
        severity: "low",
        message: "Console logging left in code — may expose sensitive data.",
        suggestion: "Remove all console statements before production deployment.",
        owasp: "OWASP A05:2021 - Security Misconfiguration",
      },
    ];
  }

  // ── JAVA PATTERNS ─────────────────────────────────────────
  getJavaPatterns() {
    return [
      // ── SQL INJECTION: string concatenation ──
      {
        id: "JAVA_SQLI",
        pattern: /["']\s*(SELECT|INSERT|UPDATE|DELETE|WHERE|FROM).{0,80}["']\s*\+/i,
        severity: "critical",
        message: "SQL Injection — string concatenation used in SQL query.",
        suggestion: "Use PreparedStatement: PreparedStatement ps = conn.prepareStatement('SELECT * FROM users WHERE id = ?'); ps.setInt(1, id);",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── COMMAND INJECTION: Runtime.exec ──
      {
        id: "JAVA_RUNTIME_EXEC",
        pattern: /Runtime\.getRuntime\(\)\.exec\s*\(/i,
        severity: "critical",
        message: "Command Injection risk — Runtime.exec() with potential user input.",
        suggestion: "Validate all input strictly. Use ProcessBuilder with a fixed command array instead.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── HARDCODED SECRET ──
      {
        id: "JAVA_HARDCODED_SECRET",
        pattern: /(password|secret|apiKey|api_key|token|authKey)\s*=\s*["'][^"']{4,}["']/i,
        severity: "high",
        message: "Hardcoded credential or secret found in Java source.",
        suggestion: "Load credentials from environment variables or a secrets vault, never hardcode them.",
        owasp: "OWASP A07:2021 - Identification and Authentication Failures",
      },
      // ── INSECURE DESERIALIZATION: ObjectInputStream ──
      {
        id: "JAVA_DESERIALIZATION",
        pattern: /new\s+ObjectInputStream\s*\(/i,
        severity: "critical",
        message: "Insecure Deserialization — ObjectInputStream can allow Remote Code Execution (RCE).",
        suggestion: "Never deserialize untrusted data. Use a safe format like JSON. If ObjectInputStream is required, implement a custom resolveClass() filter.",
        owasp: "OWASP A08:2021 - Software and Data Integrity Failures",
      },
      // ── INSECURE DESERIALIZATION: readObject call ──
      {
        id: "JAVA_READ_OBJECT",
        pattern: /\.readObject\s*\(\s*\)/i,
        severity: "critical",
        message: "Insecure Deserialization — readObject() deserializes untrusted data.",
        suggestion: "Avoid readObject() on untrusted streams. Validate the class type before deserialization.",
        owasp: "OWASP A08:2021 - Software and Data Integrity Failures",
      },
      // ── XSS: out.println/print with request parameter ──
      {
        id: "JAVA_XSS_OUTPUT",
        pattern: /out\.(println|print|write)\s*\([^)]*request\.(getParameter|getAttribute|getHeader)/i,
        severity: "high",
        message: "Reflected XSS — unescaped request parameter written directly to response.",
        suggestion: "Encode output using OWASP Java Encoder: out.println(Encode.forHtml(request.getParameter('name')));",
        owasp: "OWASP A03:2021 - Cross-Site Scripting",
      },
      // ── XSS: response.getWriter direct concat ──
      {
        id: "JAVA_XSS_WRITER",
        pattern: /getWriter\(\)\.(print|println|write)\s*\([^)]*\+/i,
        severity: "high",
        message: "Reflected XSS — response writer used with string concatenation.",
        suggestion: "Always encode user-controlled values before writing to the response stream.",
        owasp: "OWASP A03:2021 - Cross-Site Scripting",
      },
      // ── WEAK CRYPTO: MessageDigest MD5/SHA1 ──
      {
        id: "JAVA_WEAK_CRYPTO",
        pattern: /MessageDigest\.getInstance\s*\(\s*["'](MD5|SHA-1|SHA1)["']\s*\)/i,
        severity: "medium",
        message: "Weak cryptographic algorithm — MD5 or SHA-1 used via MessageDigest.",
        suggestion: "Use MessageDigest.getInstance('SHA-256') or a password-specific algorithm like bcrypt.",
        owasp: "OWASP A02:2021 - Cryptographic Failures",
      },
      // ── WEAK CRYPTO: Cipher DES/RC4 ──
      {
        id: "JAVA_WEAK_CIPHER",
        pattern: /Cipher\.getInstance\s*\(\s*["'](DES|RC4|RC2|Blowfish)[/"']/i,
        severity: "medium",
        message: "Weak cipher algorithm — DES/RC4 are broken and should not be used.",
        suggestion: "Use Cipher.getInstance('AES/GCM/NoPadding') for strong symmetric encryption.",
        owasp: "OWASP A02:2021 - Cryptographic Failures",
      },
    ];
  }
 // ── C / C++ PATTERNS ──────────────────────────────────────
  getCCppPatterns() {
    return [
      // ── MACRO HARDCODED SECRET ──
      {
        id: "C_MACRO_SECRET",
        pattern: /#define\s+\w*(token|secret|key|pass|auth|pwd|credential|backdoor)\w*\s+["'][^"']{4,}["']/i,
        severity: "critical",
        message: "Hardcoded secret in preprocessor macro — visible in compiled binary.",
        suggestion: "Never hardcode secrets in #define macros. Load from environment variables or a secure config file at runtime.",
        owasp: "OWASP A07:2021 - Identification and Authentication Failures",
      },
      // ── BUFFER OVERFLOW: gets() ──
      {
        id: "C_GETS",
        pattern: /\bgets\s*\(/i,
        severity: "critical",
        message: "Buffer overflow risk — gets() has no bounds checking.",
        suggestion: "Use fgets(buffer, sizeof(buffer), stdin) instead.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── BUFFER OVERFLOW: strcpy ──
      {
        id: "C_STRCPY",
        pattern: /\bstrcpy\s*\(/i,
        severity: "high",
        message: "Buffer overflow risk — strcpy() has no bounds checking.",
        suggestion: "Use strncpy() or strlcpy() with explicit size limits.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── SQL INJECTION via sprintf/strcat ──
      {
        id: "C_SQLI_SPRINTF",
        pattern: /\b(sprintf|strcat|strcpy)\s*\(.{0,80}(SELECT|INSERT|UPDATE|DELETE|WHERE|FROM)/i,
        severity: "critical",
        message: "SQL Injection via buffer function — SQL query built with sprintf/strcat.",
        suggestion: "Never build SQL queries with sprintf/strcat. Use parameterized queries via a database library.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── BUFFER OVERFLOW: sprintf ──
      {
        id: "C_SPRINTF",
        pattern: /\bsprintf\s*\(/i,
        severity: "medium",
        message: "Buffer overflow risk — sprintf() has no bounds checking.",
        suggestion: "Use snprintf() with explicit buffer size.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── COMMAND INJECTION: system() ──
      {
        id: "C_SYSTEM",
        pattern: /\bsystem\s*\(/i,
        severity: "critical",
        message: "Command injection risk — system() executes shell commands.",
        suggestion: "Avoid system(). Use safer APIs for the specific operation needed.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── COMMAND INJECTION: popen ──
      {
        id: "C_POPEN",
        pattern: /\bpopen\s*\(/i,
        severity: "critical",
        message: "Command injection risk — popen() opens a shell pipe.",
        suggestion: "Avoid popen() with user-controlled input. Validate strictly if unavoidable.",
        owasp: "OWASP A03:2021 - Injection",
      },
      // ── FORMAT STRING ──
      {
        id: "C_FORMAT_STRING",
        pattern: /\b(printf|fprintf|sprintf)\s*\(\s*\w+\s*\)/i,
        severity: "high",
        message: "Format string vulnerability — user-controlled string passed as format argument.",
        suggestion: "Always use a format specifier: printf('%s', userInput) not printf(userInput).",
        owasp: "OWASP A03:2021 - Injection",
      },
    ];
  }

  // ── GET PATTERNS FOR LANGUAGE ─────────────────────────────
  getLanguagePatterns() {
    switch(this.language) {
      case "php":        return this.getPHPPatterns();
      case "python":     return this.getPythonPatterns();
      case "javascript": return this.getJavaScriptPatterns();
      case "java":       return this.getJavaPatterns();
      case "c":
      case "cpp":        return this.getCCppPatterns();
      default:           return this.getPHPPatterns();
    }
  }

  // ── MAIN SCAN ─────────────────────────────────────────────
  scan() {
    const patterns = [
      ...this.getUniversalPatterns(),
      ...this.getLanguagePatterns(),
    ];

    this.lines.forEach((line, index) => {
      // Skip empty lines and pure comments
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("//") ||
          trimmed.startsWith("#") || trimmed.startsWith("*")) return;

      patterns.forEach((rule) => {
        if (rule.pattern.test(line)) {
          this.findings.push({
            module:      "security",
            severity:    rule.severity,
            line_number: index + 1,
            code_snippet: trimmed.substring(0, 120),
            message:     rule.message,
            suggestion:  rule.suggestion,
            owasp_ref:   rule.owasp,
          });
        }
      });
    });

    return {
      findings: this.findings,
      score:    this.calculateScore(),
    };
  }

  // ── SCORE ─────────────────────────────────────────────────
  calculateScore() {
    const deductions = {
      critical: 25,
      high:     15,
      medium:    8,
      low:       3,
    };
    let score = 100;
    this.findings.forEach((f) => {
      score -= deductions[f.severity] || 0;
    });
    return Math.max(0, score);
  }
}

module.exports = SecurityScanner;
