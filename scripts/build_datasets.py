#!/usr/bin/env python3
from __future__ import annotations

import csv
import html
import json
import re
import time
import urllib.request
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATA.mkdir(exist_ok=True)
UA = {"User-Agent": "Mozilla/5.0 (scholarship-criteria-research)"}

QS_URL = "https://studyabroad.careers360.com/articles/qs-world-university-rankings"
SCHOLARS4DEV_URL = "https://www.scholars4dev.com/8801/worlds-top-100-universities-international-scholarships/"
KHS_COHORT_URL = "https://knight-hennessy.stanford.edu/scholars/2025-cohort"
KHS_BASE = "https://knight-hennessy.stanford.edu"

SIGNALS = {
    "academic_excellence": ["summa cum laude", "magna cum laude", "honors", "honours", "prize", "award", "scholarship", "gpa", "dean"],
    "research_publication": ["research", "publication", "published", "journal", "thesis", "lab", "conference", "patent"],
    "leadership_initiative": ["founded", "co-founded", "launched", "led ", "leader", "initiative", "director", "president", "captain"],
    "community_public_service": ["community", "underserved", "public", "service", "nonprofit", "equity", "advocacy", "policy", "volunteer"],
    "global_cross_cultural": ["global", "international", "refugee", "migration", "country", "countries", "diaspora", "multilingual"],
    "professional_impact": ["worked", "consultant", "engineer", "company", "startup", "business", "government", "military", "hospital"],
}

CATEGORY_MAP = {
    "United States": "need-based aid common at elite private universities; external fellowships; limited merit for internationals",
    "United Kingdom": "central university scholarships, college scholarships, external awards (Rhodes, Chevening, Commonwealth, Clarendon, Gates Cambridge)",
    "Switzerland": "excellence/master scholarships and canton/foundation support; fewer undergraduate full rides",
    "Singapore": "bonded government/university scholarships, ASEAN/STEM awards, research scholarships",
    "Hong Kong SAR": "entrance merit scholarships and postgraduate studentships",
    "China (Mainland)": "Chinese Government Scholarship, university scholarships, Schwarzman/Yenching-style leadership programs",
    "Australia": "international merit scholarships, research training scholarships, Australia Awards",
    "Canada": "entrance merit awards, need/merit mix, major named awards (e.g., Pearson at Toronto)",
    "Japan": "MEXT, JASSO/university scholarships, research fellowships",
    "South Korea": "Global Korea Scholarship and university international scholarships",
    "Netherlands": "Holland/NL scholarships, university excellence scholarships",
    "France": "Eiffel and institution-specific graduate scholarships",
    "Germany": "DAAD, Deutschlandstipendium, foundation scholarships",
}


def fetch(url: str) -> str:
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=45) as r:
        return r.read().decode("utf-8", "ignore")


