# Site

A Vite app that reads `public/data.json`. Build it with `bun install && bun run build`.

## Visitor counts

The site sends page views to Vercel Web Analytics and load times to Vercel Speed Insights. Both are free
on Vercel's Hobby plan, and neither sets a cookie.

The Hobby plan does not report UTM parameters, so each place that links here uses its own path instead.
`vercel.json` serves the same page on each path, and Web Analytics counts the path as a page:

| Path | Linked from |
|---|---|
| `/x` | posts on X |
| `/gh` | the repository README and its "About" link |
| `/issue` | issues filed with checker authors |
| `/hn` | Hacker News |
| `/reddit` | Reddit |

To add a channel, add its path to `vercel.json`.
