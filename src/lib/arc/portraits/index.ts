/**
 * Images of each universe's characters, and stills from its works. One file
 * per universe, named by its id, exporting `portraits` (by character id) and
 * optionally `stills`.
 *
 * Myths and older stories use openly licensed art of each figure. Modern
 * stories may use small copyrighted images (stills, covers, official art):
 * those are kept to 480px, credited to the rights holder, and marked
 * `copyrighted: true` so they can be found and removed easily.
 */
export interface Portrait {
	src: string;
	alt: string;
	/** Artist or rights holder, work, date, and where it was found. */
	credit: string;
	/** 'Public domain', 'CC BY-SA 4.0', or '© Lucasfilm' for a copyrighted image. */
	licence: string;
	/** A small copyrighted image, shown for commentary. */
	copyrighted?: boolean;
	/** Shows something a reader may not want to know yet. */
	spoiler?: boolean;
}

export interface Still extends Portrait {
	title: string;
	/** The `t` this still illustrates. */
	t: number;
}

const files = import.meta.glob<{ portraits: Record<string, Portrait>; stills?: Still[] }>('./*.ts', { eager: true });

export const PORTRAITS: Record<string, Record<string, Portrait>> = {};
export const STILLS: Record<string, Still[]> = {};
for (const [path, mod] of Object.entries(files)) {
	if (path.endsWith('/index.ts')) continue;
	const id = path.slice(2, -3);
	PORTRAITS[id] = mod.portraits ?? {};
	if (mod.stills?.length) STILLS[id] = mod.stills;
}
