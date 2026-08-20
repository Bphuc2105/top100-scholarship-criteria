#!/usr/bin/env python3
from __future__ import annotations
import csv, json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'

def fail(msg: str) -> None:
    raise SystemExit(f'FAIL: {msg}')

required = [
    DATA / 'top100_universities_scholarship_criteria.csv',
    DATA / 'winner_profiles_khs_2025.csv',
    DATA / 'winner_signal_summary.json',
    DATA / 'analysis_summary.json',
    ROOT / 'README.md',
    ROOT / 'docs' / 'guide_vi.md',
    ROOT / 'docs' / 'methodology.md',
    ROOT / 'index.html',
    ROOT / 'assets' / 'js' / 'app.js',
    ROOT / 'assets' / 'css' / 'styles.css',
]
for p in required:
    if not p.exists(): fail(f'missing {p}')

with (DATA / 'top100_universities_scholarship_criteria.csv').open(encoding='utf-8') as f:
    top = list(csv.DictReader(f))
if len(top) != 100: fail(f'expected 100 top universities, got {len(top)}')
if not all(r.get('university') and r.get('country') and r.get('primary_criteria_to_evidence') for r in top):
    fail('top100 rows missing required data')

with (DATA / 'winner_profiles_khs_2025.csv').open(encoding='utf-8') as f:
    winners = list(csv.DictReader(f))
if len(winners) < 50: fail(f'expected at least 50 winner profiles, got {len(winners)}')
for col in ['academic_excellence','research_publication','leadership_initiative','community_public_service','global_cross_cultural','professional_impact']:
    if col not in winners[0]: fail(f'missing signal {col}')
    vals = {r[col] for r in winners}
    if not vals <= {'0','1'}: fail(f'non-binary values in {col}: {vals}')

summary = json.loads((DATA / 'analysis_summary.json').read_text(encoding='utf-8'))
if summary['top100_count'] != 100: fail('analysis top100 count mismatch')
if summary['winner_profile_sample_size'] != len(winners): fail('analysis winner count mismatch')

index = (ROOT / 'index.html').read_text(encoding='utf-8')
app = (ROOT / 'assets' / 'js' / 'app.js').read_text(encoding='utf-8')
css = (ROOT / 'assets' / 'css' / 'styles.css').read_text(encoding='utf-8')
for needle in ['target-university', 'profile-inputs', 'generate-plan', 'plan-output']:
    if needle not in index: fail(f'planner UI missing {needle}')
for needle in ['generateScholarshipPlan', 'calculateReadinessScore', 'renderPlan', 'top100_universities_scholarship_criteria.csv']:
    if needle not in app: fail(f'planner logic missing {needle}')
for needle in ['exportPlanPdf', 'downloadPlanPdf', 'buildPrintablePlanHtml', 'application/pdf', 'scholarship-plan-', 'manual-download-link', 'showManualDownloadLink']:
    if needle not in app: fail(f'PDF export logic missing {needle}')
for needle in ['.plan-card', '.readiness-meter', '.timeline', '.export-actions']:
    if needle not in css: fail(f'planner style missing {needle}')

print(f"OK: {len(top)} universities, {len(winners)} winner profiles, {summary['countries_count']} countries/regions, planner UI present")
