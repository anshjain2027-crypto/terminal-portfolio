# AJ Terminal

Ansh Jain's investment research and professional portfolio. Plain HTML, CSS and JavaScript: no build step and no dependencies.
Open `index.html`, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Updating content

Everything you would normally change is in `content/`. Copy an existing block and edit it; the site picks it up everywhere,
including search, the homepage and the command line.

| To change | Edit |
| --- | --- |
| Homepage text, experience, education, contact, résumé | `content/profile.js` |
| Track record chart, career chart, ticker tape | `record`, `timeline` and `ticker` in `content/profile.js` |
| Selected Work | `content/work.js` |
| Investment Journal | `content/research.js` |
| The Casebook | `content/casebook.js` |
| Deal Game text and rounds | `js/game.js` |

**Documents.** Put the file in `assets/docs/` and list it under `docs`:

```js
docs: [
  { title: 'Investment thesis', file: 'assets/docs/barosi-thesis.pdf' }
]
```

PDFs get a preview and a download button. Other files get a download button. Use lowercase file names without spaces.

**Research decks.** Keep each thesis in its own folder, such as `assets/docs/suk-m/`. Name page images `page-1.webp`, `page-2.webp` and so on,
and describe them under `deck` to show a flip-through deck, and the PDF under `docs`.

Use `url` instead of `file` to link to a page elsewhere.

**Selected Work.** Each entry has a `sector`, a `clue` and `types` of work. The board hides the name until the tile is opened,
so keep the name out of the clue.

**Résumé.** Replace `assets/docs/ansh-jain-resume.pdf`. The web version at `#resume` is built from `content/profile.js`, so update both.

**Logos.** Put them in `assets/logos/`. They sit on a white plate, so use the version made for light backgrounds.

## Tests

```bash
node --test tests/*.test.js
```

The tests check the sums behind the Deal Game. Run them after editing `js/deal-math.js`.
