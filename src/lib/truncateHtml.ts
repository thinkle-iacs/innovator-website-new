const VOID_ELEMENTS = new Set([
	'area',
	'base',
	'br',
	'col',
	'embed',
	'hr',
	'img',
	'input',
	'link',
	'meta',
	'source',
	'track',
	'wbr'
]);

const TOKEN_RE = /<!--[\s\S]*?-->|<[^>]+>|[^<]+/g;
const WORD_RE = /\S+/g;

function countWords(html: string): number {
	return html.replace(/<[^>]*>/g, ' ').match(WORD_RE)?.length ?? 0;
}

export type TruncatedHtml = { html: string; truncated: boolean };

/**
 * Truncate HTML to roughly `maxWords` words of text while keeping markup
 * (links, emphasis, embeds) intact and closing any tags left open.
 *
 * Unlike WordPress's excerpt, this does not strip tags, so links in the
 * opening text stay clickable. If cutting would only drop a few words
 * (`slack`), the full HTML is returned instead.
 */
export function truncateHtml(html: string, maxWords = 55, slack = 15): TruncatedHtml {
	if (countWords(html) <= maxWords + slack) return { html, truncated: false };

	const stack: string[] = [];
	let out = '';
	let words = 0;

	for (const [token] of html.matchAll(TOKEN_RE)) {
		if (token.startsWith('<!--')) continue;

		if (token.startsWith('<')) {
			const match = token.match(/^<\s*(\/)?\s*([a-zA-Z][\w-]*)/);
			if (match) {
				const [, closing, rawName] = match;
				const name = rawName.toLowerCase();
				if (closing) {
					const idx = stack.lastIndexOf(name);
					if (idx !== -1) stack.length = idx;
				} else if (!VOID_ELEMENTS.has(name) && !token.endsWith('/>')) {
					stack.push(name);
				}
			}
			out += token;
			continue;
		}

		// Text node: take words until we hit the limit.
		let lastEnd = 0;
		let cut = -1;
		for (const m of token.matchAll(WORD_RE)) {
			words++;
			lastEnd = m.index! + m[0].length;
			if (words >= maxWords) {
				cut = lastEnd;
				break;
			}
		}

		if (cut === -1) {
			out += token;
			continue;
		}

		out += token.slice(0, cut).replace(/[\s,;:.—–-]+$/u, '') + '…';
		while (stack.length) out += `</${stack.pop()}>`;
		return { html: out, truncated: true };
	}

	return { html, truncated: false };
}
