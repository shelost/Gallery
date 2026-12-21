/**
 * Rough people and output for each colored sphere at each step of the Stage.
 * Spheres include their client states (the pale shading), as the maps draw them.
 *
 * Population is in millions and GDP in billions. Before 1950 GDP is in 1990
 * international dollars, after Maddison; ancient figures lean on McEvedy & Jones,
 * Treadgold, and Scheidel, and are guesses to within a third or so. The modern side
 * after 1945 is today's countries and Chinese provinces at 2025 prices (IMF, NBS),
 * redrawn to the fiction's borders. Shares of the world make the eras comparable.
 */

/** @typedef {{ key: string, name?: string, pop: number, gdp: number }} Sphere */
/** @typedef {{ basis: string, world: { pop: number, gdp: number }, spheres: Sphere[] }} Side */

/** The world in 2025: people in millions, GDP in billions of US dollars. */
const TODAY = { pop: 8200, gdp: 117000 };

/** @type {Record<string, { antique: Side, modern: Side }>} */
export const STATS = {
	empire: {
		antique: {
			basis: 'c. 500 BC',
			world: { pop: 115, gdp: 52 },
			spheres: [{ key: 'persia', pop: 25, gdp: 12 }]
		},
		modern: {
			basis: '1820',
			world: { pop: 1042, gdp: 694 },
			spheres: [{ key: 'persia', pop: 381, gdp: 229 }]
		}
	},
	alexander: {
		antique: {
			basis: '323 BC',
			world: { pop: 150, gdp: 68 },
			spheres: [{ key: 'greece', name: 'Alexander’s empire', pop: 28, gdp: 15 }]
		},
		modern: {
			basis: '1942',
			world: { pop: 2300, gdp: 4700 },
			spheres: [
				{ key: 'greece', name: 'Imperial Japan', pop: 455, gdp: 510 },
				{ key: 'persia', name: 'Unoccupied China', pop: 320, gdp: 170 }
			]
		}
	},
	justinian: {
		antique: {
			basis: '565',
			world: { pop: 205, gdp: 92 },
			spheres: [
				{ key: 'romeEast', pop: 23, gdp: 15 },
				{ key: 'persia', pop: 17, gdp: 9 }
			]
		},
		modern: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'caliphate', pop: 78, gdp: 1820 },
				{ key: 'romeEast', pop: 489, gdp: 35600 },
				{ key: 'persia', pop: 1413, gdp: 19420 }
			]
		}
	},
	buffers: {
		antique: {
			basis: 'c. 600',
			world: { pop: 208, gdp: 93 },
			spheres: [
				{ key: 'romeEast', pop: 21, gdp: 14 },
				{ key: 'persia', pop: 19, gdp: 10 },
				{ key: 'steppe', pop: 3, gdp: 1 }
			]
		},
		modern: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'romeEast', pop: 541, gdp: 37400 },
				{ key: 'persia', pop: 1439, gdp: 19450 },
				{ key: 'steppe', pop: 144, gdp: 2100 }
			]
		}
	},
	war: {
		antique: {
			basis: '620',
			world: { pop: 208, gdp: 93 },
			spheres: [
				{ key: 'romeEast', pop: 12, gdp: 8 },
				{ key: 'persia', pop: 28, gdp: 16 },
				{ key: 'steppe', pop: 3, gdp: 1 }
			]
		},
		modern: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'romeEast', pop: 657, gdp: 37900 },
				{ key: 'persia', pop: 1439, gdp: 19450 },
				{ key: 'steppe', pop: 144, gdp: 2100 }
			]
		}
	},
	rashidun: {
		antique: {
			basis: '655',
			world: { pop: 210, gdp: 94 },
			spheres: [
				{ key: 'caliphate', pop: 22, gdp: 12 },
				{ key: 'romeEast', pop: 11, gdp: 7 }
			]
		},
		modern: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'caliphate', pop: 345, gdp: 5200 },
				{ key: 'romeEast', pop: 466, gdp: 34800 },
				{ key: 'persia', pop: 1290, gdp: 18200 }
			]
		}
	},
	resurgence: {
		antique: {
			basis: '1025',
			world: { pop: 268, gdp: 117 },
			spheres: [
				{ key: 'romeEast', pop: 12, gdp: 8 },
				{ key: 'caliphate', pop: 32, gdp: 18 }
			]
		},
		modern: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'romeEast', pop: 605, gdp: 36100 },
				{ key: 'caliphate', pop: 783, gdp: 11700 },
				{ key: 'persia', pop: 852, gdp: 11650 }
			]
		}
	},
	umayyad: {
		antique: {
			basis: '740',
			world: { pop: 225, gdp: 100 },
			spheres: [
				{ key: 'caliphate', pop: 34, gdp: 18 },
				{ key: 'romeEast', pop: 7, gdp: 5 }
			]
		},
		modern: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'caliphate', pop: 783, gdp: 11700 },
				{ key: 'persia', pop: 852, gdp: 11650 },
				{ key: 'romeEast', pop: 489, gdp: 35600 }
			]
		}
	},
	caliphate: {
		antique: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'caliphate', name: 'Arabic speakers', pop: 470, gdp: 3500 },
				{ key: 'persia', name: 'Iran', pop: 91, gdp: 400 }
			]
		},
		modern: {
			basis: 'today',
			world: TODAY,
			spheres: [
				{ key: 'caliphate', name: 'Korean speakers', pop: 82, gdp: 1870 },
				{ key: 'persia', pop: 1409, gdp: 19400 }
			]
		}
	}
};