def clean(s: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", s))).strip()


def extract_first_table(html_text: str) -> list[dict[str, str]]:
    table = re.findall(r"<table.*?</table>", html_text, flags=re.S | re.I)[0]
    rows = []
    for tr in re.findall(r"<tr.*?</tr>", table, flags=re.S | re.I):
        cells = [clean(c) for c in re.findall(r"<t[dh].*?</t[dh]>", tr, flags=re.S | re.I)]
        if cells:
            rows.append(cells)
    header = rows[0]
    return [dict(zip(header, r)) for r in rows[1:101]]


def parse_scholarship_links(html_text: str) -> dict[str, str]:
    links = {}
    for href, label_html in re.findall(r"<a[^>]+href=[\"']([^\"']+)[\"'][^>]*>(.*?)</a>", html_text, flags=re.S | re.I):
        label = clean(label_html)
        if label and any(k in label.lower() for k in ["university", "college", "institute", "eth", "ucl", "kcl", "scholarships"]):
            links[label.lower()] = href
    return links


def scholarship_link_for(university: str, links: dict[str, str]) -> str:
    u = university.lower()
    aliases = {
        "massachusetts institute of technology (mit)": "massachusetts institute of technology",
        "california institute of technology (caltech)": "california institute of technology",
        "eth zurich - swiss federal institute of technology": "eth zurich",
        "national university of singapore (nus)": "national university of singapore",
        "nanyang technological university, singapore (ntu)": "nanyang technological university",
        "ucl": "university college london",
        "the university of hong kong": "the university of hong kong",
    }
    needles = [u, aliases.get(u, "")]
    # also strip parentheticals and leading the
    needles.append(re.sub(r"\s*\([^)]*\)", "", u).strip())
    needles.append(needles[-1].removeprefix("the "))
    for n in [x for x in needles if x]:
        for label, href in links.items():
            if n in label or label in n:
                return href
    return ""


def build_top100() -> list[dict[str, str]]:
    qs = extract_first_table(fetch(QS_URL))
    links = parse_scholarship_links(fetch(SCHOLARS4DEV_URL))
    out = []
    for row in qs:
        uni, country, rank = row["University"], row["Country"], row["Ranking 2026"].replace("=", "")
        out.append({
            "qs_2026_rank": rank,
            "university": uni,
            "country": country,
            "scholarship_landscape": CATEGORY_MAP.get(country, "check university scholarship portal plus government/external fellowships"),
            "primary_criteria_to_evidence": "academic fit; grades/research; leadership/initiative; public/community impact; essays showing purpose; strong recommendations; English readiness; funding fit",
            "scholarship_url_seed": scholarship_link_for(uni, links),
            "ranking_source": QS_URL,
        })
    return out


def parse_khs_bio(page: str) -> str:
    m = re.search(r'<div class="su-wysiwyg-text paragraph stanford-wysiwyg text-long label-hidden">(.*?)</div>', page, flags=re.S)
    return clean(m.group(1)) if m else ""


def build_khs_profiles(limit: int = 82) -> list[dict[str, str]]:
    cohort = fetch(KHS_COHORT_URL)
    people = []
    seen = set()
    for href, name_html in re.findall(r'<a href="(/people/[^"]+)"[^>]*>(.*?)</a>', cohort, flags=re.S):
        name = clean(name_html)
        if name and href not in seen:
            seen.add(href)
            people.append((href, name))
    profiles = []
    for i, (href, name) in enumerate(people[:limit], 1):
        page = fetch(urljoin(KHS_BASE, href))
        degree_m = re.search(r'su-person-short-title string label-hidden">(.*?)</div>', page, flags=re.S)
        degree = clean(degree_m.group(1)) if degree_m else ""
        loc_m = re.search(r'su-person-full-title.*?2025 Cohort<br\s*/?>\s*(.*?)</div>', page, flags=re.S)
        location = clean(loc_m.group(1)) if loc_m else ""
        bio = parse_khs_bio(page)
        lower = bio.lower()
        flags = {sig: int(any(k in lower for k in keys)) for sig, keys in SIGNALS.items()}
        profiles.append({
            "program": "Knight-Hennessy Scholars",
            "host_university": "Stanford University",
            "cohort": "2025",
            "name": name,
            "degree": degree,
            "location_text": location,
            "profile_url": urljoin(KHS_BASE, href),
            "bio_excerpt": bio[:700],
            **{k: str(v) for k, v in flags.items()},
        })
        time.sleep(0.05)
    return profiles


def write_csv(path: Path, rows: list[dict[str, str]]) -> None:
    with path.open("w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader(); w.writerows(rows)


def write_summary(profiles: list[dict[str, str]]) -> dict[str, object]:
    n = len(profiles)
    sig_counts = {s: sum(int(p[s]) for p in profiles) for s in SIGNALS}
    summary = {
        "sample": "Knight-Hennessy Scholars 2025 public profile bios",
        "sample_size": n,
        "method": "keyword-coded public bio signals; this is directional, not an admissions guarantee",
        "signal_counts": sig_counts,
        "signal_percentages": {k: round(v / n * 100, 1) for k, v in sig_counts.items()},
    }
    (DATA / "winner_signal_summary.json").write_text(json.dumps(summary, indent=2, ensure_ascii=False), encoding="utf-8")
    return summary


def main() -> None:
    top100 = build_top100()
    profiles = build_khs_profiles()
    write_csv(DATA / "top100_universities_scholarship_criteria.csv", top100)
    write_csv(DATA / "winner_profiles_khs_2025.csv", profiles)
    summary = write_summary(profiles)
    print(f"Wrote {len(top100)} top universities and {len(profiles)} winner profiles")
    print(json.dumps(summary, indent=2, ensure_ascii=False))

if __name__ == "__main__":
    main()
