import type { Portrait, Still } from './index';

// Small pictures by Masashi Kishimoto, as English Wikipedia uses them.
const P = '/arc/portraits/naruto/';

export const portraits: Record<string, Portrait> = {
	naruto: {
		src: P + 'naruto.webp',
		alt: 'Kishimoto’s drawing of young Naruto in his orange jumpsuit and forehead protector',
		credit: 'Masashi Kishimoto, Naruto 20th-anniversary illustration, 2019 (naruto-official.com); via the English Wikipedia article Naruto Uzumaki (non-free file)',
		licence: '© Masashi Kishimoto / Shueisha',
		copyrighted: true
	},
	sasuke: {
		src: P + 'sasuke.webp',
		alt: 'Kishimoto’s drawing of adult Sasuke in a grey cloak, hair over one eye',
		credit: 'Masashi Kishimoto, art for Boruto: Naruto the Movie, 2015; via the English Wikipedia article Sasuke Uchiha (non-free file)',
		licence: '© Masashi Kishimoto / Shueisha',
		copyrighted: true
	},
	itachi: {
		src: P + 'itachi.webp',
		alt: 'Kishimoto’s drawing of Itachi in the Akatsuki cloak, red eyes',
		credit: 'Masashi Kishimoto, from a Naruto artbook; via the English Wikipedia article Itachi Uchiha (non-free file)',
		licence: '© Masashi Kishimoto / Shueisha',
		copyrighted: true
	},
	obito: {
		src: P + 'obito.webp',
		alt: 'Kishimoto’s drawing of Obito grinning, with goggles',
		credit: 'Masashi Kishimoto, illustration (Shueisha); via the English Wikipedia article Obito Uchiha (non-free file)',
		licence: '© Masashi Kishimoto / Shueisha',
		copyrighted: true
	}
};

export const stills: Still[] = [
	{
		title: 'The Six Paths of Pain come to Konoha',
		src: P + 'still-pain.webp',
		alt: 'Six orange-haired figures in black cloaks with red clouds, standing in a row',
		credit: 'Masashi Kishimoto, Naruto (Shueisha); via the English Wikipedia article Nagato (Naruto) (non-free file)',
		licence: '© Masashi Kishimoto / Shueisha',
		copyrighted: true,
		t: 16.3
	}
];
