# Publish gate for a creator's Posts

`validate.mjs` checks what the Posts tab (`/slides/internal/@<handle>/posts`) will show before anyone sees it. For every
post in `<handle>/analysis.json` `posts` (less those hidden in `<handle>/trained/page.json`):

| code | what it catches |
| --- | --- |
| `missing` | a cover or slide the post lists isn't in the store (the page asks for `.jpg` wherever a `.png` was written) |
| `small` | a picture under 720 wide: a preview or grid thumbnail, not the full picture |
| `dim` | a cover whose brightest 2% sit under 140 (captured under Instagram's grey overlay) |
| `ig-ui` | a phone-screen-shaped picture, or a feed picture taller than 3:4 with flat bars at both ends: a screenshot of Instagram |
| `no-analysis`, `bad-json`, `no-posts`, `no-slides` | the analysis itself is missing or empty |

Run it whenever `analysis.json` or `examples/` change, before saying they're done:

```bash
# the private store (token from the gitignored env file; never printed)
node --env-file=.env.development.local scripts/audit-gate/validate.mjs <handle> [<handle> …]
# a local folder laid out like audit-data/files
node scripts/audit-gate/validate.mjs --local audit-data/files <handle>
```

It exits 1 with one line per problem, 2 when it couldn't run. `scripts/audit-upload.mjs` runs it on the local copy
of every creator whose posts changed and uploads nothing if it fails (`--no-gate` to override).
The thresholds and their measurements are in `checks.mjs`.
