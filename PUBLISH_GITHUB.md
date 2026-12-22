# How this site is published
- `nightly.py` on the PC downloads new stats, rebuilds the site, checks it and uploads it. By hand: `py nightly.py`. Last result: `py nightly.py --status`.
- The pages are on the `live` branch, which is replaced each time, so old copies do not pile up. `main` holds only the publishing workflow and a one-line note.
- The public copy shows the NHL and NFL only, with plain team badges (`leagues.py`).
