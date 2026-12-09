"""Flags of the chart's polities, from the Wikidata snapshot (sources/wikidata-flags.json).

    python3 flags.py <data_dir> [--report]

Writes `<region>/_flags.json` for every built region: for each polity, the runs of years in which a
flag is shown and which Commons file it is. A flag is shown only for the years it belongs to:

1. A statement with a start (P580) or end (P582) qualifier counts for those years. A missing bound
   is the polity's own start or end; a decade or century is read as its whole range.
2. An undated statement counts for the years its file title gives, as in "Flag of Spain (1873–1874).svg",
   "… until 1842", "… (pre 1808)".
3. Any other undated statement counts for the polity's whole existence only when the polity starts in
   1500 or later. Before that, Wikidata's undated flags of a state are mostly modern regional or
   municipal flags, emblems or reconstructions (Magyars → today's flag of Hungary, the Kingdom of
   Northumbria → the county flag), so they are left out.
4. Files whose title calls them fictitious, imaginary, hypothetical or a reconstruction are left out,
   dated or not, and so are files that are not images. `sources/flag-rules.json` lists hand exclusions,
   each with its reason.

Where several statements count in the same year, a dated one wins over an undated one, then the
preferred rank, then the most recent start. Runs are clipped to the polity's years and to the chart.
"""
import hashlib, json, os, re, sys

sys.path.insert(0, os.path.dirname(__file__))
from wikidata import year_range  # noqa: E402

REGIONS = ["europe", "americas", "oceania", "africa-middle-east", "asia"]
CHART = (-3400, 2024)
EARLY_MODERN = 1500
IMAGE = re.compile(r"\.(svg|png|jpe?g|gif)$", re.I)
NOT_A_FLAG = re.compile(r"fictitious|fictional|imaginary|hypothetical|reconstruct", re.I)
DASH = r"\s*[–\-]\s*"
TITLE_RANGE = re.compile(r"\b(1\d{3}|[89]\d{2})" + DASH + r"(1\d{3}|20[0-2]\d)\b")
TITLE_UNTIL = re.compile(r"\b(?:until|pre|before)\s+(1\d{3})\b", re.I)


def commons_dir(name):
    """Commons stores a file under the first one and two hex digits of the MD5 of its name."""
    h = hashlib.md5(name.replace(" ", "_").encode()).hexdigest()
    return f"{h[0]}/{h[:2]}"


def title_years(name):
    m = TITLE_RANGE.search(name)
    if m and int(m.group(1)) <= int(m.group(2)):
        return int(m.group(1)), int(m.group(2))
    m = TITLE_UNTIL.search(name)
    if m:
        return None, int(m.group(1))
    return None


def candidates(polity, statements, rules):
    """(from, to, statement, basis) for every statement that counts somewhere in the polity's years."""
    start, end = polity["years"]
    out, dropped = [], []
    for st in statements:
        f = st["file"]
        why = None
        if not IMAGE.search(f):
            why = "not an image"
        elif NOT_A_FLAG.search(f):
            why = "title says it is not a real flag"
        elif f in rules["files"] or (polity["id"], f) in rules["pairs"]:
            why = "hand exclusion: " + (rules["files"].get(f) or rules["pairs"][(polity["id"], f)])
        if why:
            dropped.append((f, why))
            continue
        if "from" in st or "to" in st:
            lo = year_range(*st["from"])[0] if "from" in st else start
            hi = year_range(*st["to"])[1] if "to" in st else end
            basis = "dated"
        else:
            t = title_years(f)
            if t:
                lo, hi = t[0] if t[0] is not None else start, t[1]
                basis = "title"
            elif start >= EARLY_MODERN:
                lo, hi, basis = start, end, "undated"
            else:
                dropped.append((f, f"undated, and the state starts before {EARLY_MODERN}"))
                continue
        lim = rules["limits"].get((polity["id"], f)) or rules["limits"].get((None, f))
        if lim:
            lo, hi = max(lo, lim.get("from", lo)), min(hi, lim.get("to", hi))
            rules.setdefault("used", set()).add((lim.get("polity"), f))
        lo, hi = max(lo, start, CHART[0]), min(hi, end, CHART[1])
        if lo > hi:
            dropped.append((f, "its years fall outside the state's"))
            continue
        out.append((lo, hi, st, basis))
    return out, dropped


