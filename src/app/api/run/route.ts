import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const TestSchema = z.object({
  name: z.string(),
  stdin: z.string().optional(),
  input: z.string().optional(),
  expect: z.string().optional(),
  expected: z.string().optional(),
  hidden: z.boolean().optional(),
});

const RunSchema = z.object({
  language: z.enum(["rust", "python", "kotlin", "dart"]),
  code: z.string().min(1).max(60000),
  stdin: z.string().max(10000).optional(),
  tests: z.array(TestSchema).max(12).optional(),
});

const JUDGE0_LANG_ID: Record<string, number> = {
  rust: 73,
  python: 71,
  kotlin: 78,
  dart: 90,
};

function getRustErrorTip(stderr: string): string | null {
  if (stderr.includes("E0382")) return "Nilai sudah dipindahkan (moved). Coba pinjam dengan `&` atau panggil `.clone()` jika memang butuh salinan.";
  if (stderr.includes("E0384")) return "Variabel di Rust immutable secara default. Tambahkan `mut` (`let mut ...`) jika nilainya diubah.";
  if (stderr.includes("E0502") || stderr.includes("E0499")) return "Aturan borrowing dilanggar: tidak boleh ada `&mut` bersamaan dengan `&` atau `&mut` lain yang masih dipakai.";
  if (stderr.includes("E0308")) return "Tipe data tidak cocok (mismatched types). Cek apakah ada titik koma `;` berlebih di akhir fungsi atau butuh `.parse()` / casting `as`.";
  if (stderr.includes("E0425")) return "Nama variabel/fungsi tidak ditemukan. Cek ejaan dan pastikan berada di dalam scope.";
  if (stderr.includes("E0106")) return "Fungsi mengembalikan referensi tanpa lifetime jelas. Pertimbangkan menambah `<'a>` atau mengembalikan `String`/`Vec` (owned).";
  if (stderr.includes("expected `;`")) return "Sepertinya ada tanda titik koma `;` yang hilang di akhir pernyataan.";
  return null;
}

/**
 * Injects a tiny in-memory stdin shim when using play.rust-lang.org/execute
 * (which doesn't accept a separate stdin payload). Only transforms calls to
 * `io::stdin()` / `std::io::stdin()` so learners can run real stdin exercises.
 */
function injectRustStdin(code: string, stdinValue: string): string {
  if (!stdinValue) return code;
  if (!/\bstdin\s*\(\s*\)/.test(code)) return code;

  const escaped = JSON.stringify(stdinValue);
  const shim = `
#[allow(dead_code)]
mod __af_stdin_mod {
    use std::io;
    pub struct FakeStdin { data: &'static str, pos: usize }
    impl FakeStdin {
        pub fn read_to_string(&mut self, buf: &mut String) -> io::Result<usize> {
            let rest = &self.data[self.pos..];
            buf.push_str(rest);
            self.pos = self.data.len();
            Ok(rest.len())
        }
        pub fn read_line(&mut self, buf: &mut String) -> io::Result<usize> {
            let rest = &self.data[self.pos..];
            if rest.is_empty() { return Ok(0); }
            let end = rest.find('\\n').map(|i| i + 1).unwrap_or(rest.len());
            buf.push_str(&rest[..end]);
            self.pos += end;
            Ok(end)
        }
        pub fn lock(&mut self) -> &mut Self {
            self
        }
    }
    pub fn fake_stdin() -> FakeStdin {
        FakeStdin { data: ${escaped}, pos: 0 }
    }
}
`;
  const patched = code
    .replace(/\bstd::io::stdin\s*\(\s*\)/g, "__af_stdin_mod::fake_stdin()")
    .replace(/\bio::stdin\s*\(\s*\)/g, "__af_stdin_mod::fake_stdin()");
  // Append shim at the end so user line numbers in rustc error messages stay exact
  // and top-of-file inner attributes (#![...]) remain valid.
  return `${patched}\n${shim}`;
}

async function runOnRustPlayground(code: string, stdin = "") {
  const startMs = performance.now();
  const payload = {
    channel: "stable",
    mode: "debug",
    edition: "2021",
    crateType: "bin",
    tests: false,
    backtrace: false,
    code: injectRustStdin(code, stdin),
  };

  const res = await fetch("https://play.rust-lang.org/execute", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Rust Playground HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    success: boolean;
    stdout?: string;
    stderr?: string;
    exitDetail?: string;
  };
  return {
    success: Boolean(data.success),
    stdout: data.stdout || "",
    stderr: data.stderr || "",
    timeMs: Math.round(performance.now() - startMs),
  };
}

/**
 * Injects a minimal stdin shim at the end of Kotlin code when running on
 * JetBrains Kotlin Playground API (which has no separate stdin field).
 */
