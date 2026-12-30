"""The steps of ci.yml that read a result, with wrong input and the shell that the file sets."""
import os, pathlib, subprocess, sys, tempfile
import yaml
wf = yaml.safe_load(open(sys.argv[1]))
assert wf["defaults"]["run"]["shell"] == "bash"
steps = {s["name"]: s for j in wf["jobs"].values() for s in j.get("steps", []) if s.get("name") and s.get("run")}
assert not [n for n, s in steps.items() if s.get("shell")], "a step sets its own shell"
small = "console.log(1)\n"
import random; random.seed(1); big = "".join(random.choices("abcdefghijklmnopqrstuvwxyz0123456789", k=400000))
page = '<script type="module" src="/assets/index-a.js"></script>'
cases = [
    ("The entry file weighs less than 120 kB with gzip", [
        ("it weighs little", {"build/index.html": page, "build/assets/index-a.js": small}, 0),
        ("it weighs too much", {"build/index.html": page, "build/assets/index-a.js": big}, 1),
        ("no index.html", {"build/assets/index-a.js": small}, 1),
        ("the file that it names is missing", {"build/index.html": page}, 1),
        ("empty index.html", {"build/index.html": "", "build/assets/index-a.js": small}, 1),
        ("no build", {}, 1)]),
    ("The source maps are not published", [
        ("no maps", {"build/index.html": page}, 0),
        ("one map", {"build/assets/a.js.map": "{}"}, 1),
        ("no build", {}, 1)]),
]
bad = 0
for name, tries in cases:
    for what, files, wanted in tries:
        with tempfile.TemporaryDirectory() as box:
            for f, t in files.items():
                p = pathlib.Path(box, f); p.parent.mkdir(parents=True, exist_ok=True); p.write_text(t)
            s = pathlib.Path(box, "step.sh"); s.write_text(steps[name]["run"])
            r = subprocess.run(["bash", "--noprofile", "--norc", "-eo", "pipefail", str(s)], cwd=box, capture_output=True, text=True)
            ok = (r.returncode != 0) == bool(wanted); bad += not ok
            print("ok   " if ok else "WRONG", f"{name[:34]:36}{what:30} ends with {r.returncode}  {r.stdout.strip()[:40]}")
sys.exit(bad > 0)
