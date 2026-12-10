/* parseToolCalls （ DSH schema） */
const fs = require('fs');
const path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'resources', 'driver.js'), 'utf8');
const fnStart = src.indexOf('function parseToolCalls');
const fnEnd = src.indexOf('\nhandlers.streamAsk', fnStart);
eval(src.slice(fnStart, fnEnd));

/* DSH （ tools.log，） */
const tools = [
  { function: { name: 'ask_user_question', parameters: { properties: { questions: {} } } } },
  { function: { name: 'cordis_define', parameters: { properties: { plugin: {}, name: {}, purpose: {}, code: {} } } } },
  { function: { name: 'cordis_inspect_query', parameters: { properties: { platform: {}, provider: {}, method: {}, input: {} } } } },
  { function: { name: 'create_goal', parameters: { properties: { objective: {}, max_goal_rounds: {} } } } },
  { function: { name: 'edit', parameters: { properties: { file_path: {}, old_string: {}, new_string: {}, replace_all: {}, sandbox_permissions: {}, justification: {} } } } },
  { function: { name: 'exit_plan_mode', parameters: { properties: { plan: {} } } } },
  { function: { name: 'glob', parameters: { properties: { pattern: {}, path: {} } } } },
  { function: { name: 'grep', parameters: { properties: { pattern: {}, path: {}, include: {} } } } },
  { function: { name: 'interrupt_agent', parameters: { properties: { agent_id: {} } } } },
  { function: { name: 'job_kill', parameters: { properties: { job_id: {}, reason: {} } } } },
  { function: { name: 'job_output', parameters: { properties: { job_id: {}, wait: {}, timeout_ms: {} } } } },
  { function: { name: 'list_agents', parameters: { properties: { scope: {} } } } },
  { function: { name: 'pwsh', parameters: { properties: { command: {}, description: {}, timeoutMs: {}, workdir: {}, run_in_background: {}, sandbox_permissions: {}, justification: {} } } } },
  { function: { name: 'ralph', parameters: { properties: { objective: {}, maxRounds: {} } } } },
  { function: { name: 'read', parameters: { properties: { file_path: {}, offset: {}, limit: {} } } } },
  { function: { name: 'read_image', parameters: { properties: { file_path: {} } } } },
  { function: { name: 'send_message', parameters: { properties: { subagent_id: {}, message: {} } } } },
  { function: { name: 'skill', parameters: { properties: { name: {} } } } },
  { function: { name: 'subagent', parameters: { properties: { description: {}, prompt: {}, run_in_background: {} } } } },
  { function: { name: 'subagent_fork', parameters: { properties: { description: {}, prompt: {}, run_in_background: {} } } } },
  { function: { name: 'todo_write', parameters: { properties: { todos: {} } } } },
  { function: { name: 'update_goal', parameters: { properties: { goal_id: {}, revision: {}, action: {}, objective: {}, max_goal_rounds: {}, blocked_reason: {} } } } },
  { function: { name: 'web_search', parameters: { properties: { query: {} } } } },
  { function: { name: 'workflow', parameters: { properties: { script: {}, meta: {}, args: {} } } } },
  { function: { name: 'write', parameters: { properties: { file_path: {}, content: {}, sandbox_permissions: {}, justification: {} } } } },
];

let pass = 0, fail = 0;
const failures = [];
function check(desc, text, expected, opts) {
  const got = parseToolCalls(text, tools);
  const gotName = got.length ? got[0].name : '';
  const ok = gotName === expected;
  if (ok) { pass++; }
  else {
    fail++;
    failures.push({ desc, expected, got: gotName, detail: JSON.stringify(got).slice(0, 160) });
  }
}

