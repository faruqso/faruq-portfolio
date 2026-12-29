/** Dates and time zones for the booking page. Every time is kept in UTC and only turned into a clock to show it. */

export type Wall = { y: number; m: number; d: number; minutes: number };

const formats = new Map<string, Intl.DateTimeFormat>();
function format(key: string, options: Intl.DateTimeFormatOptions, locale = 'en-US') {
	let f = formats.get(key);
	if (!f) formats.set(key, (f = new Intl.DateTimeFormat(locale, options)));
	return f;
}

/** What a clock on the wall in `zone` shows at this moment. */
export function wall(at: number, zone: string): Wall {
	const parts = format(`wall ${zone}`, {
		timeZone: zone,
		hourCycle: 'h23',
		year: 'numeric',
		month: 'numeric',
		day: 'numeric',
		hour: 'numeric',
		minute: 'numeric',
	}).formatToParts(at);
	const n = (type: string) => Number(parts.find((p) => p.type === type)!.value);
	return { y: n('year'), m: n('month'), d: n('day'), minutes: n('hour') * 60 + n('minute') };
}

/** Minutes ahead of UTC at this moment. Asked for each date, because many places change their clocks. */
export function offset(at: number, zone: string) {
	const w = wall(at, zone);
	return Math.round((Date.UTC(w.y, w.m - 1, w.d, 0, w.minutes) - Math.floor(at / 60000) * 60000) / 60000);
}

/** The moment when the clock in `zone` shows this date and time. */
export function moment(y: number, m: number, d: number, minutes: number, zone: string) {
	const guess = Date.UTC(y, m - 1, d, 0, minutes);
	const first = guess - offset(guess, zone) * 60000;
	// Once more, in case the clocks changed in between.
	return guess - offset(first, zone) * 60000;
}

/** A date as a number that can be compared and counted up: days since 1970. */
export const dayNumber = (y: number, m: number, d: number) => Math.round(Date.UTC(y, m - 1, d) / 864e5);
export const dayOf = (at: number, zone: string) => {
	const w = wall(at, zone);
	return dayNumber(w.y, w.m, w.d);
};
/** 1 is Monday, 7 is Sunday. */
export const weekday = (day: number) => ((((day + 3) % 7) + 7) % 7) + 1;

const utcDay = (day: number) => day * 864e5 + 432e5;
export const dayText = (day: number, options: Intl.DateTimeFormatOptions) =>
	format(`day ${JSON.stringify(options)}`, { ...options, timeZone: 'UTC' }).format(utcDay(day));

export function timeText(at: number, zone: string, hours: 12 | 24) {
	return hours === 24
		? format(`24 ${zone}`, { timeZone: zone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }, 'en-GB').format(at)
		: // Some browsers put a narrow space before AM.
			format(`12 ${zone}`, { timeZone: zone, hour: 'numeric', minute: '2-digit', hour12: true }).format(at).replace(/\s/g, ' ');
}

export const gmt = (minutes: number) => {
	const abs = Math.abs(minutes);
	const rest = abs % 60 ? `:${String(abs % 60).padStart(2, '0')}` : '';
	return minutes ? `GMT${minutes < 0 ? '−' : '+'}${Math.floor(abs / 60)}${rest}` : 'GMT';
};

/** "6 hours behind Lagos". */
export function compared(minutes: number, city: string) {
	if (!minutes) return `Same time as ${city}`;
	const hours = Math.abs(minutes) / 60;
	const text = Number.isInteger(hours) ? String(hours) : hours.toFixed(2).replace(/0$/, '');
	return `${text} ${hours === 1 ? 'hour' : 'hours'} ${minutes < 0 ? 'behind' : 'ahead of'} ${city}`;
}

export type Rule = { zone: string; days: readonly number[]; from: number; to: number; minutes: number };

/** Every time the weekly rule allows that falls on this date on the visitor's clock. */
export function slots(day: number, zone: string, rule: Rule, earliest: number): number[] {
	const found: number[] = [];
	// The visitor's day can touch three dates at the other end.
	for (const d of [day - 1, day, day + 1]) {
		if (!rule.days.includes(weekday(d))) continue;
		const date = new Date(utcDay(d));
		for (let t = rule.from * 60; t + rule.minutes <= rule.to * 60; t += rule.minutes) {
			const at = moment(date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(), t, rule.zone);
			if (at >= earliest && dayOf(at, zone) === day) found.push(at);
		}
	}
	return found;
}