def runs(cands):
    """Non-overlapping runs of years, each with the statement that wins there."""
    rank = {"dated": 2, "title": 1, "undated": 0}
    cuts = sorted({c[0] for c in cands} | {c[1] + 1 for c in cands})
    out = []
    for a, b in zip(cuts, cuts[1:]):
        here = [c for c in cands if c[0] <= a and b - 1 <= c[1]]
        if not here:
            continue
        lo, hi, st, basis = max(here, key=lambda c: (rank[c[3]], c[2]["rank"] == "preferred", c[0], -c[1]))
        f = st["file"]
        if out and out[-1]["file"] == f and out[-1]["to"] == a - 1:
            out[-1]["to"] = b - 1
        else:
            out.append({"from": a, "to": b - 1, "file": f, "dir": commons_dir(f), "basis": basis})
    return out


def main(data_dir, report=False):
    snap = json.load(open(os.path.join(data_dir, "sources", "wikidata-flags.json")))
    rules_path = os.path.join(data_dir, "sources", "flag-rules.json")
    raw = json.load(open(rules_path)) if os.path.exists(rules_path) else {}
    rules = {
        "files": {r["file"]: r["reason"] for r in raw.get("exclude", []) if "polity" not in r},
        "pairs": {(r["polity"], r["file"]): r["reason"] for r in raw.get("exclude", []) if "polity" in r},
        "limits": {(r.get("polity"), r["file"]): r for r in raw.get("limit", [])},
    }
    used = set()
    total = {"polities": 0, "runs": 0, "dropped": 0}
    for region in REGIONS:
        path = os.path.join(data_dir, region, "_polities.json")
        if not os.path.exists(path):
            continue
        flags, dropped = {}, []
        for p in json.load(open(path))["polities"]:
            q = (p.get("wd") or {}).get("id")
            sts = snap["items"].get(q) if q else None
            if not sts:
                continue
            cands, drop = candidates(p, sts, rules)
            dropped += [(p["id"], *d) for d in drop]
            used.update((p["id"], d[0]) for d in drop if d[1].startswith("hand exclusion"))
            r = runs(cands)
            if r:
                flags[p["id"]] = r
        head = {
            "region": region,
            "source": "wikidata",
            "retrieved": snap["retrieved"],
            "note": "Flags shown in the chart's blocks: for each polity, runs of years [from, to] with the Commons "
                    "file of its flag (Wikidata P41) and the file's directory on upload.wikimedia.org. basis: "
                    "dated (the statement's start/end), title (years in the file title), undated (a state "
                    "starting in 1500 or later). See tools/flags.py for the rules.",
        }
        lines = ",\n".join(f"  {json.dumps(k, ensure_ascii=False)}: {json.dumps(v, ensure_ascii=False, separators=(',', ':'))}"
                           for k, v in sorted(flags.items()))
        with open(os.path.join(data_dir, region, "_flags.json"), "w") as f:
            f.write(json.dumps(head, ensure_ascii=False)[:-1] + ',\n "flags": {\n' + lines + "\n}}\n")
        n = sum(len(v) for v in flags.values())
        total["polities"] += len(flags)
        total["runs"] += n
        total["dropped"] += len(dropped)
        print(f"{region}: {len(flags)} polities with a flag, {n} runs; {len(dropped)} statements left out")
        if report:
            for d in dropped:
                print("   -", " | ".join(d))
    print("total:", total)
    stale = [k for k in rules["pairs"] if k not in used] + [k for k in rules["limits"] if k not in rules.get("used", set())]
    if stale:
        print("rules that matched nothing:", stale)


if __name__ == "__main__":
    main(sys.argv[1], "--report" in sys.argv)
