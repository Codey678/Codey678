"""IsleSim episode renderer (Windows, Mac, Linux).  Usage: python build.py Output_Name"""
import pathlib, shutil, subprocess, sys

HERE = pathlib.Path(__file__).resolve().parent
NAME = sys.argv[1] if len(sys.argv) > 1 else "IsleSim_Episode"
B = HERE / "build"

def run(*a):
    subprocess.run([str(x) for x in a], check=True, cwd=HERE)

if not shutil.which("ffmpeg"):
    sys.exit("ffmpeg not found. Install it and make sure it is on PATH.")
for d in ("frames", "scenes"):
    shutil.rmtree(B / d, ignore_errors=True)
(B / "scenes").mkdir(parents=True)
run(sys.executable, HERE / "shoot.py")
clips = []
for d in sorted(p for p in (B / "frames").iterdir() if p.is_dir()):
    out = B / "scenes" / f"{d.name}.mp4"
    run("ffmpeg", "-nostdin", "-v", "error", "-y", "-framerate", 30, "-i", d / "%05d.jpg",
        "-c:v", "libx264", "-crf", 18, "-preset", "veryfast", "-pix_fmt", "yuv420p", "-r", 30, out)
    clips.append(out)
    print("encoded", d.name, flush=True)
lst = B / "concat.txt"
lst.write_text("".join(f"file 'scenes/{c.name}'\n" for c in clips), encoding="utf-8")
final = B / f"{NAME}.mp4"
run("ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "concat", "-safe", 0, "-i", lst, "-c", "copy", final)
print("DONE ->", final)
