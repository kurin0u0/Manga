"""Read public Git snapshots or a portable copy of exactly those inputs. Python 3.10+."""
import argparse
import json
import re
import subprocess
from collections import Counter

# PR heads, except R4 which is the integrated main snapshot.
REV = {
    1: "40e847a2a4689131301f49b35b8a584aad9c4e3a",
    2: "4c803ef54fca849b835b67b7512f2b89c02f35b1",
    3: "4ce9e73fc00b8b73b30f365264c9598c5e46aedd",
    4: "0352ed5c607ceecf83b0a7ac4423ba7e216189c8",
    5: "cc03225f24c982c2bc745dc8d5b9d8fdf76f328a",
    6: "6a457d8bad97447fe755bc56fead4da8dc5bb650",
    7: "8846c457aeb68ec40adda24d556d1ef2b0dd3944",
    34: "e961dcd88a98d770d0d005c610c0e4493da76f2b",
}
DIR = dict(enumerate("color cinematic subtext turns evidence transfer director".split(), 1))
DIR[34] = "benchmark-v3"
ARMS = ("base", "trial")


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def index(rows):
    table = {row["id"]: row for row in rows}
    require(len(table) == len(rows), "duplicate id")
    return table


class Source:
    def __init__(self, cache=None):
        self.offline = cache is not None
        self.data = {} if cache is None else cache

    def text(self, r, path):
        key = f"{REV[r]}:{path}"
        if not self.offline and key not in self.data:
            self.data[key] = subprocess.check_output(
                ["git", "--no-lazy-fetch", "show", key]).decode("utf8")
        return self.data[key]

    def get(self, r, file):
        return json.loads(self.text(r, f"eval/{DIR[r]}/{file}.json"))


def catalog(source):
    """Classify files, without assuming that a file equals a page or an event."""
    works = {
        "链锯人": ("csm-", "chainsaw-man-"), "炎拳": ("fp-", "fire-punch-"),
        "再见绘梨": ("ge-", "goodbye-eri-"), "蓦然回首": ("lb-", "look-back-"),
        "17–21": ("ss1721-", "short-stories-17-"), "22–26": ("ss2226-", "short-stories-22-"),
    }
    files = []
    for v in (1, 2, 3):
        report = source.text(34, f"docs/01-requirements/data-reports/fujimoto-manga-study-v{v}-neon.md")
        entries = re.findall(r"^\| `([^`]+\.(?:jpg|png|webp))` \|.*?`([0-9a-f]{12})`", report, re.M)
        require(len(entries) == (41, 74, 37)[v-1], f"manifest V{v}")
        for name, prefix in entries:
            work, = [k for k in works if name.startswith(works[k])]
            if "-cover" in name or name.startswith(("fire-punch-v", "chainsaw-man-v",
                                                     "look-back-zh", "goodbye-eri-zh", "short-stories-")):
                kind = "cover"
            elif "-note-" in name:
                kind = "note"
            elif name == "ge-en-title-smartphone-frame.png":
                kind = "title"
            else:
                kind = "other"
            files.append((name, prefix, v, work, kind))
    require(len({x[0] for x in files}) == len(files), "duplicate file name")
    require(len({x[1] for x in files}) == len(files), "inspect repeated prefix")
    return files


def coverage(source, training, drawn):
    notes = source.text(7, "docs/director/training-astra.md")
    groups = re.findall(r"^\| ([^|]+?) \| ([0-9、]+) \|", notes, re.M)
    buckets = {label: ["TR"+n for n in nums.split("、")] for label, nums in groups}
    require(Counter(i for a in buckets.values() for i in a) == Counter(training.keys()), "training coverage")
    return {k: {"all": len(ids), "drawn": sorted(drawn.intersection(ids)),
                "available": sorted(set(ids)-drawn)} for k, ids in buckets.items()}


