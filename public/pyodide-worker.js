/* eslint-disable no-restricted-globals */
// Real Pyodide Web Worker for ArchForge (PRD §4.3 & §5)
// Executes Python completely client-side inside an isolated Web Worker.
// Terminated from the main thread after timeoutMs (no COOP/COEP required).

const PYODIDE_BASE_URL = "https://cdn.jsdelivr.net/pyodide/v0.27.5/full/";
let pyodideReadyPromise = null;
let pyodideInstance = null;

async function ensurePyodide() {
  if (pyodideInstance) return pyodideInstance;
  if (!pyodideReadyPromise) {
    pyodideReadyPromise = (async () => {
      self.postMessage({ type: "status", status: "loading", message: "Memuat runtime Python (Pyodide WASM)..." });
      importScripts(PYODIDE_BASE_URL + "pyodide.js");
      const instance = await self.loadPyodide({ indexURL: PYODIDE_BASE_URL });
      pyodideInstance = instance;
      self.postMessage({ type: "status", status: "ready", message: "Python 3 siap digunakan." });
      return instance;
    })();
  }
  return pyodideReadyPromise;
}

const BEGINNER_TIPS = {
  SyntaxError: "Periksa tanda titik dua (:), kurung tutup (), tanda kutip, atau koma yang mungkin kurang.",
  IndentationError: "Python sangat sensitif spasi. Pastikan blok di dalam def/if/for/while menjorok konsisten 4 spasi.",
  NameError: "Ada nama variabel atau fungsi yang belum didefinisikan (atau salah ketik huruf besar/kecil).",
  TypeError: "Tipe data tidak cocok (misalnya menggabung str dan int tanpa str()/int(), atau jumlah argumen fungsi salah).",
  IndexError: "Indeks melebihi panjang list/string. Ingat indeks terakhir selalu len(data) - 1.",
  KeyError: "Key tidak ditemukan di dict. Gunakan .get(key, default) agar lebih aman.",
  ZeroDivisionError: "Terjadi pembagian dengan angka nol. Tambahkan pengecekan if pembagi == 0.",
  RecursionError: "Fungsi memanggil dirinya sendiri terlalu dalam. Pastikan ada base case yang menghentikan rekursi.",
};

self.onmessage = async (event) => {
  const { id, type, code, stdin = "", tests = [] } = event.data || {};

  if (type === "preload") {
    try {
      await ensurePyodide();
    } catch (err) {
      self.postMessage({
        type: "status",
        status: "error",
        message: "Gagal memuat Pyodide: " + (err && err.message ? err.message : String(err)),
      });
    }
    return;
  }

  if (type !== "run") return;

  const startMs = performance.now();

  try {
    const py = await ensurePyodide();

    py.globals.set("__af_code", code);
    py.globals.set("__af_stdin", stdin);
    py.globals.set("__af_tests_json", JSON.stringify(tests || []));

    const rawResult = await py.runPythonAsync(`
import sys, io, json, traceback, builtins

_af_stdout = io.StringIO()
_af_stderr = io.StringIO()
_af_old_stdout, _af_old_stderr, _af_old_input = sys.stdout, sys.stderr, builtins.input
_af_lines = __af_stdin.splitlines()
_af_line_idx = 0

def _af_mock_input(prompt=""):
    global _af_line_idx
    if prompt:
        _af_stdout.write(str(prompt))
    if _af_line_idx < len(_af_lines):
        val = _af_lines[_af_line_idx]
        _af_line_idx += 1
        return val
    return ""

sys.stdout = _af_stdout
sys.stderr = _af_stderr
builtins.input = _af_mock_input

_af_ns = {}
_af_results = []
_af_error_type = None
_af_error_msg = None

try:
    exec(compile(__af_code, "<main.py>", "exec"), _af_ns)
    _af_tests = json.loads(__af_tests_json)
    for t in _af_tests:
        name = t.get("name", "tes")
        hidden = bool(t.get("hidden", False))
        setup = t.get("setup") or ""
        call = t.get("call") or ""
        expect = t.get("expect")
        if not call:
            continue
        test_ns = dict(_af_ns)
        try:
            if setup:
                exec(compile(setup, "<test-setup>", "exec"), test_ns)
            if isinstance(expect, str) and expect.startswith("!"):
                exc_name = expect[1:].strip()
                raised = None
                try:
                    actual_val = eval(call, test_ns)
                except Exception as exc:
                    raised = type(exc).__name__
                if raised == exc_name:
                    _af_results.append({
                        "name": name,
                        "hidden": hidden,
                        "passed": True,
                        "message": f"Berhasil melempar {exc_name} sesuai ekspektasi."
                    })
                else:
                    _af_results.append({
                        "name": name,
                        "hidden": hidden,
                        "passed": False,
                        "message": f"Diharapkan error {exc_name}, tetapi dapat {raised or 'nilai tanpa error'}."
                    })
            else:
                actual_val = eval(call, test_ns)
                expected_val = eval(expect, {"__builtins__": __builtins__}) if isinstance(expect, str) else expect
                ok = (actual_val == expected_val)
                if isinstance(actual_val, float) and isinstance(expected_val, (int, float)):
                    ok = abs(actual_val - expected_val) < 1e-6
                _af_results.append({
                    "name": name,
                    "hidden": hidden,
                    "passed": ok,
                    "message": (
                        "Sesuai ekspektasi."
                        if ok
                        else (
                            "Tes tersembunyi gagal (cek edge case)."
                            if hidden
                            else f"Hasil: {repr(actual_val)} | Diharapkan: {repr(expected_val)}"
                        )
                    ),
                })
        except Exception as tex:
            _af_results.append({
                "name": name,
                "hidden": hidden,
                "passed": False,
                "message": f"{type(tex).__name__}: {tex}" if not hidden else f"Tes tersembunyi error ({type(tex).__name__}).",
            })
except Exception as e:
    _af_error_type = type(e).__name__
    _af_error_msg = traceback.format_exc(limit=4)
finally:
    sys.stdout = _af_old_stdout
    sys.stderr = _af_old_stderr
    builtins.input = _af_old_input

json.dumps({
    "stdout": _af_stdout.getvalue(),
    "stderr": _af_stderr.getvalue(),
    "errorType": _af_error_type,
    "error": _af_error_msg,
    "results": _af_results,
})
`);

    const parsed = JSON.parse(rawResult);
    const timeMs = Math.round(performance.now() - startMs);
    const tip = parsed.errorType && BEGINNER_TIPS[parsed.errorType] ? BEGINNER_TIPS[parsed.errorType] : null;

    self.postMessage({
      id,
      type: "result",
      stdout: parsed.stdout || "",
      stderr: parsed.stderr || parsed.error || "",
      tip,
      results: parsed.results || [],
      passed:
        !parsed.error &&
        (parsed.results.length === 0 || parsed.results.every((r) => r.passed)),
      timeMs,
    });
  } catch (err) {
    const timeMs = Math.round(performance.now() - startMs);
    self.postMessage({
      id,
      type: "result",
      stdout: "",
      stderr: err && err.message ? err.message : String(err),
      tip: "Pastikan koneksi internet aktif untuk memuat runtime Python (Pyodide) dari CDN.",
      results: [],
      passed: false,
      timeMs,
    });
  }
};
