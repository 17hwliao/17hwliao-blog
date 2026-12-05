# Guestbook

The `/guestbook` route uses [giscus](https://giscus.app/) to store messages and
reactions in GitHub Discussions for `17hwliao/17hwliao-blog`.

## Runtime contract

- Visitors authenticate through GitHub's giscus flow.
- Messages, replies, and reactions persist in the `General` discussion category.
- The page reads giscus metadata and displays the public message, reply, and
  reaction totals.
- The browser never receives a GitHub write token. GitHub manages identity,
  authorization, and persistence.

The public identifiers are in `src/config/guestbook.ts`. The giscus script writes
no guestbook data to `localStorage`.

## Repository setup

1. Keep Discussions enabled for the repository.
2. Install the giscus GitHub App for the repository.
3. Keep a `General` category available for the specified discussion term.
4. Visit `/guestbook` and sign in with GitHub.

The discussion term is `17hwliao-guestbook-v1`. Giscus creates the guestbook
discussion on the first write.

## Verification

- Open `/guestbook` while signed out and confirm the hosted sign-in action appears.
- Sign in, post a message, and react to it.
- Reload and confirm both records and public totals remain.
- Open the original discussion from the page footer and confirm the same record.

This feature is deployed by the repository's Vercel integration. It does not
modify the separate static GitHub Pages publication.