def artwork(source):
    get = source.get
    # New files, excluding repeated views and reused versions.
    counts = [len(get(1, "reader")),
              sum(len(get(2, arm+"/prompts")) for arm in ("old", "new")),
              sum(len(get(3, table)) for table in ("new/replay", "old/fresh", "new/fresh")),
              sum("reuse" not in p for k in ("v1", "v2", "proof", "polish")
                  for p in get(4, k+"-pages")["pages"])]
    hashes = []
    for r in (5, 6, 7):
        ids, images = index(get(r, "art")), index(get(r, "artifacts"))
        require(ids.keys() == images.keys() and ids.keys() <= index(get(r, "train")).keys(), "art subset")
        start = len(hashes)
        for key, task in ids.items():
            for arm in ARMS:
                pages = images[key][arm]
                require(len(pages) == task["pages"], "missing art page")
                hashes.extend(p["sha256"] if r == 7 else p for p in pages)
        if r == 5:
            probes = [get(5, "gesture")] + get(5, "layout-followup") + get(5, "action-observations")
            hashes.extend(p["sha256"] for p in probes)
        counts.append(len(hashes)-start)
    require(all(re.fullmatch("[0-9a-f]{64}", h) for h in hashes), "bad art digest")
    require(len(hashes) == len(set(hashes)), "duplicate image")
    return counts, hashes


def votes(judges, arms, ids):
    index(judges)
    require(len(judges) == 2, "expected two readers")
    totals = {}
    for arm in arms:
        by_reader = [index(j[arm]) for j in judges]
        require(all(set(reader) == set(ids) for reader in by_reader), "missing vote")
        rows = [[reader[i]["binary"] for reader in by_reader] for i in ids]
        require(all(re.fullmatch(r"[01]{5}", x) for row in rows for x in row), "binary votes")
        totals[arm] = {i: sum(x.count("1") for x in row) for i, row in zip(ids, rows)}
    return totals

def history(source):
    get, rounds, briefs = source.get, {}, []
    training = {r: index(get(r, "train")) for r in range(4, 8)}
    for r in training:
        tasks = index(get(r, "validation" if r == 4 else "cases"))
        arms = ("v1", "v2") if r == 4 else ARMS
        data = get(r, "validation-judges" if r == 4 else "judges")
        by_arm = votes(data, arms, tasks)
        exam, seal = get(r, "exam"), get(r, "seal")
        total = exam["total"] if r == 7 else exam
        require(exam["skill"] == get(7, "exam")["skill"], "different tested package")
        if r == 7:
            require(seal["fixed"] == get(34, "seal"), "fixed exam changed")
            for k in ("fixed", "open"):
                require(seal[k]["count"] == exam[k]["tasks"], "seal vs used")
            for k in ("tasks", "pages", "sum"):
                require(total[k] == exam["fixed"][k]+exam["open"][k], "exam totals")
            sealed = seal["fixed"]["count"]+seal["open"]["count"]
        else:
            sealed = seal["count"]
        require(sealed == total["tasks"] and sum(total["axes"]) == total["sum"], "exam size")
        require((len(training[r])+len(tasks))*3 == sealed*7, "development split")
        rounds[r] = dict(train=len(training[r]), validation=len(tasks),
                         score=[sum(by_arm[a].values()) for a in arms],
                         sealed=sealed, used=total["tasks"], pages=total["pages"],
                         exam=total["sum"], passed=exam["passed"])
        briefs.extend(t["brief"] for t in tasks.values())
    fixed = index(get(34, "cases"))
    briefs.extend(t["brief"] for t in fixed.values())
    old = index(get(34, "train"))
    require(all(training[7][i]["family"] == row["family"] for i, row in old.items()), "inherited train")
    rehearsed = index(get(7, "rehearsal"))
    require(rehearsed.keys() == training[7].keys() and
            all(x["cut"].strip() and x["risk"].strip() for x in rehearsed.values()), "missing rehearsal")
    # Verify the explicit links. Do not use approximate strings to certify novel stories.
    carry = [row["family"].split()[0] for row in training[5].values()
             if row["family"].split()[0] in training[4]]
    common = {(t["family"], t["lesson"]) for t in training[5].values()}.intersection(
        (t["family"], t["lesson"]) for t in training[6].values())
    transfer = {x["family"] for x in get(5, "criteria")} & {x["family"] for x in training[6].values()}
    family_tags = [tag for group in [get(5, "seal"), get(6, "seal"),
                                   get(7, "seal")["fixed"], get(7, "seal")["open"]]
                   for tag in group["families"]]
    require(len(family_tags) == len(set(family_tags)) == sum(rounds[r]["sealed"] for r in (5, 6, 7)),
            "repeated or missing public family tags")
    distinct = {re.sub(r"\s+", "", brief) for brief in briefs}
    return dict(rounds=rounds, distinctTags=len(family_tags), priorTrain=len(old),
                inherited=[len(set(carry)), len(common)],
                moved=len(transfer), publicUses=len(briefs), distinctText=len(distinct),
                stress=len(fixed), rehearsal=len(rehearsed), unseen=sum(
                    d["sealed"]-d["used"] for d in rounds.values()))