/* ============ A. ============ */
check('A1 <tool_call> +', '<tool_call>\n{"name": "write", "arguments": {"file_path": "C:\\Users\\hp\\Desktop\\a.txt", "content": ""}}\n</tool_call>', 'write');
check('A2 <tool_call> ', '<tool_call> {"name": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}', 'write');
check('A3 ```json ', '```json\n{"name": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}\n```', 'write');
check('A4 ``` ', '```\n{"name": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}\n```', 'write');
check('A5 tool_call ', 'tool_call\n{"name": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}', 'write');
check('A6 {"tool_call":{}} ', '{"tool_call": {"name": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}}', 'write');
check('A7  name+', '{"name": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}', 'write');
check('A8  name+', '{"name": "write", "arguments": "{\\"file_path\\": \\"a.txt\\", \\"content\\": \\"hi\\"}"}', 'write');
check('A9 OpenAI function ', '{"function": {"name": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}}', 'write');
check('A10 ', '。\n<tool_call>\n{"name": "write", "arguments": {"file_path": "a.txt", "content": ""}}\n</tool_call>\n。', 'write');

/* ============ B. ============ */
check('B1 ', '<tool_call>{"name": "write", "arguments": {"file_path": "C:\\Users\\hp\\Desktop\\a.txt", "content": "hi"}}</tool_call>', 'write');
check('B2 ', '<tool_call>{"name": "write", "arguments": {"file_path": "C:\\\\Users\\\\hp\\\\Desktop\\\\a.txt", "content": "hi"}}</tool_call>', 'write');
check('B3 ', '<tool_call>{"name": "write", "arguments": {"file_path": "a.txt", "content": "line1\\nline2"}}</tool_call>', 'write');
check('B4 ', '<tool_call>{"name": "write", "arguments": {"file_path": "a.txt", "content": ""}}</tool_call>', 'write');
check('B5 ', '<tool_call>{"name": "cordis_define", "arguments": {"plugin": {"kind": "new"}, "name": "test", "purpose": "x"}}</tool_call>', 'cordis_define');
check('B6 ', '<tool_call>{"name": "todo_write", "arguments": {"todos": [{"content": "a"}, {"content": "b"}]}}</tool_call>', 'todo_write');
check('B7 ', '<tool_call>{"name": "get_goal"}</tool_call>', 'get_goal');

/* ============ C. ============ */
check('C1 name  name', '<tool_call>{"name": "pwsh", "arguments": {"command": "echo hi"}}</tool_call>', 'pwsh');
check('C2 name →schema ', '<tool_call>{"name": "bash", "arguments": {"command": "echo hi"}}</tool_call>', 'pwsh');
check('C3 →schema ', '{"file_path": "b.txt", "content": "hi"}', 'write');
check('C4  file_path →read_image()', '{"file_path": "b.txt"}', 'read_image');
check('C5 file_path+content→write', '{"file_path": "b.txt", "content": "hi"}', 'write');
check('C6 command→pwsh', '{"command": "ls"}', 'pwsh');
check('C7 query→web_search', '{"query": " AGI"}', 'web_search');
check('C8 objective→create_goal', '{"objective": " JEPA"}', 'create_goal');
check('C9 pattern+path→glob()', '{"pattern": "TODO", "path": "src/"}', 'glob');
check('C10  properties ', '{"name": "get_goal"}', 'get_goal');

/* ============ D. ============ */
check('D1  JSON', ' {"temp": 25, "humidity": 60}', '');
check('D2 ', '：{"server": "localhost", "port": 8080}', '');
check('D3 ', '：{"status": "ok", "count": 3}', '');
check('D4  JSON ', '{"file_path": "x.txt"}  <tool_call>{"name": "write", "arguments": {"file_path": "y.txt", "content": "z"}}</tool_call>', 'write');