function injectKotlinStdin(code: string, stdinValue: string): string {
  if (!stdinValue) return code;
  if (!/\b(readln|readlnOrNull|readLine)\s*\(\s*\)/.test(code)) return code;

  const lines = stdinValue.replace(/\r\n/g, "\n").split("\n");
  const kotlinList = lines.map((l) => JSON.stringify(l)).join(", ");
  const patched = code
    .replace(/\breadlnOrNull\s*\(\s*\)/g, "__afReadLineOrNull()")
    .replace(/\breadLine\s*\(\s*\)/g, "__afReadLineOrNull()")
    .replace(/\breadln\s*\(\s*\)/g, "__afReadln()");

  const shim = `
private val __afStdinLines = listOf(${kotlinList})
private var __afStdinIdx = 0
private fun __afReadLineOrNull(): String? = if (__afStdinIdx < __afStdinLines.size) __afStdinLines[__afStdinIdx++] else null
private fun __afReadln(): String = __afReadLineOrNull() ?: throw RuntimeException("EOF on stdin")
`;
  return `${patched}\n${shim}`;
}

async function runOnKotlinPlayground(code: string, stdin = "") {
  const startMs = performance.now();
  const res = await fetch("https://api.kotlinlang.org/api/2.0.21/compiler/run", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      args: "",
      files: [{ name: "File.kt", text: injectKotlinStdin(code, stdin) }],
      confType: "java",
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Kotlin Playground HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    errors?: Record<string, Array<{ interval?: { start?: { line?: number } }; message?: string; severity?: string }>>;
    exception?: { fullName?: string; message?: string } | null;
    text?: string;
  };

  const fileErrors = (data.errors?.["File.kt"] || []).filter((e) => e.severity === "ERROR");
  const errLines = fileErrors.map((e) => {
    const ln = e.interval?.start?.line != null ? `Baris ${e.interval.start.line + 1}: ` : "";
    return `${ln}${e.message || "Compile error"}`;
  });

  const rawText = data.text || "";
  const outMatches = [...rawText.matchAll(/<outStream>([\s\S]*?)<\/outStream>/g)].map((m) => m[1]);
  const errMatches = [...rawText.matchAll(/<errStream>([\s\S]*?)<\/errStream>/g)].map((m) => m[1]);
  const stdout = outMatches.length > 0 ? outMatches.join("") : rawText.replace(/<[^>]+>/g, "");

  if (data.exception) {
    errLines.push(`${data.exception.fullName || "Exception"}: ${data.exception.message || ""}`.trim());
  }
  if (errMatches.length > 0) {
    errLines.push(errMatches.join(""));
  }

  const stderr = errLines.join("\n").trim();
  return {
    success: stderr.length === 0,
    stdout,
    stderr,
    timeMs: Math.round(performance.now() - startMs),
  };
}

function injectDartStdin(code: string, stdinValue: string): string {
  if (!stdinValue) return code;
  if (!/\bstdin\.(readLineSync|readAsStringSync)\s*\(/.test(code)) return code;

  const lines = stdinValue.replace(/\r\n/g, "\n").split("\n");
  const dartList = lines.map((l) => JSON.stringify(l)).join(", ");
  const patched = code
    .replace(/\bstdin\.readLineSync\s*\([^)]*\)/g, "__afReadLineSync()")
    .replace(/\bstdin\.readAsStringSync\s*\([^)]*\)/g, "__afReadAllSync()");

  const shim = `
final List<String> __afStdinLines = <String>[${dartList}];
int __afStdinIdx = 0;
String? __afReadLineSync() => __afStdinIdx < __afStdinLines.length ? __afStdinLines[__afStdinIdx++] : null;
String __afReadAllSync() => ${JSON.stringify(stdinValue)};
`;
  return `${patched}\n${shim}`;
}

async function runOnGodboltDart(code: string, stdin = "") {
  const startMs = performance.now();
  const res = await fetch("https://godbolt.org/api/compiler/dartdev/compile", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      source: injectDartStdin(code, stdin),
      options: {
        compilerOptions: { executorRequest: true },
        executeParameters: { stdin },
      },
    }),
    signal: AbortSignal.timeout(15000),
  });

  if (!res.ok) {
    throw new Error(`Dart Runner HTTP ${res.status}`);
  }

  const data = (await res.json()) as {
    code?: number;
    stdout?: Array<{ text: string }>;
    stderr?: Array<{ text: string }>;
    buildResult?: {
      code?: number;
      stderr?: Array<{ text: string }>;
    };
  };

  const stdout = (data.stdout || []).map((x) => x.text).join("\n");
  const buildErr = (data.buildResult?.stderr || []).map((x) => x.text).join("\n");
  const runErr = (data.stderr || []).map((x) => x.text).join("\n");
  const stderr = [buildErr, runErr].filter(Boolean).join("\n").trim();
  const ok = (data.code ?? 0) === 0 && (data.buildResult?.code ?? 0) === 0;

  return {
    success: ok,
    stdout,
    stderr: ok ? "" : stderr || "Gagal kompilasi/eksekusi Dart.",
    timeMs: Math.round(performance.now() - startMs),
  };
}

