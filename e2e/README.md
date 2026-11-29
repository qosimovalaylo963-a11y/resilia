# Browser end-to-end run (optional)

`play.py` drives the real game in Chromium with Playwright: the intro, the nickname screen, campaign stages 1, 2 and 5, the new stages 8–10, hotkeys, a disaster warning and its report, a Tashkent sandbox with land expansion, the SDG dashboard and report export, the Uzbek language, save and continue, and a narrow screen. It finishes with 63 checks and requires zero console errors.

```bash
pip install playwright && python -m playwright install chromium
npm run dev                                   # in another terminal
python e2e/play.py http://localhost:5173/     # screenshots go to e2e/shots/
```

The test reads game state through `window.__RESILIA__`. That handle only exists in development builds.
