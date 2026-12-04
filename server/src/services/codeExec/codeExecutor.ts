import { env } from '../../config/env';

export type SupportedLanguage = 'java' | 'python' | 'c' | 'cpp' | 'javascript';

interface LanguageRuntime {
  language: string;
  version: string;
  fileName: string;
}

const RUNTIME_MAP: Record<SupportedLanguage, LanguageRuntime> = {
  python: { language: 'python', version: '3.10.0', fileName: 'main.py' },
  javascript: { language: 'javascript', version: '18.15.0', fileName: 'main.js' },
  java: { language: 'java', version: '15.0.2', fileName: 'Main.java' },
  c: { language: 'c', version: '10.2.0', fileName: 'main.c' },
  cpp: { language: 'c++', version: '10.2.0', fileName: 'main.cpp' },
};

export interface ExecutionResult {
  status: 'accepted' | 'wrong_answer' | 'compile_error' | 'runtime_error' | 'time_limit' | 'sandbox_unavailable';
  stdout: string;
  stderr: string;
  compileOutput?: string;
  executionTimeMs: number;
}

export async function executeInSandbox(params: {
  language: SupportedLanguage;
  code: string;
  stdin: string;
  timeLimitMs?: number;
}): Promise<ExecutionResult> {
  const runtime = RUNTIME_MAP[params.language];
  const start = Date.now();

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), Math.max(params.timeLimitMs || 3000, 5000));

    const response = await fetch(env.PISTON_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        language: runtime.language,
        version: runtime.version,
        files: [{ name: runtime.fileName, content: params.code }],
        stdin: params.stdin,
        run_timeout: params.timeLimitMs || 3000,
      }),
    });

    clearTimeout(timeout);
    const elapsed = Date.now() - start;

    if (!response.ok) {
      return {
        status: 'sandbox_unavailable',
        stdout: '',
        stderr: `External sandbox returned HTTP ${response.status}. Untrusted code is not executed on the main server.`,
        executionTimeMs: elapsed,
      };
    }

    const data = (await response.json()) as {
      compile?: { code: number; stdout: string; stderr: string; output: string };
      run?: { code: number; stdout: string; stderr: string; output: string; signal?: string };
    };

    if (data.compile && data.compile.code !== 0) {
      return {
        status: 'compile_error',
        stdout: data.compile.stdout || '',
        stderr: data.compile.stderr || data.compile.output || 'Compilation failed',
        compileOutput: data.compile.output,
        executionTimeMs: elapsed,
      };
    }

    if (data.run?.signal === 'SIGKILL') {
      return {
        status: 'time_limit',
        stdout: data.run.stdout || '',
        stderr: 'Time Limit Exceeded',
        executionTimeMs: elapsed,
      };
    }

    if (data.run && data.run.code !== 0) {
      return {
        status: 'runtime_error',
        stdout: data.run.stdout || '',
        stderr: data.run.stderr || data.run.output || 'Runtime Error',
        executionTimeMs: elapsed,
      };
    }

    return {
      status: 'accepted',
      stdout: (data.run?.stdout || '').trim(),
      stderr: data.run?.stderr || '',
      executionTimeMs: elapsed,
    };
  } catch (err) {
    return {
      status: 'sandbox_unavailable',
      stdout: '',
      stderr: `Sandbox execution unavailable (${err instanceof Error ? err.message : 'network error'}). For security, untrusted code is never executed directly inside the Node.js server.`,
      executionTimeMs: Date.now() - start,
    };
  }
}
