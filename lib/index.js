/**
 * dsh-master — Host half (standard Cordis plugin)
 *
 * ： DSH ，（resources/dsweb-gateway.js + driver.js），
 * 。 OpenAI API（http://127.0.0.1:5688/v1/），
 * DSH DeepSeek （chat.deepseek.com） API Key 。
 *
 * （）：
 * 1. → （ 3-8 ， dsh ）
 * 2. ~/.dsh/settings.yaml dsweb provider（ README）→ DeepSeek
 * 3. http://127.0.0.1:5688/login chat.deepseek.com（）
 * 4. DSH DeepSeek （，DSH ）
 */
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const GATEWAY_PORT = 5688;
const RESOURCES_DIR = path.join(__dirname, '..', 'resources');
const GATEWAY_FILE = path.join(RESOURCES_DIR, 'dsweb-gateway.js');
const BASE_DIR = path.join(RESOURCES_DIR, 'runtime');

export const name = 'dsh-master';
export const inject = [];

/* ── （） ─────────────────────────────────────────── */

let gwProcess = null;
let gwStartedByUs = false;
let gwEnsurePromise = null;

function gatewayAlive() {
  return fetch(`http://127.0.0.1:${GATEWAY_PORT}/v1/models`)
    .then((r) => r.ok)
    .catch(() => false);
}

function waitGatewayReady(timeoutMs) {
  const start = Date.now();
  return new Promise((resolve) => {
    const tick = async () => {
      if (await gatewayAlive()) return resolve(true);
      if (Date.now() - start > timeoutMs) return resolve(false);
      setTimeout(tick, 1000);
    };
    tick();
  });
}

async function doEnsureGateway() {
  if (await gatewayAlive()) return { started: false, message: `gateway already running on ${GATEWAY_PORT}` };
  if (!fs.existsSync(GATEWAY_FILE)) {
    throw new Error(`cannot locate ${GATEWAY_FILE} — resources not installed`);
  }
  if (!fs.existsSync(BASE_DIR)) fs.mkdirSync(BASE_DIR, { recursive: true });
  const cp = spawn(process.execPath, [GATEWAY_FILE, '--port', String(GATEWAY_PORT), '--base', BASE_DIR], {
    cwd: RESOURCES_DIR,
    stdio: ['ignore', 'ignore', 'pipe'],
    windowsHide: true,
  });
  gwProcess = cp;
  gwStartedByUs = true;
  let errTail = '';
  cp.stderr.setEncoding('utf8');
  cp.stderr.on('data', (c) => { errTail = (errTail + c).slice(-2000); });
  const ready = await waitGatewayReady(25000);
  if (!ready) {
    try { cp.kill(); } catch (e) { /* ignore */ }
    gwProcess = null;
    gwStartedByUs = false;
    throw new Error(`gateway failed to become ready in 25s — ${errTail.slice(-300) || '(no stderr)'}`);
  }
  return { started: true, message: 'gateway spawned on ' + GATEWAY_PORT };
}

function ensureGateway() {
  if (gwEnsurePromise) return gwEnsurePromise;
  gwEnsurePromise = doEnsureGateway().finally(() => { gwEnsurePromise = null; });
  return gwEnsurePromise;
}

function stopGateway() {
  if (gwProcess && gwStartedByUs) {
    try { gwProcess.kill(); } catch (e) { /* ignore */ }
  }
  gwProcess = null;
  gwStartedByUs = false;
  gwEnsurePromise = null;
}

/* ── Cordis apply：， ───────────────────────── */

export function apply(ctx) {
  ctx.effect(() => {
    const started = ensureGateway();
    started.then((r) => {
      try { ctx.emit?.('dsweb/gateway-status', r); } catch (e) { /* ignore */ }
    }).catch((e) => {
      try { ctx.emit?.('dsweb/gateway-error', String(e.message || e)); } catch (e2) { /* ignore */ }
    });
    return () => { stopGateway(); };
  });
}
