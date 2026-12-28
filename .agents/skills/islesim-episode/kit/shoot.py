import sys, os, json, pathlib
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).parent
OUT  = ROOT / "build" / "frames"
FPS  = 30
W, H = 1920, 1080

def launch(pw, args):
    """Use installed Chrome, then Edge, then Playwright's own Chromium."""
    for channel in ("chrome", "msedge", None):
        try:
            return pw.chromium.launch(channel=channel, args=args)
        except Exception as e:
            err = e
    raise SystemExit(f"No browser found. Run: python -m playwright install chromium\n{err}")

def main(only=None, probe=None):
    with sync_playwright() as pw:
        b = launch(pw, args=["--force-device-scale-factor=1","--hide-scrollbars",
                                     "--disable-lcd-text","--font-render-hinting=none"])
        pg = b.new_page(viewport={"width":W,"height":H}, device_scale_factor=1)
        pg.goto((ROOT/"index.html").as_uri())
        pg.wait_for_function("window.__ready===true", timeout=30000)
        man = pg.evaluate("window.MANIFEST")

        if probe is not None:
            pd = ROOT/"build"/"probe"; pd.mkdir(parents=True, exist_ok=True)
            for si, tt in probe:
                pg.evaluate(f"window.seek({si},{tt})")
                pg.screenshot(path=str(pd/f"p{si}_{tt}.jpg"), type="jpeg", quality=92)
                print("probe", si, tt)
            b.close(); return

        for si, s in enumerate(man):
            if only is not None and si != only: continue
            d = OUT / s["id"]; d.mkdir(parents=True, exist_ok=True)
            n = int(round(s["dur"]*FPS))
            for f in range(n):
                pg.evaluate(f"window.seek({si},{f/FPS})")
                pg.screenshot(path=str(d/f"{f:05d}.jpg"), type="jpeg", quality=92)
            print(f"[{s['id']}] {n} frames", flush=True)
        b.close()

if __name__ == "__main__":
    if len(sys.argv)>1 and sys.argv[1]=="probe":
        main(probe=json.loads(sys.argv[2]))
    elif len(sys.argv)>1:
        main(only=int(sys.argv[1]))
    else:
        main()
