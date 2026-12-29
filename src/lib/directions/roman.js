/** A series part number as a Roman numeral: 1 → I, 4 → IV. Good up to 39, more than any series needs. @param {number} n */
export function roman(n) {
	const tens = ['', 'X', 'XX', 'XXX'][Math.floor(n / 10)] ?? '';
	const ones = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'][n % 10];
	return tens + ones;
}
