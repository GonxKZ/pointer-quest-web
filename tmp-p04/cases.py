"""Runs the real step of security.yml with reports made up for it. Use: cases.py <security.yml> [...]"""
import json, os, pathlib, subprocess, sys, tempfile
import yaml

good = {"runs": [{"results": []}]}
problem = {"runs": [{"results": [{"ruleId": "js/x", "message": {"text": "bad"}, "locations": [
    {"physicalLocation": {"artifactLocation": {"uri": "src/a.ts"}, "region": {"startLine": 3}}}]}]}]}
cases = {
    "good, without problems": ({"js.sarif": json.dumps(good)}, 0),
    "good, in several lines": ({"js.sarif": json.dumps(good, indent=2) + "\n"}, 0),
    "with a problem": ({"js.sarif": json.dumps(problem)}, 1),
    "empty, 0 bytes": ({"js.sarif": ""}, 1),
    "only spaces": ({"js.sarif": "\n  \n"}, 1),
    "without runs": ({"js.sarif": '{"runs": []}'}, 1),
    "without the key of the runs": ({"js.sarif": "{}"}, 1),
    "cut in half": ({"js.sarif": json.dumps(problem)[:40]}, 1),
    "none": ({}, 1),
    "a good one and an empty one": ({"a.sarif": json.dumps(good), "b.sarif": ""}, 1),
    "an empty one and a good one": ({"a.sarif": "", "b.sarif": json.dumps(good)}, 1),
    "a good one and one with a problem": ({"a.sarif": json.dumps(good), "b.sarif": json.dumps(problem)}, 1),
}
total = 0
for path in sys.argv[1:]:
    workflow = yaml.safe_load(open(path))
    step = next(s for s in workflow["jobs"]["codeql"]["steps"] if s.get("name") == "Fail if the pull request adds a problem")
    shell = step.get("shell") or workflow["jobs"]["codeql"].get("defaults", {}).get("run", {}).get("shell") or workflow.get("defaults", {}).get("run", {}).get("shell")
    # What GitHub runs on Linux with and without shell: bash
    order = ["bash", "--noprofile", "--norc", "-eo", "pipefail"] if shell == "bash" else ["bash", "-e"]
    print(f"== {path}  [{' '.join(order)}]")
    for name, (files, wanted) in cases.items():
        with tempfile.TemporaryDirectory() as box:
            folder = pathlib.Path(box, "findings"); folder.mkdir()
            for file, text in files.items(): (folder / file).write_text(text)
            script = pathlib.Path(box, "step.sh"); script.write_text(step["run"])
            r = subprocess.run([*order, str(script)], cwd=box, env=os.environ | {"FINDINGS": str(folder)}, capture_output=True, text=True)
            ok = (r.returncode != 0) == bool(wanted)
            total += not ok
            print(f"{'ok   ' if ok else 'WRONG'} {name:34} ends with {r.returncode}  {(r.stderr.strip().splitlines() or [''])[-1][:80]}")
sys.exit(total > 0)