def current(source):
    get = source.get
    records = index(get(7, "cases"))
    ballots = votes(get(7, "judges"), ARMS, records)
    fixed = votes(get(7, "fixed-judges"), ARMS, index(get(34, "cases")))
    decision = get(7, "decision")
    check = get(7, "preferences")
    require(len(index(check)) == 2, "preference readers")
    readers = [index(j["rows"]) for j in check]
    require(all(reader.keys() == records.keys() for reader in readers), "preference rows")
    both, split, net = [], [], [0, 0, 0]
    for key in records:
        if all(ballots[arm][key] == 10 for arm in ARMS):
            both.append(key)
        sides, margins = [], [0, 0, 0]
        for reader in readers:
            row = reader[key]
            sides.append(row["left"])
            require(re.fullmatch("[LR]{3}", row["choice"]), "unexpected preference or tie")
            for k, c in enumerate(row["choice"]):
                sign = 1 if (c == "L") == (row["left"] == "trial") else -1
                net[k] += sign
                margins[k] += sign
        require(set(sides) == set(ARMS), "sides not reversed")
        if margins[1]*margins[2] == -4:
            split.append(key)
    require(net == [x["net"] for x in decision["preferences"]], "preference net")
    pages = [sum(len(b["pages"]) for b in get(7, prefix+arm+"-pages"))
             for prefix in ("", "fixed-") for arm in ARMS]
    images = [row for j in get(7, "images") for row in j["rows"]]
    drawn = set(index(get(7, "art")))
    require(Counter((row["id"], row["version"]) for row in images) ==
            Counter({(i, arm): 2 for i in drawn for arm in ARMS}), "art readers")
    actions = []
    for arm in ARMS:
        require(sum(fixed[arm].values()) == decision["prior"][arm]["validation"]["sum"], "stress votes")
        require(sum(ballots[arm].values()) == decision[arm]["open"]["sum"], "open votes")
        rows = [row["binary"] for row in images if row["version"] == arm]
        axes = [sum(int(row[k]) for row in rows) for k in range(5)]
        require(axes == decision[arm]["images"]["axes"], "art sum")
        actions.append(axes[1])
    cal = index(get(34, "calibration"))
    readers = index(get(7, "calibration"))
    require(all(index(x["predictions"]).keys() == cal.keys() for x in readers.values()), "calibration")
    return dict(doublePerfect=both, opposite=split, overlap=sorted(set(split) & set(both)),
                net=net, fixedScores=[sum(fixed[a].values()) for a in ARMS],
                artAction=actions, artCases=len(drawn), pageCounts=pages,
                calibration=[len(cal), len(readers)], selected=decision["selected"],
                risks=coverage(source, index(get(7, "train")), drawn))


def contrast(source, kind):
    """Count stories whose two versions differ, not readers or panels."""
    rows = {arm: {} for arm in ARMS}
    for judge in source.get(7, kind):
        for arm in ARMS:
            batch = (judge[arm] if kind != "images" else
                     [x for x in judge["rows"] if x["version"] == arm])
            for key, row in index(batch).items():
                rows[arm].setdefault(key, []).append(row["binary"])
    require(rows["base"].keys() == rows["trial"].keys(), "unpaired ballots")
    pairs = {}
    for key in rows["base"]:
        scores = []
        for arm in ARMS:
            ballots = rows[arm][key]
            require(len(ballots) == 2 and all(re.fullmatch("[01]{5}", b) for b in ballots),
                    "two readers expected")
            scores.append([sum(int(b[j]) for b in ballots) for j in range(5)])
        pairs[key] = scores
    return dict(n=len(pairs), wins=sum(sum(b) > sum(a) for a, b in pairs.values()),
                loss=sum(sum(b) < sum(a) for a, b in pairs.values()),
                cancel=[i for i, (a, b) in pairs.items() if a != b and sum(a) == sum(b)],
                changed=[sum(a[j] != b[j] for a, b in pairs.values()) for j in range(5)],
                bothPerfect=[sum(a[j] == b[j] == 2 for a, b in pairs.values()) for j in range(5)],
                bothZero=[sum(a[j] == b[j] == 0 for a, b in pairs.values()) for j in range(5)])


