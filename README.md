# Yousuf Ali: Portfolio

React + Vite. No UI libraries. Content lives in `src/data.js` by default and can be managed from an admin dashboard once Supabase is connected.

## Run it

```bash
npm install
npm run dev      # local site
npm run build    # production build in dist/
```

## Editing content

- **Quick way:** edit `src/data.js` and redeploy.
- **Admin dashboard:** add or change projects, hackathons, open source, skills, About and links from a browser, no redeploy needed. Setup below.

## Admin dashboard setup

The admin lives only on `admin.<your-domain>`. The public site reads content from Supabase (falling back to `src/data.js`), and only your login can change it.

1. **Supabase project.** Create one at supabase.com.
2. **Database.** Open `supabase/schema.sql`, replace `YOUR_ADMIN_EMAIL` with your email, and run it in the SQL editor. This creates the table and the rules: anyone can read, only your account can write.
3. **Admin user.** Authentication > Users > Add user (your email + a long password). Then Authentication > Sign In / Providers > turn **off** "Allow new users to sign up". Optional but recommended: enable MFA (TOTP) and add the `aal2` line shown at the bottom of `schema.sql`.
4. **Environment variables.** On Vercel (Project Settings > Environment Variables) add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `.env.example`). The anon key is public by design. Never use the service role key anywhere in this project.
5. **Domain.** Add both `yourdomain.com` and `admin.yourdomain.com` to the same Vercel project. The site detects the `admin.` host and shows the dashboard there. On the main domain the admin does not exist.
6. Redeploy, open `https://admin.yourdomain.com`, sign in.

Local testing: with the env vars in `.env.local`, run `npm run dev` and open `http://localhost:5173/#/admin` (this shortcut only works in dev, never in a production build).

## Contact form

Messages go through Formspree (`https://formspree.io/f/xanawnwy`, set in `src/App.jsx`, override with `VITE_FORM_ENDPOINT`). After sending, the visitor sees an animated "Your message has been sent" tick.

## Security

Basic
- Security headers in `vercel.json` (and `public/_headers` for Netlify / Cloudflare Pages): strict Content Security Policy, HSTS, `nosniff`, no framing, referrer and permissions policies, cross-origin isolation.
- No secrets in the repo. `.env*` is git-ignored. Only the public anon key is used in the browser.
- External links open in a new tab with `rel="noopener noreferrer"`.
- Contact form has a honeypot field, input length limits and a 30 second cooldown, plus Formspree's own spam filtering.

Advanced
- Row Level Security: the database itself rejects writes from anyone except your admin email (and optionally requires MFA).
- Admin host is noindexed (`X-Robots-Tag`, meta robots) and served with `no-store`.
- Admin login: failed attempts lock the form with growing delays, the session lives in `sessionStorage` (gone when the tab closes), tokens refresh automatically, and an idle timeout signs you out after 15 minutes.
- Content coming from the database is sanitized: only `https:`, `http:`, `mailto:` and `#` links are allowed, so a bad value can never become a `javascript:` link. React escapes all text.
- The admin code is a separate lazy chunk, only fetched on the admin host.
- Check dependencies regularly with `npm audit`.
