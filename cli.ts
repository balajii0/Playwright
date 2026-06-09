// agent-factory-cli · main dispatch

import * as fs from 'fs';
import * as http from 'http';
import * as path from 'path';
import { log } from './core/log';
import { runRca } from './agents/rca/rca.agent';
import { runFlaky } from './agents/flaky/flaky.agent';
import { runHeal } from './agents/heal/heal.agent';

const VERSION = require('./package.json').version as string;

const HELP = `agent-factory-cli v${VERSION} — Three AI agents for Playwright (RCA · Flaky · Heal)

Commands:
  rca    [results.json]                  Root-cause analyse failures.
  flaky  [runsDir]                       Detect flaky tests over N runs.
  heal   [--report p] [--apply] [--pom]  Self-heal a broken locator.
  triage [results.json] [runsDir]        Run all three.
  ui     [port]                          Serve the dashboard (default :4321).
  help                                   This.
  version                                Print version.

Options:
  --file-bugs              RCA: print Jira draft for product bugs.
  --jira-project KEY       Default Jira project key (env JIRA_PROJECT_KEY).
  --apply                  Heal: write the patch to the Page Object file.
  --pom PATH               Heal: which Page Object to patch.
  --report PATH            Heal: report path (default $PW_REPORT_PATH).

Env vars:
  LLM_MODE       live | mock
  LLM_BASE_URL   default https://api.groq.com/openai/v1
  LLM_API_KEY    your provider key
  LLM_MODEL      e.g. llama-3.3-70b-versatile, deepseek-chat, qwen2.5-coder:7b

More: https://qamasterclass.vercel.app/claudeCodeForQA-Part4`;

interface ParsedArgs {
  cmd: string;
  positional: string[];
  flags: Map<string, string | true>;
}

function parseArgs(argv: string[]): ParsedArgs {
  const cmd = argv[0] ?? 'help';
  const rest = argv.slice(1);
  const positional: string[] = [];
  const flags = new Map<string, string | true>();
  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = rest[i + 1];
      if (next && !next.startsWith('--')) {
        flags.set(key, next);
        i++;
      } else {
        flags.set(key, true);
      }
    } else {
      positional.push(a);
    }
  }
  return { cmd, positional, flags };
}

async function main(): Promise<void> {
  const { cmd, positional, flags } = parseArgs(process.argv.slice(2));

  if (cmd === 'help' || cmd === '--help' || cmd === '-h') {
    console.log(HELP);
    return;
  }
  if (cmd === 'version' || cmd === '--version' || cmd === '-v') {
    console.log(VERSION);
    return;
  }

  const defaultReport = process.env.PW_REPORT_PATH ?? './test-results/results.json';

  try {
    if (cmd === 'rca') {
      const reportPath = positional[0] ?? defaultReport;
      await runRca(reportPath, {
        fileBugs: !!flags.get('file-bugs'),
        jiraProject: (flags.get('jira-project') as string) ?? process.env.JIRA_PROJECT_KEY,
      });
      return;
    }
    if (cmd === 'flaky') {
      const dir = positional[0] ?? './runs';
      await runFlaky(dir);
      return;
    }
    if (cmd === 'heal') {
      const reportPath = (flags.get('report') as string) ?? positional[0] ?? defaultReport;
      await runHeal(reportPath, {
        apply: !!flags.get('apply'),
        pomFile: flags.get('pom') as string | undefined,
      });
      return;
    }
    if (cmd === 'triage') {
      const reportPath = positional[0] ?? defaultReport;
      const runsDir = positional[1] ?? './runs';
      log.header('Triage · RCA → Heal → Flaky');
      const rcaRows = await runRca(reportPath, {
        fileBugs: !!flags.get('file-bugs'),
        jiraProject: (flags.get('jira-project') as string) ?? process.env.JIRA_PROJECT_KEY,
      });
      const hadLocator = rcaRows.some((r) => r.verdict.routeTo === 'heal');
      if (hadLocator) {
        await runHeal(reportPath, {
          apply: !!flags.get('apply'),
          pomFile: flags.get('pom') as string | undefined,
        });
      }
      if (fs.existsSync(runsDir)) {
        await runFlaky(runsDir);
      } else {
        log.info(`Skipping flaky · no run history at ${runsDir}`);
      }
      log.header('Triage done');
      return;
    }
    if (cmd === 'ui') {
      const port = parseInt((positional[0] as string) ?? '4321', 10);
      serveUi(port);
      return;
    }
    console.log(`Unknown command: ${cmd}\n\n${HELP}`);
    process.exit(1);
  } catch (e) {
    log.err(String((e as Error).message ?? e));
    process.exit(1);
  }
}

function serveUi(port: number): void {
  const uiDir = path.resolve(__dirname, 'ui');
  const server = http.createServer((req, res) => {
    const url = req.url ?? '/';
    const filePath =
      url === '/' || url === '/index.html'
        ? path.join(uiDir, 'index.html')
        : path.join(uiDir, url.replace(/^\//, ''));
    if (!filePath.startsWith(uiDir) || !fs.existsSync(filePath)) {
      res.writeHead(404).end('not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    const mime: Record<string, string> = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css',
      '.js': 'text/javascript',
      '.json': 'application/json',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
    };
    res.writeHead(200, { 'Content-Type': mime[ext] ?? 'text/plain' });
    res.end(fs.readFileSync(filePath));
  });
  server.listen(port, () => {
    log.ok(`UI dashboard · http://localhost:${port}`);
  });
}

main();
