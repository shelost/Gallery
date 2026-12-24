/* The phone editor's frame (src/lib/audit/js/audit-phone-layout.js). What would break silently:
   - the slide spills under the row or the top bar on a short phone, or past 82% of the width;
   - the slide stops being 4:5, or isn't whole pixels wide (the editor sizes its slide by width);
   - the tools sit under the home indicator (safe area ignored);
   - with the keyboard up, the row isn't right on top of it, or the slide runs under the row;
   - the deck box no longer makes the editor's own slide the width asked for (its formula, copied here).
   The file is a plain page script, so it is run in a sandbox and its functions read from there. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const ctx = {};
vm.runInNewContext(readFileSync(new URL('../src/lib/audit/js/audit-phone-layout.js', import.meta.url), 'utf8') + ';this.api = { phoneLayout, phoneDeck, phoneRatio, phoneKeyboard, phoneLayoutKeyboard, PHL };', ctx);
const { phoneLayout, phoneDeck, phoneRatio, phoneKeyboard, phoneLayoutKeyboard, PHL } = ctx.api;

/* Phones people hold, as the view is with Safari's bars (100dvh) and without. */
const PHONES = [
	{ vw: 320, vh: 568 }, { vw: 320, vh: 460 },
	{ vw: 360, vh: 740 }, { vw: 360, vh: 640 },
	{ vw: 375, vh: 667 }, { vw: 375, vh: 553 },
	{ vw: 390, vh: 844, top: 47, bottom: 34 }, { vw: 390, vh: 664, top: 0, bottom: 0 },
	{ vw: 412, vh: 915 }, { vw: 430, vh: 932, top: 59, bottom: 34 }, { vw: 430, vh: 740 }
];

test('the slide fits between the top bar and the row, whole, at every phone size', () => {
	for (const p of PHONES) {
		const l = phoneLayout(p);
		const at = JSON.stringify(p);
		assert.ok(l.slide.y >= l.bar.y + l.bar.h + PHL.gapTop - 0.5, `slide under the top bar at ${at}`);
		assert.ok(l.slide.y + l.slide.h <= l.row.y - PHL.gapSlide + 0.5, `slide over the row at ${at}`);
		assert.ok(l.slide.w <= p.vw * 0.82 + 0.01, `slide wider than 82% at ${at}`);
		assert.ok(l.slide.x >= 0 && l.slide.x + l.slide.w <= p.vw, `slide off the sides at ${at}`);
		assert.equal(l.slide.w, Math.floor(l.slide.w), `slide width not whole pixels at ${at}`);
		assert.equal(l.slide.h, l.slide.w * 1.25, `slide not 4:5 at ${at}`);
	}
});

test('on a tall phone the slide takes 82% of the width (the mockup: 320 × 400 on a 390 phone)', () => {
	const l = phoneLayout({ vw: 390, vh: 844, top: 47, bottom: 34 });
	assert.equal(l.slide.w, 319);
	assert.ok(Math.abs(l.slide.h - 400) < 2);
});

test('the tools end at the safe area, and the row sits 12px above them', () => {
	for (const p of PHONES) {
		const l = phoneLayout(p);
		assert.equal(l.tools.y + l.tools.h, p.vh - (p.bottom || 0));
		assert.equal(l.row.y + l.row.h + PHL.gapRow, l.tools.y);
		assert.equal(l.bar.y, p.top || 0);
	}
});

test('the editor deck made from the layout gives its slide exactly the width asked for', () => {
	// CarouselDeck (sahasra ovid-engine): stage = round(min(budget / hr, max(280, width - 8) * 0.7) * 0.92).
	const editorSlide = (width, height, hr) => {
		const budget = Math.max(90, height - 124 - (32 + Math.ceil(52 * hr)));
		return Math.round(Math.max(72, Math.min(budget / hr, Math.max(280, width - 8) * 0.7)) * 0.92);
	};
	for (const hr of [1.25, 1, 16 / 9]) for (const p of PHONES) {
		const l = phoneLayout({ ...p, hr });
		const d = phoneDeck(l.slide, hr);
		assert.equal(editorSlide(d.width, d.height, hr), l.slide.w, `deck for ${hr} at ${JSON.stringify(p)}`);
		assert.equal(d.y + 124, l.slide.y);
	}
});

test('ratios read as height over width, with 4:5 for anything unreadable', () => {
	assert.equal(phoneRatio('4:5'), 1.25);
	assert.equal(phoneRatio('1:1'), 1);
	assert.equal(phoneRatio('9:16'), 16 / 9);
	assert.equal(phoneRatio(undefined), 1.25);
	assert.equal(phoneRatio('wide'), 1.25);
	assert.equal(phoneRatio('0:5'), 1.25);
});

/* The keyboard: iPhone Safari keeps the layout and shrinks the visual viewport. An iPhone 14 (390 × 664 view in
   Safari) with its keyboard up shows about 664 − 336 = 328px; scrolled, the visual viewport moves down too. */
test('the keyboard is read from the visual viewport, scrolled or not, and is 0 when it is down', () => {
	assert.equal(phoneKeyboard({ vh: 664, vvTop: 0, vvHeight: 328 }), 336);
	assert.equal(phoneKeyboard({ vh: 664, vvTop: 40, vvHeight: 328 }), 296);
	assert.equal(phoneKeyboard({ vh: 664, vvTop: 0, vvHeight: 664 }), 0);
	assert.equal(phoneKeyboard({ vh: 664, vvTop: 0, vvHeight: 700 }), 0);
	assert.equal(phoneKeyboard({ vh: 664, vvTop: 0, vvHeight: 0 }), 0);
});

test('with the keyboard up the row sits on it, and the slide shrinks whole above the row', () => {
	// Keyboards that leave a usable view (an iPhone SE in Safari keeps about 300px above its keyboard).
	for (const p of PHONES) for (const kb of [260, 336, 380].filter((k) => p.vh - k >= 200)) {
		const l = phoneLayoutKeyboard({ ...p, kb });
		const at = `${JSON.stringify(p)} kb ${kb}`;
		assert.equal(l.row.y + l.row.h, p.vh - kb, `row not on the keyboard at ${at}`);
		assert.ok(l.slide.y + l.slide.h <= l.row.y - PHL.gapRow + 0.5, `slide under the row at ${at}`);
		assert.ok(l.slide.y >= l.bar.y + l.bar.h, `slide under the top bar at ${at}`);
		assert.equal(l.slide.h, l.slide.w * 1.25, `slide not 4:5 at ${at}`);
	}
});
