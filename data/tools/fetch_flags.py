"""Snapshot of the flags Wikidata records for the chart's polities (CC0).

    python3 fetch_flags.py <data_dir>

Reads every region's `_polities.json`, takes the Wikidata item each polity links to (`wd.id`, the
item the link check kept) and asks the Wikidata Query Service for its "flag image" statements
(P41): the Commons file, the statement's rank, its start and end time qualifiers (P580 / P582)
and any sourcing circumstances (P1480). Deprecated statements are left out.

Writes `<data_dir>/sources/wikidata-flags.json`. `tools/flags.py` turns it into each region's
`_flags.json`; nothing reads the live service at build time.
"""
import json, os, sys, time, hashlib, urllib.parse
from datetime import date

sys.path.insert(0, os.path.dirname(__file__))
import wikidata  # noqa: E402

REGIONS = ["europe", "americas", "oceania", "africa-middle-east", "asia"]
WD = "http://www.wikidata.org/entity/"
FILEPATH = "http://commons.wikimedia.org/wiki/Special:FilePath/"


def rdf_year(value):
    """Year of an xsd:dateTime from the query service, in the chart's numbering (no year 0).
    The RDF export numbers years astronomically (XSD 1.1: 0 = 1 BCE), so -0752 is 753 BCE."""
    neg = value.startswith("-")
    y = int(value.lstrip("-").split("-")[0])
    return -(y + 1) if neg else (y if y else -1)


def commons_name(url):
    return urllib.parse.unquote(url[len(FILEPATH):]).replace("_", " ")


def query(qids):
    vals = " ".join(f"wd:{q}" for q in qids)
    return wikidata.sparql(f"""
SELECT ?item ?st ?file ?rank ?start ?sp ?end ?ep ?circ WHERE {{
  VALUES ?item {{ {vals} }}
  ?item p:P41 ?st .
  ?st ps:P41 ?file ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  OPTIONAL {{ ?st pqv:P580 [ wikibase:timeValue ?start ; wikibase:timePrecision ?sp ] }}
  OPTIONAL {{ ?st pqv:P582 [ wikibase:timeValue ?end ; wikibase:timePrecision ?ep ] }}
  OPTIONAL {{ ?st pq:P1480 ?circ }}
}}""")


def used_by(file_iris):
    vals = " ".join(f"<{u}>" for u in file_iris)
    return wikidata.sparql(f"""
SELECT ?file ?other ?inc ?ip WHERE {{
  VALUES ?file {{ {vals} }}
  ?other p:P41 ?st . ?st ps:P41 ?file ; wikibase:rank ?rank .
  FILTER(?rank != wikibase:DeprecatedRank)
  OPTIONAL {{ ?other p:P571/psv:P571 [ wikibase:timeValue ?inc ; wikibase:timePrecision ?ip ] }}
}}""")


def main(data_dir):
    items = {}
    for r in REGIONS:
        path = os.path.join(data_dir, r, "_polities.json")
        if not os.path.exists(path):
            continue
        for p in json.load(open(path))["polities"]:
            q = (p.get("wd") or {}).get("id")
            if q:
                items.setdefault(q, set()).add(p["id"])
    qids = sorted(items, key=lambda q: int(q[1:]))
    statements, iris = {}, {}
    for i in range(0, len(qids), 200):
        for row in query(qids[i:i + 200]):
            q = row["item"][len(WD):]
            st = statements.setdefault(q, {}).setdefault(row["st"], {
                "file": commons_name(row["file"]),
                "rank": row["rank"].rsplit("#", 1)[1].replace("Rank", "").lower(),
            })
            iris[st["file"]] = row["file"]
            if "start" in row and "from" not in st:
                st["from"] = [rdf_year(row["start"]), int(row["sp"])]
            if "end" in row and "to" not in st:
                st["to"] = [rdf_year(row["end"]), int(row["ep"])]
            if "circ" in row:
                st.setdefault("circumstances", [])
                c = row["circ"][len(WD):]
                if c not in st["circumstances"]:
                    st["circumstances"].append(c)
        print(f"  {min(i + 200, len(qids))} of {len(qids)} items", file=sys.stderr)
    # Which other items use the same files, and since when they exist: an undated flag that is also the flag
    # of something founded after a state ended (a modern region, party or town) is not that state's flag.
    files = sorted(iris)
    used = {}
    for i in range(0, len(files), 150):
        for row in used_by([iris[f] for f in files[i:i + 150]]):
            f = commons_name(row["file"])
            other = row["other"][len(WD):]
            u = used.setdefault(f, {}).setdefault(other, {"id": other})
            if "inc" in row and "inception" not in u:
                u["inception"] = [rdf_year(row["inc"]), int(row["ip"])]
        print(f"  {min(i + 150, len(files))} of {len(files)} files", file=sys.stderr)
    out = {
        "retrieved": date.today().isoformat(),
        "source": "Wikidata Query Service, property P41 (flag image)",
        "license": "CC0 1.0 (Wikidata); the images are files on Wikimedia Commons, each under its own licence",
        "note": "Non-deprecated P41 statements of every item a polity links to (wd.id), with their rank, "
                "start (P580) and end (P582) qualifiers as [year, precision] (negative = BCE) and sourcing "
                "circumstances (P1480). `usedBy` lists, for every file, the items whose P41 is that file, with their "
                "inception (P571), so tools/flags.py can tell a state's own flag from a later one that reuses the file.",
        "items": {},
        "usedBy": {f: sorted(v.values(), key=lambda u: int(u["id"][1:])) for f, v in sorted(used.items())},
    }
    for q in qids:
        sts = list(statements.get(q, {}).values())
        if sts:
            out["items"][q] = sorted(sts, key=lambda s: (s.get("from", [-10**6])[0], s["file"]))
    dest = os.path.join(data_dir, "sources", "wikidata-flags.json")
    with open(dest, "w") as f:
        json.dump(out, f, ensure_ascii=False, indent=1)
        f.write("\n")
    n = sum(len(v) for v in out["items"].values())
    print(f"{dest}: {len(out['items'])} of {len(qids)} items have a flag ({n} statements)")


if __name__ == "__main__":
    main(sys.argv[1])
