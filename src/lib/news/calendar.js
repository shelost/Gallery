// Dating an edition the way a 7th-century Roman would: the modern date minus 1400 years,
// with the Roman day count, the indiction, and the Byzantine year from Creation.

export const OFFSET = 1400;

// Month adjectives with their long vowels marked.
const ABL = ['Iānuāriīs', 'Februāriīs', 'Mārtiīs', 'Aprīlibus', 'Māiīs', 'Iūniīs', 'Iūliīs', 'Augustīs', 'Septembribus', 'Octōbribus', 'Novembribus', 'Decembribus'];
const ACC = ['Iānuāriās', 'Februāriās', 'Mārtiās', 'Aprīlēs', 'Māiās', 'Iūniās', 'Iūliās', 'Augustās', 'Septembrēs', 'Octōbrēs', 'Novembrēs', 'Decembrēs'];
const DAYS = ['Diēs Sōlis', 'Diēs Lūnae', 'Diēs Mārtis', 'Diēs Mercuriī', 'Diēs Iovis', 'Diēs Veneris', 'Diēs Sāturnī'];

/** @param {number} n */
export function roman(n) {
	const table = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
	let out = '';
	for (const [v, s] of table) while (n >= v) { out += s; n -= v; }
	return out;
}

/** Greek alphabetic numerals, with the keraia. @param {number} n */
export function greekNumeral(n) {
	const units = ['', 'α', 'β', 'γ', 'δ', 'ε', 'ϛ', 'ζ', 'η', 'θ'];
	const tens = ['', 'ι', 'κ', 'λ', 'μ', 'ν', 'ξ', 'ο', 'π', 'ϟ'];
	const hundreds = ['', 'ρ', 'σ', 'τ', 'υ', 'φ', 'χ', 'ψ', 'ω', 'ϡ'];
	const th = Math.floor(n / 1000);
	const rest = n % 1000;
	return (th ? '͵' + units[th] : '') + hundreds[Math.floor(rest / 100)] + tens[Math.floor((rest % 100) / 10)] + units[rest % 10] + 'ʹ';
}

/** @param {string} iso YYYY-MM-DD */
function parts(iso) {
	const [y, m, d] = iso.split('-').map(Number);
	return { y, m, d };
}

/** The Roman name of a day, e.g. "Nōnīs Decembribus" or "ante diem III Īdūs Mārtiās". */
export function romanDay(iso) {
	const { y, m, d } = parts(iso);
	const i = m - 1;
	const late = [3, 5, 7, 10].includes(m);
	const nones = late ? 7 : 5;
	const ides = late ? 15 : 13;
	if (d === 1) return `Kalendīs ${ABL[i]}`;
	if (d === nones) return `Nōnīs ${ABL[i]}`;
	if (d === ides) return `Īdibus ${ABL[i]}`;
	if (d < nones) return d === nones - 1 ? `prīdiē Nōnās ${ACC[i]}` : `ante diem ${roman(nones - d + 1)} Nōnās ${ACC[i]}`;
	if (d < ides) return d === ides - 1 ? `prīdiē Īdūs ${ACC[i]}` : `ante diem ${roman(ides - d + 1)} Īdūs ${ACC[i]}`;
	const length = new Date(Date.UTC(y, m, 0)).getUTCDate();
	const next = (i + 1) % 12;
	const count = length - d + 2;
	return count === 2 ? `prīdiē Kalendās ${ACC[next]}` : `ante diem ${roman(count)} Kalendās ${ACC[next]}`;
}

/** Everything the masthead needs for a modern ISO date. */
export function dateline(iso) {
	const { y, m, d } = parts(iso);
	const year = y - OFFSET;
	const weekday = DAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
	// The indiction year and the Byzantine year both turn over on 1 September.
	const indiction = ((year - (m >= 9 ? 312 : 313)) % 15) + 1;
	const anniMundi = year + (m >= 9 ? 5509 : 5508);
	// Donaldus's second accession, 20 January 2025, counts as his first regnal year.
	const reign = y - 2025 + (m > 1 || d >= 20 ? 1 : 0);
	// The Huaxing era starts in 2013, Xi Jinping's first full year in power.
	const huaxing = y - 2012;
	return {
		year,
		weekday,
		day: romanDay(iso),
		ad: `Annō Dominī ${roman(year)}`,
		indiction: `Indictiōne ${roman(indiction)}`,
		mundi: `ἔτους ${greekNumeral(anniMundi)}`,
		reign: `Annō ${roman(reign)} Donaldī Augustī`,
		tang: `華興${hanNumeral(huaxing)}年`
	};
}

/** @param {number} n 1–99 */
function hanNumeral(n) {
	const digits = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九'];
	if (n === 1) return '元';
	if (n < 10) return digits[n];
	const t = Math.floor(n / 10);
	return (t === 1 ? '' : digits[t]) + '十' + digits[n % 10];
}
