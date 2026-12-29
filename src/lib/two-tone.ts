/** Splits a line where its colour changes from dark to grey, without touching the words in the data files. */
export function twoTone(text: string, first: string): [string, string] {
	return text.startsWith(first) ? [first, text.slice(first.length).trim()] : [text, ''];
}
