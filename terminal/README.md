# Aeon Nimbus Terminal

One static page, `terminal/index.html`, built from `src/`. Do not edit it by hand.

    python .github/scripts/refresh_terminal.py   # prices, figures, releases, headlines -> terminal-data.json
    node terminal/build.js                       # src + data -> index.html

`Refresh terminal` (GitHub Actions) runs both, three times on weekdays and twice at weekends.
Calls come from `KNOWN_CALLS` in the site's `index.html`; articles from `research-feed.json`.

**Switches** are in `src/config.js`: login wall, hidden companies, Discord invite, video, podcast episodes,
webinars, reader quotes, visit counts, paid plan.

**Login, comments and editing**
1. Create a Supabase project and run `supabase.sql` in its SQL editor.
2. Authentication > Email templates: put `{{ .Token }}` in the *Magic Link* and *Confirm signup* templates, so readers get a six-digit code.
3. Copy the project URL and the public `anon` key into `src/config.js`. Never the `service_role` key.
4. Log in on the page once, then run the last line of `supabase.sql` with your email.

**Edit texts**: open `/terminal/#/edit`. Without Supabase, press Download and save the file as `src/texts.json`.

The login wall only hides tabs on screen: the data is inside a public page.
