// One call to Claude that returns JSON matching a schema.
// With ANTHROPIC_API_KEY (or ANTHROPIC_AUTH_TOKEN) set, it uses the Anthropic SDK; this is
// the path the daily GitHub Action takes. Without one, it runs the local `claude` CLI
// headless, so an edition can be made on a machine that is signed in to Claude Code.

import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

export const MODEL = process.env.NEWS_MODEL || 'claude-opus-5-5';

/**
 * @param {{ system: string, prompt: string, schema: object, effort?: 'low' | 'medium' | 'high' | 'xhigh', label?: string }} args
 * @returns {Promise<any>}
 */
export async function generate(args) {
	const useApi = process.env.NEWS_BACKEND === 'api' || (process.env.NEWS_BACKEND !== 'cli' && (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN));
	return useApi ? viaApi(args) : viaCli(args);
}

async function viaApi({ system, prompt, schema, effort = 'high', label = 'call' }) {
	const { default: Anthropic } = await import('@anthropic-ai/sdk');
	const client = new Anthropic();
	const stream = client.beta.messages.stream({
		model: MODEL,
		max_tokens: 64000,
		betas: ['server-side-fallback-2026-07-01'],
		// If the model declines a story, the API reruns the request on a fallback model.
		fallbacks: 'default',
		thinking: { type: 'adaptive' },
		output_config: { effort, format: { type: 'json_schema', schema } },
		system: [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
		messages: [{ role: 'user', content: prompt }]
	});
	const message = await stream.finalMessage();
	if (message.stop_reason === 'refusal') throw new Error(`${label}: refused (${message.stop_details?.category ?? 'no category'})`);
	if (message.stop_reason === 'max_tokens') throw new Error(`${label}: ran out of tokens`);
	const text = message.content.filter((b) => b.type === 'text').map((b) => b.text).join('');
	const u = message.usage;
	console.log(`  ${label}: ${u.input_tokens} in (+${u.cache_read_input_tokens ?? 0} cached), ${u.output_tokens} out`);
	return JSON.parse(text);
}

function viaCli({ system, prompt, schema, effort = 'high', label = 'call' }) {
	const args = [
		'-p',
		'--model', MODEL,
		'--effort', effort,
		'--tools', '',
		'--strict-mcp-config',
		'--no-session-persistence',
		'--output-format', 'json',
		'--json-schema', JSON.stringify(schema),
		'--system-prompt', system
	];
	return new Promise((resolve, reject) => {
		// Run outside the repo so no project instructions leak into the paper's prompt.
		const child = spawn('claude', args, { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'pipe'] });
		let out = '';
		let err = '';
		child.stdout.on('data', (d) => (out += d));
		child.stderr.on('data', (d) => (err += d));
		child.on('error', reject);
		child.on('close', (code) => {
			try {
				const result = JSON.parse(out);
				if (result.is_error || !result.structured_output) throw new Error(result.result || 'no structured output');
				console.log(`  ${label}: $${result.total_cost_usd?.toFixed(3)} via claude CLI, ${Math.round(result.duration_ms / 1000)}s`);
				resolve(result.structured_output);
			} catch (e) {
				reject(new Error(`${label}: claude CLI exited ${code}: ${e.message}\n${err.slice(0, 2000)}`));
			}
		});
		child.stdin.end(prompt);
	});
}
