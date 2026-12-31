/**
 * Live calendar for the Book a call page: free times and bookings from Cal.com's public API.
 * No key or sign-in: both calls are the ones Cal.com's own booking page makes for a public link.
 * Cal.com hides busy times, writes the event to Google Calendar, makes the Meet link and emails the invite.
 */
import { booking } from '../data/booking';

const { api, user, event } = booking.cal;

/** Every free time between the two moments, as milliseconds. Throws if Cal.com can't be asked in time. */
export async function freeTimes(from: number, to: number, wait = 6000): Promise<number[]> {
	const date = (at: number) => new Date(at).toISOString().slice(0, 10);
	const query = new URLSearchParams({ username: user, eventTypeSlug: event, start: date(from), end: date(to), timeZone: 'UTC' });
	const response = await fetch(`${api}/slots?${query}`, {
		headers: { 'cal-api-version': '2024-09-04' },
		signal: AbortSignal.timeout(wait),
	});
	const result = await response.json();
	if (!response.ok || result.status !== 'success') throw new Error(`Cal.com said ${response.status}`);
	// Times come grouped by date. Anything else is treated as a failure, never as an empty week.
	const days = Object.values(result.data) as { start: string }[][];
	const times = days.flat().map((slot) => Date.parse(slot.start));
	if (times.some(Number.isNaN)) throw new Error('Cal.com sent times in another shape');
	return times.sort((a, b) => a - b);
}

export type Booked = { uid: string; waiting: boolean; link: string };

/** Books one time. Throws when Cal.com turns it down or can't be reached. */
export async function book(start: number, name: string, email: string, timeZone: string, notes: string): Promise<Booked> {
	const response = await fetch(`${api}/bookings`, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json', 'cal-api-version': '2026-02-25' },
		body: JSON.stringify({
			start: new Date(start).toISOString(),
			eventTypeSlug: event,
			username: user,
			attendee: { name, email, timeZone },
			...(notes && { bookingFieldsResponses: { notes } }),
		}),
		signal: AbortSignal.timeout(20000),
	});
	const result = await response.json();
	if (!response.ok || result.status !== 'success') throw new Error(`Cal.com said ${response.status}`);
	const data = result.data;
	const link = [data.meetingUrl, data.location].find((v) => typeof v === 'string' && v.startsWith('https://')) ?? '';
	return { uid: String(data.uid), waiting: data.status === 'pending', link };
}

/** Where a visitor moves or cancels their call. */
export const manageLink = (uid: string) => `https://cal.com/booking/${encodeURIComponent(uid)}`;

const stamp = (at: number) => new Date(at).toISOString().replace(/[-:]|\.\d{3}/g, '');
const title = `Call with ${booking.host}`;
const ends = (at: number) => at + booking.minutes * 60000;

export function googleLink(at: number, link: string) {
	const query = new URLSearchParams({ action: 'TEMPLATE', text: title, dates: `${stamp(at)}/${stamp(ends(at))}`, location: link || booking.place });
	return `https://calendar.google.com/calendar/render?${query}`;
}

/** The same event as a file, for Apple Calendar and Outlook. */
export function calendarFile(at: number, link: string, uid: string) {
	const text = (v: string) => v.replace(/[\\;,]/g, '\\$&');
	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//faruqso.com//Book a call//EN',
		'BEGIN:VEVENT',
		`UID:${uid}@faruqso.com`,
		`DTSTAMP:${stamp(Date.now())}`,
		`DTSTART:${stamp(at)}`,
		`DTEND:${stamp(ends(at))}`,
		`SUMMARY:${text(title)}`,
		`LOCATION:${text(link || booking.place)}`,
		'END:VEVENT',
		'END:VCALENDAR',
	];
	return URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' }));
}