def calculate(source):
    files = catalog(source)
    art, hashes = artwork(source)
    return dict(batches={v: dict(Counter(x[4] for x in files if x[2] == v)) for v in (1, 2, 3)},
                byWork={w: dict(Counter(x[4] for x in files if x[3] == w))
                        for w in sorted({x[3] for x in files})},
                artNew=art, artDigests=len(hashes), history=history(source), r7=current(source),
                discrimination={k: contrast(source, k) for k in ("judges", "fixed-judges", "images")})


def verify(source):
    d = calculate(source)
    h, r = d["history"], d["r7"]
    def assert_snapshot(ok):
        require(ok, "unexpected snapshot totals")

    assert_snapshot(d["artNew"] == [6, 18, 10, 18, 21, 16, 64] and d["artDigests"] == 101)
    assert_snapshot(sum((Counter(x) for x in d["batches"].values()), Counter()) ==
                    {"other": 110, "cover": 38, "note": 3, "title": 1})
    assert_snapshot(h["inherited"] == [10, 4] and h["moved"] == 7)
    assert_snapshot(h["publicUses"] == h["distinctText"] == 60 and h["unseen"] == 0)
    assert_snapshot(h["priorTrain"] == 28 and h["rehearsal"] == 50 and h["stress"] == 21)
    assert_snapshot(r["artCases"] == 7 and r["artAction"] == [2, 2] and r["net"] == [10, -6, -8])
    assert_snapshot(len(r["doublePerfect"]) == 19 and len(r["overlap"]) == 10)
    assert_snapshot(r["calibration"] == [40, 12] and r["fixedScores"] == [155, 151])
    assert_snapshot([len(x["available"]) for x in r["risks"].values()] == [9, 14, 17, 3])
    assert_snapshot(r["pageCounts"] == [120, 120, 105, 105] and r["selected"] == "base")
    assert_snapshot(sum(x["pages"] for x in h["rounds"].values()) == 279)
    assert_snapshot(sum(x["used"] for x in h["rounds"].values()) == 54)
    comparison = d["discrimination"]
    assert_snapshot([x["wins"]+x["loss"] for x in comparison.values()] == [1, 8, 6])
    assert_snapshot(comparison["fixed-judges"]["cancel"] == ["VA10"])
    assert_snapshot(comparison["images"]["bothZero"][1] == 6)
    return d


def negative_tests(source):
    def reject(table, mutate, reason):
        key = f"{REV[7]}:eval/director/{table}.json"
        copy = Source(source.data.copy())
        rows = copy.get(7, table)
        mutate(rows)
        copy.data[key] = json.dumps(rows)
        try:
            calculate(copy)
        except ValueError as ex:
            if str(ex) == reason:
                return
            raise
        raise AssertionError(f"accepted bad fixture {table} / {reason}")

    reject("cases", lambda x: x.append(x[0]), "duplicate id")
    reject("rehearsal", lambda x: x.pop(), "missing rehearsal")
    reject("artifacts", lambda x: x[0]["trial"].pop(), "missing art page")
    reject("artifacts", lambda x: x[0].update(trial=x[0]["base"]), "duplicate image")
    reject("seal", lambda x: x["fixed"].update(count=42), "fixed exam changed")
    reject("exam", lambda x: x["open"].update(tasks=8), "seal vs used")
    reject("judges", lambda x: x[0]["base"].pop(), "missing vote")
    reject("preferences",
           lambda x: index(x[1]["rows"])["D01"].update(left=index(x[0]["rows"])["D01"]["left"]),
           "sides not reversed")


if __name__ == "__main__":
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--test", action="store_true", help="verify snapshot and reject eight broken copies")
    args = p.parse_args()
    src = Source()
    out = verify(src)
    if args.test:
        negative_tests(src)
        print(f"OK · {len(src.data)} public files · 8 negative tests")
    else:
        print(json.dumps(out, ensure_ascii=False, indent=2))
