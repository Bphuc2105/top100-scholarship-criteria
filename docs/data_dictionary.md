# Data dictionary

## `top100_universities_scholarship_criteria.csv`

| Column | Meaning |
|---|---|
| `qs_2026_rank` | QS 2026 rank as extracted from the top-100 table. Tied ranks have `=` removed for easier sorting. |
| `university` | University name from ranking source. |
| `country` | Country/region from ranking source. |
| `scholarship_landscape` | High-level funding pattern by country/region. Use as a starting hypothesis only. |
| `primary_criteria_to_evidence` | Common evidence categories to prepare for scholarships. |
| `scholarship_url_seed` | Seed URL to a scholarship/funding page when matched from Scholars4Dev. Verify manually. |
| `ranking_source` | Source URL used by the build script. |

## `winner_profiles_khs_2025.csv`

| Column | Meaning |
|---|---|
| `program` | Scholarship/fellowship program. |
| `host_university` | Host university. |
| `cohort` | Cohort year. |
| `name` | Scholar name from public profile. |
| `degree` | Degree text from public profile. |
| `location_text` | Location text from profile header. |
| `profile_url` | Public profile URL. |
| `bio_excerpt` | First part of extracted public bio. |
| `academic_excellence` | 1 if bio includes keyword evidence such as honors, prizes, scholarships, high academic distinction. |
| `research_publication` | 1 if bio includes research, thesis, publication, journal, lab, patent, conference. |
| `leadership_initiative` | 1 if bio includes founder/co-founder/launched/led/initiative/director/president/captain. |
| `community_public_service` | 1 if bio includes community, underserved, public service, nonprofit, equity, advocacy, policy, volunteer. |
| `global_cross_cultural` | 1 if bio includes global/international/refugee/migration/diaspora/multilingual/cross-country signal. |
| `professional_impact` | 1 if bio includes work/company/startup/government/hospital/military/professional impact signal. |

## `winner_signal_summary.json` / `analysis_summary.json`

Machine-readable aggregate counts and percentages for the current dataset.