/**
 * Who lived in each polity: the ruling people and the largest groups under them.
 * Rough shares, from censuses where they exist and from scholarly estimates where they don't.
 * A sphere's default line is overridden by a step's own line where the mix changed.
 * @type {{ antique: Record<string, string>, modern: Record<string, string>, steps: Record<string, { antique?: Record<string, string>, modern?: Record<string, string> }> }}
 */
const AMERICA_NO_KOREA =
	'The United States is about 57% non-Hispanic white, 20% Hispanic, 12% Black, and 6% Asian. Its clients are far more uniform: Japan is about 97% Japanese and Taiwan about 95% Han, with roughly 2.5% Indigenous peoples.';

const PEOPLES = {
	antique: {
		persia: 'Persians and other Iranians held the plateau and the throne. Mesopotamia, the richest province, was mostly Aramaic-speaking Christians and Jews, with Armenians in the north and Arabs, the Lakhmid client kingdom, on the desert edge.',
		romeEast: 'Greek speakers held the core in the Balkans and Anatolia. Syria spoke Aramaic and Egypt Coptic, Armenians filled the eastern army, and Latin speakers held Italy and Africa. The Ghassanid Arabs guarded the desert as clients.',
		greece: 'A Macedonian and Greek elite of perhaps a few hundred thousand ruled the old Persian lands: Persians, Babylonians, Egyptians, Bactrians, and Anatolian peoples. The Greek cities Alexander founded stayed small islands.',
		caliphate: 'A thin Arab ruling class, a few percent of the whole, over Aramaic-speaking Syrians and Iraqis, Copts in Egypt, and Persians. Most subjects were not yet Muslim or Arabic-speaking.',
		steppe: 'Turkic peoples under the Göktürk khagans, the Avars on the Danube with Slavs and Bulgars under them, and Iranian-speaking Alans in the Caucasus.'
	},
	modern: {
		romeEast: 'The United States is about 57% non-Hispanic white, 20% Hispanic, 12% Black, and 6% Asian. Its clients are far more uniform: Japan is about 97% Japanese, South Korea about 95% Korean, and Taiwan about 95% Han with roughly 2.5% Indigenous peoples.',
		persia: 'China is about 91% Han. The largest of its 55 recognized minorities are the Zhuang, Uyghurs, Hui, Manchus, and Miao. Mongolia is about 95% Mongol, mostly Khalkha, and North Korea is almost entirely Korean.',
		steppe: 'Russia is about three-quarters Russian. The largest minorities are Tatars, Ukrainians, Bashkirs, Chechens, and Chuvash, and the Far East is overwhelmingly Russian.',
		caliphate: 'Korea is one of the most uniform countries on earth: the North is almost entirely Korean, and the South is about 95% Korean, with roughly 2.7 million foreign residents, mostly Chinese (many of them ethnic Koreans), Vietnamese, and Thai.'
	},
	steps: {
		empire: {
			antique: {
				persia: 'Persians and Medes ruled. Most subjects were Babylonians and other Aramaic speakers, Egyptians, Anatolian peoples, Bactrians and other eastern Iranians, and the Ionian Greeks. Aramaic was the common language of government.'
			},
			modern: {
				persia: 'Overwhelmingly Han Chinese. The Manchu dynasty and its banners were a small ruling minority, perhaps 1%, over Han, Mongols, Tibetans, Uyghurs and other Turkic Muslims, Hui, and the peoples of the southwest.'
			}
		},
		justinian: { modern: { romeEast: AMERICA_NO_KOREA } },
		alexander: {
			modern: {
				greece: 'About 73 million Japanese ruled roughly 380 million others: Chinese above all, then Javanese and other Indonesians, Koreans, Vietnamese, Filipinos, Thais, and Burmese.',
				persia: 'Mostly Han Chinese, with Hui, Tibetans, and the Yi, Miao, and other peoples of the southwest, where the government had retreated.'
			}
		},
		war: {
			antique: {
				persia: 'Persians and other Iranians ruled. Their conquests added Syrians and Palestinians, both Greek- and Aramaic-speaking, Jews, who briefly held Jerusalem under Persia, and the Copts of Egypt. For a few years Persians were a minority of their own empire.',
				romeEast: 'Cut back to its Greek-speaking core in Anatolia and the Aegean, with Armenians in the east and Latin speakers in Italy and Africa.'
			},
			modern: {
				romeEast: 'The United States is about 57% non-Hispanic white, 20% Hispanic, 12% Black, and 6% Asian. Its allies add some 123 million Japanese, 52 million Koreans, 116 million Filipinos of many island peoples, and 23 million Taiwanese, about 95% of them Han.'
			}
		},
		rashidun: {
			antique: {
				romeEast: 'Mostly Greek speakers in Anatolia, the Aegean, and Sicily, with Armenians in the east, Latin speakers in Italy and Africa, and Slavs settling the Balkan interior.'
			},
			modern: {
				caliphate: 'In this fiction the founders would be outnumbered. Roughly 105 million Han Chinese (30%), 105 million Russians (30%), 80 million Koreans (23%), about 30 million of Russia’s other peoples, and some 7 million each of Manchus and Mongols, the Mongols mostly in Mongolia and Inner Mongolia.',
				romeEast: AMERICA_NO_KOREA,
				persia: 'Still about 91% Han once the northeast is gone. Most of China’s minorities live in the south and west, so losing Manchuria costs mainly Han and Manchus.'
			}
		},
		resurgence: {
			antique: {
				romeEast: 'Greek speakers in Anatolia and the Balkans, with Armenians prominent enough to give the empire soldiers and emperors, Bulgarians and Serbs newly conquered, and Lombards and Greeks in southern Italy.',
				caliphate: 'Arabic was now the majority language from Iraq to Spain. Persians held the east and Turks were rising as soldiers and rulers. Copts, Syriac Christians, and Jews were still large minorities.'
			},
			modern: {
				caliphate: 'Koreans would be about a tenth of the whole. Roughly 530 million Han Chinese (68%), 105 million Russians (13%), 80 million Koreans (10%), about 30 million of Russia’s other peoples, and around 8 million Manchus and 8 million Mongols.',
				persia: 'What is left of China would be about 87% Han. Most of the country’s 125 million minority people, such as the Zhuang, Uyghurs, Miao, and Tibetans, live in the south and west.',
				romeEast: 'The United States is about 57% non-Hispanic white, 20% Hispanic, 12% Black, and 6% Asian. Japan is about 97% Japanese, Taiwan about 95% Han, and the Philippines is made up of many island peoples: Tagalog, Cebuano, Ilocano, and others.'
			}
		},
		umayyad: {
			antique: {
				caliphate: 'Arabs, perhaps a tenth of the whole, still formed the ruling and military class. Beneath them lived Persians, Copts, Aramaic-speaking Syrians and Iraqis, Berbers, Hispano-Romans and Goths in Spain, and Sogdians in Central Asia. Muslims were still a minority.',
				romeEast: 'At its smallest. Greek speakers in Anatolia and the Aegean, Armenians in the east, and Slavs across much of the Balkans.'
			},
			modern: {
				caliphate: 'Koreans would be about a tenth of the whole. Roughly 530 million Han Chinese (68%), 105 million Russians (13%), 80 million Koreans (10%), about 30 million of Russia’s other peoples, and around 8 million Manchus and 8 million Mongols.',
				persia: 'What is left of China would be about 87% Han. Most of the country’s 125 million minority people, such as the Zhuang, Uyghurs, Miao, and Tibetans, live in the south and west.',
				romeEast: AMERICA_NO_KOREA
			}
		},
		caliphate: {
			antique: {
				caliphate: 'Today’s Arabic-speaking world is mostly Arab by identity, with about 30 million Amazigh (Berber) people in North Africa, some 15 million Kurds in Iraq and Syria, and Copts, Assyrians, and others as minorities.',
				persia: 'Iran kept Persian. Persians are roughly 60%, Azerbaijanis about 16%, and Kurds about 10%, with Lurs, Baloch, Arabs, and Turkmen.'
			},
			modern: {
				caliphate: 'Almost entirely Korean, about 95%, with some 3.5 million Russians on the Far Eastern coast and Sakhalin.',
				persia: 'About 91% Han. The largest of its 55 recognized minorities are the Zhuang, Uyghurs, Hui, Manchus, and Miao.'
			}
		}
	}
};

