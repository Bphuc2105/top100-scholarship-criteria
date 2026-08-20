#!/usr/bin/env python3
from __future__ import annotations
import csv, json
from collections import Counter, defaultdict
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'

with (DATA / 'top100_universities_scholarship_criteria.csv').open(encoding='utf-8') as f:
    top = list(csv.DictReader(f))
with (DATA / 'winner_profiles_khs_2025.csv').open(encoding='utf-8') as f:
    winners = list(csv.DictReader(f))

signals = [c for c in winners[0] if c not in {'program','host_university','cohort','name','degree','location_text','profile_url','bio_excerpt'}]
summary = {
    'top100_count': len(top),
    'countries_count': len(set(r['country'] for r in top)),
    'top_countries': Counter(r['country'] for r in top).most_common(),
    'scholarship_links_found': sum(1 for r in top if r['scholarship_url_seed']),
    'winner_profile_sample_size': len(winners),
    'winner_signal_counts': {s: sum(int(r[s]) for r in winners) for s in signals},
    'winner_signal_percentages': {s: round(sum(int(r[s]) for r in winners) / len(winners) * 100, 1) for s in signals},
}
print(json.dumps(summary, indent=2, ensure_ascii=False))