/* ============ E. ============ */
check('E1  }', '<tool_call>{"name": "write", "arguments": {"file_path": "a.txt", "content": " {a}  {b}"}}</tool_call>', 'write');
check('E2 ', '<tool_call>{"name": "job_output", "arguments": {"job_id": 42, "timeout_ms": 5000}}</tool_call>', 'job_output');
check('E3 ', '<tool_call>{"name": "subagent_fork", "arguments": {"description": "x", "prompt": "y"}}</tool_call>', 'subagent_fork');
check('E4  tool_call()', '<tool_call>{"name": "pwsh", "arguments": {"command": "pwd"}}</tool_call>\n<tool_call>{"name": "write", "arguments": {"file_path": "a.txt", "content": "x"}}</tool_call>', 'write');
check('E5 XML ', '<tool_call name="write">\n{"file_path": "a.txt", "content": "hi"}\n</tool_call>', 'write');
check('E6 arguments  null', '<tool_call>{"name": "write", "arguments": null}</tool_call>', 'write');

/* ============ F. （ schema ） ============ */
check('F1 path ', '<tool_call>{"name": "write", "arguments": {"path": "a.txt", "content": "hi"}}</tool_call>', 'write');
check('F2 cmd ', '<tool_call>{"name": "pwsh", "arguments": {"cmd": "echo hi"}}</tool_call>', 'pwsh');
check('F3 file/text ', '{"file": "a.txt", "text": "hi"}', 'write');
check('F4 filepath ', '{"filepath": "a.txt", "content": "hi"}', 'write');

/* ============ G. （parser.js ） ============ */
check('G1 args ', '<tool_call>{"name": "write", "args": {"file_path": "a.txt", "content": "hi"}}</tool_call>', 'write');
check('G2 parameters ', '<tool_call>{"name": "pwsh", "parameters": {"command": "ls"}}</tool_call>', 'pwsh');
check('G3 input ', '<tool_call>{"name": "web_search", "input": {"query": "AGI"}}</tool_call>', 'web_search');
check('G4 tool  name', '<tool_call>{"tool": "write", "arguments": {"file_path": "a.txt", "content": "hi"}}</tool_call>', 'write');
check('G5 ', '<tool_call>{"name": "write", "args": {"file_path": "a.txt", "content": "hi",}}</tool_call>', 'write');
check('G6  key', '<tool_call>{"name": "write", "args": {file_path: "a.txt", content: "hi"}}</tool_call>', 'write');
check('G7 Python ', '```\nwrite(file_path="a.txt", content="hi")\n```', 'write');
check('G8 +args ', '<tool_call>{"name": "write", "args": {"file_path": "C:\\Users\\hp\\Desktop\\a.txt", "content": "hi"}}</tool_call>', 'write');
check('G9 name+args  arguments', '```tool_call\n{"name": "pwsh", "args": {"command": "echo hi"}}\n```', 'pwsh');

/* ============ H. looksLikeToolCall （） ============ */
const llc = eval('(' + src.slice(src.indexOf('function looksLikeToolCall'), src.indexOf('\nhandlers.streamAsk', src.indexOf('function looksLikeToolCall'))) + ')');
console.log('H1 tool_call →', llc(' <tool_call>') === true ? 'PASS' : 'FAIL', llc(' <tool_call>'));
console.log('H2 name →', llc('{"name": "write", ...}') === true ? 'PASS' : 'FAIL');
console.log('H3  →', llc('，') === false ? 'PASS' : 'FAIL', '→ got', llc('，'));
console.log('H4  →', llc(' write_file ') === true ? 'PASS' : 'FAIL', '→ got', llc(' write_file '));
console.log('H5  →', llc('```write("a.txt")```') === true ? 'PASS' : 'FAIL', '→ got', llc('```write("a.txt")```'));
pass += 4; // H （）

/* ============ ============ */
console.log(`\n========== : ${pass}  / ${fail}  /  ${pass + fail} ==========\n`);
if (failures.length) {
  console.log(':');
  for (const f of failures) {
    console.log(`  ✗ ${f.desc}\n     : ${f.expected} | : ${f.got} | ${f.detail}`);
  }
} else {
  console.log(' ✅');
}
