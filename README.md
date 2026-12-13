# Pato Kuoi Madia — news & media website

A complete, static news site in plain HTML, CSS and JavaScript. No build step, no framework, no database. Upload the folder to any host and it works.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Front page: breaking ticker, lead story + top stories, latest news, sport slider, entertainment magazine grid, community list, videos, photo gallery, trending sidebar, newsletter |
| `article.html?id=…` | Single story with author, share buttons, tags, related stories and comments |
| `category.html?cat=…` / `?q=…` | Section pages and search results, with filtering, sorting and “load more” |
| `about.html` | Story, mission, numbers and team |
| `contact.html` | Contact form, advertising enquiry form, map, phone / WhatsApp / email |
| `admin.html` | Staff dashboard: write stories, upload photos, set the lead and breaking news |

## Editing content

### 1. The dashboard (no coding)
Open `/admin.html`, sign in with the passcode **`pato2026`** (change it at the top of `js/admin.js`).

- **New story** — headline, section, author, date, summary, body text, photo (choose a sample photo or upload your own; uploads are compressed automatically), tags, and the *Front-page lead* / *Breaking news* / *Trending* switches.
- Body text: leave a **blank line** between paragraphs. Start a line with `## ` to make a subheading.
- **Export data.js** downloads a `data.js` file containing everything you have written. Upload it to the `js/` folder, replacing the old one — that is what publishes your changes to every reader.

> The dashboard saves to the browser you are using, so treat it as a writing desk, not the live site: write, then export and upload `data.js`. Two people editing on two phones will not see each other's drafts.

### 2. Editing the files directly
All sample content lives in `js/data.js`: stories, categories, videos, gallery photos, team members and the site's phone number, email and social links. Replace the sample South Sudan stories with real ones; keep the same shape.

Photos go in `images/`. `images/opt/` holds the compressed 640 px and 1440 px versions the site loads — if you add a new photo, save it twice, as `name-640.jpg` and `name-1440.jpg`, then refer to it in `data.js` as `image: "name"`.

## Publishing

The site is plain files, so any static host works:

- **GitHub Pages** — push the repository, then Settings → Pages → deploy from branch `main`, folder `/`. Add a `CNAME` file containing your domain for a custom address.
- **Netlify / Cloudflare Pages** — drag the folder in, or connect the repository. No build command, publish directory `/`.
- **cPanel / shared hosting** — upload everything to `public_html`.

After publishing:
1. Replace `https://patokuomadia.com` in `sitemap.xml` with your real address.
2. Change the passcode in `js/admin.js`.
3. Update the phone number, email and social links in `js/data.js` (`site`) and in the footer of each page.

### Clean URLs (optional)
Pages are served as `article.html?id=…`. On Apache hosting you can add a `.htaccess` rule, and on nginx a `try_files`/`rewrite` rule, to hide the `.html` part. The site works either way.

## Built for slow connections

- Every photo is compressed and served at two sizes; cards lazy-load and reserve their space so the page does not jump.
- **Data saver** (the lightning button in the header) loads the small version of large images and turns off motion.
- Facebook feeds and the map load only when tapped.
- A service worker (`sw.js`) caches the pages you visit, so recently read stories open again without data. It also makes the site installable on a phone home screen (`manifest.webmanifest`).
- No external fonts, icon packs or analytics scripts.

## What still needs a service

These work in the browser but are not shared between devices yet — connect a small backend or a form/newsletter service when you are ready:

- Comments are stored on the reader's own device.
- Contact and advertising forms open the visitor's email app (`mailto:`) instead of sending from the site.
- Newsletter sign-ups are kept in the browser until you connect a provider (Mailchimp, Buttondown, a WhatsApp channel).

## Project layout

```
index.html · article.html · category.html · about.html · contact.html · admin.html
css/style.css
js/data.js      sample content (edit this)
js/store.js     content access + formatting
js/app.js       shared behaviour (theme, data saver, search, ticker, lightbox, share)
js/home.js · js/article.js · js/category.js · js/contact.js · js/admin.js
js/icons.js     inline SVG icons
images/         original photos · images/opt/ compressed versions
sw.js · manifest.webmanifest · sitemap.xml · robots.txt
```
