export type SocialLink = {
	label: string;
	href: string;
};

export type Project = {
	/** Kept at its old URL but no longer listed. */
	archived?: boolean;
	slug: string;
	category: string;
	title: string;
	outcome: string;
	scope: string;
	image: string;
	imageMobile: string;
	/** Standalone case-study page. When set, the card links here instead of opening the sheet. */
	href?: string;
};

export type Testimonial = {
	source: string;
	quote: string;
};
