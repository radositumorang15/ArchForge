import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const RunSchema = z.object({
  language: z.enum(["rust", "python", "kotlin", "dart"]),
  code: z.string().min(1).max(60000),
  stdin: z.string().max(10000).optional(),
});

const JUDGE0_LANG_ID: Record<string, number> = {
  rust: 73,
  python: 71,
  kotlin: 78,
  dart: 90,
};

/**
 * Server-side execution proxy for Judge0 CE / Rust exec-gateway (PRD §4.4 & §5).
 * NEVER executes arbitrary user code inside the Next.js server process!
 */
export async function POST(req: NextRequest) {
  const gatewayUrl = process.env.EXEC_GATEWAY_URL;
  const judge0Url = process.env.JUDGE0_URL;

  const parsed = RunSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Request eksekusi tidak valid." }, { status: 400 });
  }

  const { language, code, stdin = "" } = parsed.data;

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
        body: JSON.stringify({ language, code, stdin }),
        signal: AbortSignal.timeout(10000),
      });
      const data = await upstream.json();
      return NextResponse.json({ configured: true, ...data }, { status: upstream.status });
    } catch (err) {
      return NextResponse.json(
        {
          configured: true,
          error: "Gateway eksekusi tidak merespons. Coba lagi atau jalankan lokal.",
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
        stdout: data.stdout || "",
        stderr: data.stderr || data.compile_output || data.message || "",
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

  // 3. Honest response when no external sandbox VPS is configured
  return NextResponse.json(
    {
      configured: false,
      message:
        `Runner server untuk ${language.toUpperCase()} (Judge0 / exec-gateway) belum dikonfigurasi pada environment ini. ` +
        `Tambahkan JUDGE0_URL atau EXEC_GATEWAY_URL di .env.local untuk mengaktifkan kompilasi server, ` +
        `atau gunakan latihan Python yang berjalan langsung di browser (Pyodide).`,
    },
    { status: 501 }
  );
}
