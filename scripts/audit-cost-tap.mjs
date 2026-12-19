// Preloaded into generate.ts by the audit runner (`bun --preload`), so the Mac's own model calls (the plan,
// the logic check) are counted without changing the sahasra checkout. Each OpenRouter reply that carries
// OpenRouter's own cost (`usage.cost`) adds one line to OVID_COST_FILE: { at, id, model, cost }.
// A reply with usage but no cost is written with cost null. Nothing else is read or written: no prompt, no key.
import { appendFileSync } from 'node:fs';

const file = process.env.OVID_COST_FILE;
if (file) {
	const real = globalThis.fetch;
	const urlOf = (input) => (typeof input === 'string' ? input : input instanceof URL ? input.href : (input?.url ?? ''));
	function costOf(body, streamed) {
		if (!streamed) {
			const d = JSON.parse(body);
			return d.usage ? { id: d.id, model: d.model, cost: d.usage.cost } : null;
		}
		let got = null;
		for (const line of body.split('\n')) {
			if (!line.startsWith('data:')) continue;
			try {
				const d = JSON.parse(line.slice(5));
				if (d.usage) got = { id: d.id, model: d.model, cost: d.usage.cost };
			} catch {
				/* [DONE] and keep-alives */
			}
		}
		return got;
	}
	const tapped = async (input, init) => {
		const res = await real(input, init);
		if (!res.ok || !/^https:\/\/openrouter\.ai\/api\//.test(urlOf(input))) return res;
		const streamed = (res.headers.get('content-type') || '').includes('event-stream');
		res
			.clone()
			.text()
			.then((body) => {
				const c = costOf(body, streamed);
				if (c) appendFileSync(file, `${JSON.stringify({ at: Date.now(), id: c.id, model: c.model, cost: typeof c.cost === 'number' ? c.cost : null })}\n`);
			})
			.catch(() => {});
		return res;
	};
	globalThis.fetch = Object.assign(tapped, real);
}