/** @param {string} periodId @param {'antique' | 'modern'} side @param {string} key */
export function peoplesOf(periodId, side, key) {
	return PEOPLES.steps[periodId]?.[side]?.[key] ?? PEOPLES[side][key] ?? null;
}

/** @param {number} millions */
export function people(millions) {
	if (millions >= 1000) return `${(millions / 1000).toFixed(2).replace(/0$/, '')}B`;
	return `${Math.round(millions)}M`;
}

/** @param {number} billions */
export function money(billions) {
	if (billions >= 1000) return `$${(billions / 1000).toFixed(1)}T`;
	return `$${Math.round(billions)}B`;
}

/** @param {number} part @param {number} whole */
export function share(part, whole) {
	const pct = (part / whole) * 100;
	return pct < 1 ? '<1%' : `${Math.round(pct)}%`;
}

/**
 * One row per sphere on either side, in the order the period lists them.
 * @param {string} periodId
 */
export function statRows(periodId) {
	const entry = STATS[periodId];
	if (!entry) return null;
	const keys = [...new Set([...entry.antique.spheres, ...entry.modern.spheres].map((s) => s.key))];
	/** @param {Side} side @param {string} key */
	const cell = (side, key) => {
		const sphere = side.spheres.find((s) => s.key === key);
		if (!sphere) return null;
		return {
			name: sphere.name,
			peoples: peoplesOf(periodId, side === entry.antique ? 'antique' : 'modern', key),
			pop: people(sphere.pop),
			popShare: share(sphere.pop, side.world.pop),
			gdp: money(sphere.gdp),
			gdpShare: share(sphere.gdp, side.world.gdp)
		};
	};
	return {
		basis: { antique: entry.antique.basis, modern: entry.modern.basis },
		rows: keys.map((key) => ({ key, antique: cell(entry.antique, key), modern: cell(entry.modern, key) }))
	};
}
