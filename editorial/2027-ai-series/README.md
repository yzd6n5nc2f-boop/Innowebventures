# January–February 2027 AI series

Four articles, matching existing generated LinkedIn cover images and concise LinkedIn copy are in queue.json. The fifth proposed topic is held back. Dates are Tuesdays: 12, 19, 26 January and 2 February 2027, starting at 00:00 UTC (UK winter time).

The queue lives outside the application import graph and public directory. `npm run build` merges only due entries into the article, evidence, linking and metadata collections before building both browser JavaScript and server-rendered HTML. Future entries therefore have no public article file, route, sitemap entry, llms.txt entry or bundled prose. There is no wildcard navigation fallback, so unreleased URLs return 404. Illustrative cover images are public assets; they contain headings, not article prose. The source repository must remain private.

The existing daily GitHub Actions deployment at 00:17 UTC releases due entries automatically. Availability follows successful deployment, not exactly midnight; GitHub may delay scheduled runs. Existing older future articles retain their original direct-link behaviour.

`npm run test:scheduled` checks all four release boundaries, inline citations and links, four FAQs, assets, and absence of unreleased content across generated HTML and JavaScript. To simulate a complete release in a disposable checkout: `BLOG_PUBLICATION_NOW=2027-02-03T00:00:00Z npm run build`, then `npm run test:scheduled`. Build-time merges remain in the disposable checkout for subsequent checks; do not commit those generated collection changes. Use a fresh checkout for a different publication clock.

Primary links were opened and checked on 19 December 2026. Each article links to the relevant research beside its claim. Company statements use owner-confirmed direction, not invented client experience; examples are labelled illustrative. No client names, private screenshots, outcome statistics, quotes or claimed computer-use deployment are included. The images are concepts, not product screenshots. Company authorship preserves the owner's public name preference.

Main text is approximately 370–425 words, plus four short FAQs per article, following the latest request for tighter wording. Each has two or three internal contextual links and two Related articles. Evidence notes are private editorial notes, not published case-study claims.
