# robertbattle.com

Static personal site hosted on GitHub Pages from this public repository. No framework or build step for the main site: plain HTML, one stylesheet (`styles.css`), and small scripts.

## Files

- `index.html`: about page. `resume.html`: web resume with a PDF link. Each has its typing-headline script inline.
- `headline.js`: the same typing-headline script as a shared file, used by the ENGL 300 pages.
- `scramble.js`: scramble effect on `$ ` and `[ ]` links. `sweep.js`: highlight on `[ heading ]` hover. `lines.js`: animated header and footer lines.
- `fonts/`: Gilmer Light and Gilmer Regular (woff2).
- `CNAME`: custom domain.

## Text conventions

| Element | Style | Example |
| --- | --- | --- |
| Headline (h1) | `// ` prefix, normal case | // Hello, my name is Robert. |
| Section heading (h2) | `[ lowercase ]` | [ experience ] |
| Entry title (h3) | `> ` prefix, normal case | > Business Analyst Intern, Product |
| Header nav links | `$ lowercase` | $ about, $ resume, $ engl300 |
| Contact links | `$ lowercase` | $ email, $ linkedin |
| In-text names | wrapped in `{ }` | {SLKone} |

Code tokens (nav, section headings, contact links) are lowercase. Content uses normal case. Proper nouns and acronyms keep their capitalization.

Spelling: British for -our, -re, -ce nouns (-se verbs), -ogue, Latin/Greek digraphs, silent e kept before suffixes (ageing, judgement), grey; American for -ize/-yze, L conventions (traveled, fulfill), and everything else. British punctuation (single quotes, punctuation outside closing quotes) with the Oxford comma. Spellings inside code and identifiers stay as they are.

## Typography

Family: Gilmer.

| Role | Weight | Size |
| --- | --- | --- |
| Headline (h1) | Light | 64px, shrinking on narrow columns (see `styles.css`) |
| Section heading (h2) | Regular | 37px, shrinking on narrow columns |
| Entry title (h3) | Regular | 26px |
| Body, nav, links, footer | Regular | 22px |

## Colour

- Background: #FBF7FF
- Text: #150D20
- Links (no underline except on hover): #3A2258
- Header and footer lines: #3A2258
- `[ heading ]` hover highlight: #3A2258 background, #FBF7FF text
- Palette colours not in use: #221433, #53317A, #5F388D

## Design rules

Build only what is asked, in its plainest form, consistent with the existing pages. No added sections, placeholder content, icons, gradients, shadows, rounded corners, cards, pills, or new animations unless requested. When a choice is unavoidable, use the browser default.

## ENGL 300 section

- `engl300/index.html`: public sitemap linking to resume, cover letter, recommendation report, and editing. Linked from the header as `$ engl300`.
- `engl300/resume.html`, `cover-letter.html`, `recommendation-report.html`, `editing.html`: generated, password-protected pages. Never edit these directly; edit the sources and rebuild.
- `_engl300/src/`: unencrypted page sources and PDFs. Gitignored. Must never be committed, because the repository is public. `{{base64:name.pdf}}` in a source page is replaced with that PDF from `src/` at build time.
- `_engl300/template.html`: StatiCrypt password page in the site's design.
- `_engl300/build.js`: encrypts every `src/*.html` into `engl300/`. The password page takes its `<title>` and headline from the source page.
- `_engl300/.staticrypt.json`: salt, created on the first build. Committed (not secret); keeping it lets 'Remember me' unlock all pages with one password.
- `engl300/pdf.js`: turns the embedded base64 PDF into a blob URL for the viewer and the `[ download pdf ]` link after decryption. The viewer's own download button names the file after the blob's random id; the link's `download` attribute gives the readable name. Do not serve the PDF from a path through a service worker: Chrome's viewer re-fetches that path from the network on download, which returns GitHub's 404 page. `pdf.js` also unregisters the service worker an earlier version installed.
- The ENGL 300 resume is separate from `/resume.html` and `/resume.pdf`. Neither links to or reuses the other.
- Underscore folders are not published by GitHub Pages (Jekyll). Do not add a `.nojekyll` file.

Build (PowerShell, from the repo root):

```
cd _engl300; npm install; cd ..
$env:STATICRYPT_PASSWORD="..."; node _engl300/build.js
```

Passwords under 14 characters trigger an interactive confirmation prompt. Ask for the password; never write it to a file or commit it.

Pending: framing statements for each artifact, and the editing page content (subject editing and copyediting documents with framing statements).

## Git

Do not commit or push unless asked.
