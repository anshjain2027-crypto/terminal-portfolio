# AJ Terminal

Ansh Jain's investment research and professional portfolio. Plain HTML, CSS and JavaScript: no build step and no dependencies.
Open `index.html`, or run `python3 -m http.server` in this folder and visit http://localhost:8000.

## Updating content

Everything you would normally change is in `content/`. Copy an existing block and edit it; the site picks it up everywhere,
including search, the homepage and the command line.

| To change | Edit |
| --- | --- |
| Homepage text, experience, education, contact, résumé | `content/profile.js` |
| Selected Work | `content/work.js` |
| Investment Journal | `content/research.js` |
| The Casebook | `content/casebook.js` |
| Investment committee memos | `content/memos.js` |
| Model default inputs, peers and transactions | `content/models.js` |
| Deal Simulator stages | `content/simulator.js` |

**Documents.** Put the file in `assets/docs/` and list it under `docs`:

```js
docs: [
  { title: 'Investment thesis', file: 'assets/docs/barosi-thesis.pdf' },
  { title: 'Financial model', file: 'assets/docs/barosi-model.xlsx' }
]
```

PDFs get a preview and a download button. Other files get a download button. Use lowercase file names without spaces.

**Résumé.** Add the PDF to `assets/docs/` and set `resume: { file: 'assets/docs/ansh-jain-resume.pdf' }` in `content/profile.js`.
Until then, the Résumé button opens a printable version built from the same file.

**Logos.** Put them in `assets/logos/`. They sit on a white plate, so use the version made for light backgrounds.

**A new financial model.** Add the calculation to `js/finance.js`, a test to `tests/`, and an entry to the list in `js/models.js`.

## Tests

```bash
node --test tests/*.test.js
```

The tests check the calculations, and that statements in the illustrative memo still match its numbers. Run them after editing
`js/finance.js` or `content/models.js`.