/**
 * Server-side execution proxy for Judge0 CE / Rust exec-gateway (PRD §4.4 & §5).
 * NEVER executes arbitrary user code inside the Next.js server process!
 *
 * Fallback for Rust learning mode: official Rust Playground API (play.rust-lang.org/execute)
 * when JUDGE0_URL and EXEC_GATEWAY_URL are not yet configured.
 */
export async function POST(req: NextRequest) {
  const gatewayUrl = process.env.EXEC_GATEWAY_URL;
  const judge0Url = process.env.JUDGE0_URL;

  const parsed = RunSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Request eksekusi tidak valid." }, { status: 400 });
  }

  const { language, code, stdin = "", tests = [] } = parsed.data;

  // 1. Optional custom Rust Axum exec-gateway
  if (gatewayUrl) {
    try {
      const upstream = await fetch(`${gatewayUrl.replace(/\/$/, "")}/run`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(process.env.EXEC_GATEWAY_TOKEN
            ? { Authorization: `Bearer ${process.env.EXEC_GATEWAY_TOKEN}` }
            : {}),
        },
        body: JSON.stringify({ language, code, stdin, tests }),
        signal: AbortSignal.timeout(12000),
      });
      const data = await upstream.json();
      return NextResponse.json({ configured: true, runner: "exec-gateway", ...data }, { status: upstream.status });
    } catch (err) {
      return NextResponse.json(
        {
          configured: true,
          error: "Gateway eksekusi tidak merespons. Coba lagi nanti.",
          detail: err instanceof Error ? err.message : String(err),
        },
        { status: 502 }
      );
    }
  }

  // 2. Direct Judge0 CE endpoint if configured
  if (judge0Url) {
    try {
      const langId = JUDGE0_LANG_ID[language];
      const headers: Record<string, string> = { "Content-Type": "application/json" };
      if (process.env.JUDGE0_API_KEY) {
        headers["X-Auth-Token"] = process.env.JUDGE0_API_KEY;
      }

      const res = await fetch(
        `${judge0Url.replace(/\/$/, "")}/submissions?base64_encoded=false&wait=true`,
        {
          method: "POST",
          headers,
          body: JSON.stringify({
            source_code: code,
            language_id: langId,
            stdin,
            cpu_time_limit: 5,
            memory_limit: 128000,
          }),
          signal: AbortSignal.timeout(12000),
        }
      );
      const data = await res.json();
      return NextResponse.json({
        configured: true,
        runner: "judge0",
        stdout: data.stdout || "",
        stderr: data.stderr || data.compile_output || data.message || "",
        tip: language === "rust" ? getRustErrorTip(data.stderr || data.compile_output || "") : null,
        status: data.status?.description || "Done",
        timeMs: data.time ? Math.round(Number(data.time) * 1000) : null,
        passed: data.status?.id === 3,
      });
    } catch (err) {
      return NextResponse.json(
        {
          configured: true,
          error: "Judge0 tidak dapat dijangkau.",
          detail: err instanceof Error ? err.message : String(err),
        },
        { status: 502 }
      );
    }
  }

  // 3. Learning-mode fallback for Rust using official Rust Playground API (real rustc!)
  if (language === "rust") {
    try {
      const hasStdinTests = tests.length > 0;
      const runTests = hasStdinTests ? tests.slice(0, 6) : [];

      if (runTests.length === 0) {
        const result = await runOnRustPlayground(code, stdin);
        return NextResponse.json({
          configured: true,
          runner: "rust-playground",
          stdout: result.stdout,
          stderr: result.success ? "" : result.stderr,
          compilerLog: result.success ? result.stderr : "",
          tip: result.success ? null : getRustErrorTip(result.stderr),
          timeMs: result.timeMs,
          passed: result.success,
          results: [],
        });
      }

      // Run each test case against real rustc (parallelized with small cap)
      const results = [];
      let firstStdout = "";
      let firstStderr = "";
      let totalTime = 0;

      for (const tc of runTests) {
        const tcStdin = tc.stdin ?? tc.input ?? stdin;
        const expected = (tc.expect ?? tc.expected ?? "").trim();
        const r = await runOnRustPlayground(code, tcStdin);
        totalTime += r.timeMs;

        if (!firstStdout && r.stdout) firstStdout = r.stdout;
        if (!r.success) {
          firstStderr = r.stderr;
          results.push({
            name: tc.name,
            hidden: Boolean(tc.hidden),
            passed: false,
            message: tc.hidden ? "Gagal kompilasi/eksekusi pada tes tersembunyi." : "Gagal kompilasi atau panic saat dijalankan.",
          });
          // Don't keep hitting playground if compile failed
          if (r.stderr.includes("error[E") || r.stderr.includes("error: could not compile")) {
            break;
          }
          continue;
        }

        const actual = r.stdout.trim();
        const ok = expected ? actual === expected : true;
        results.push({
          name: tc.name,
          hidden: Boolean(tc.hidden),
          passed: ok,
          message: ok
            ? "Sesuai ekspektasi."
            : tc.hidden
            ? "Tes tersembunyi gagal (cek edge case)."
            : `Hasil: ${JSON.stringify(actual)} | Diharapkan: ${JSON.stringify(expected)}`,
        });
      }

      const allPassed = results.length > 0 && results.every((x) => x.passed) && !firstStderr;
      return NextResponse.json({
        configured: true,
        runner: "rust-playground",
        stdout: firstStdout,
        stderr: firstStderr,
        tip: firstStderr ? getRustErrorTip(firstStderr) : null,
        timeMs: totalTime,
        passed: allPassed,
        results,
      });
    } catch (err) {
      return NextResponse.json(
        {
          configured: false,
          message:
            "Rust Playground sedang tidak dapat dijangkau dan JUDGE0_URL belum dikonfigurasi. " +
            "Silakan coba lagi sebentar atau jalankan lokal dengan `cargo run`.",
          detail: err instanceof Error ? err.message : String(err),
        },
        { status: 502 }
      );
    }
  }

  // 4. Learning-mode free official fallback for Kotlin (JetBrains API) & Dart (Compiler Explorer Dart 3)
  if (language === "kotlin" || language === "dart") {
    const runnerName = language === "kotlin" ? "kotlin-playground" : "dart-compiler-explorer";
    const execFn = language === "kotlin" ? runOnKotlinPlayground : runOnGodboltDart;
    try {
      const runTests = tests.length > 0 ? tests.slice(0, 6) : [];

      if (runTests.length === 0) {
        const result = await execFn(code, stdin);
        return NextResponse.json({
          configured: true,
          runner: runnerName,
          stdout: result.stdout,
          stderr: result.success ? "" : result.stderr,
          timeMs: result.timeMs,
          passed: result.success,
          results: [],
        });
      }

      const results = [];
      let firstStdout = "";
      let firstStderr = "";
      let totalTime = 0;

      for (const tc of runTests) {
        const tcStdin = tc.stdin ?? tc.input ?? stdin;
        const expected = (tc.expect ?? tc.expected ?? "").trim();
        const r = await execFn(code, tcStdin);
        totalTime += r.timeMs;

        if (!firstStdout && r.stdout) firstStdout = r.stdout;
        if (!r.success) {
          firstStderr = r.stderr;
          results.push({
            name: tc.name,
            hidden: Boolean(tc.hidden),
            passed: false,
            message: tc.hidden
              ? "Gagal kompilasi/eksekusi pada tes tersembunyi."
              : "Gagal kompilasi atau error saat dijalankan.",
          });
          break;
        }

        const actual = r.stdout.trim();
        const ok = expected ? actual === expected : true;
        results.push({
          name: tc.name,
          hidden: Boolean(tc.hidden),
          passed: ok,
          message: ok
            ? "Sesuai ekspektasi."
            : tc.hidden
            ? "Tes tersembunyi gagal (cek edge case)."
            : `Hasil: ${JSON.stringify(actual)} | Diharapkan: ${JSON.stringify(expected)}`,
        });
      }

      const allPassed = results.length > 0 && results.every((x) => x.passed) && !firstStderr;
      return NextResponse.json({
        configured: true,
        runner: runnerName,
        stdout: firstStdout,
        stderr: firstStderr,
        timeMs: totalTime,
        passed: allPassed,
        results,
      });
    } catch (err) {
      return NextResponse.json(
        {
          configured: false,
          message:
            `Runner gratis ${language.toUpperCase()} sedang sibuk/tidak dapat dijangkau. ` +
            `Silakan coba lagi sebentar atau jalankan di playground resmi.`,
          detail: err instanceof Error ? err.message : String(err),
        },
        { status: 502 }
      );
    }
  }

  return NextResponse.json(
    { configured: false, message: `Bahasa ${language} belum didukung.` },
    { status: 501 }
  );
}
