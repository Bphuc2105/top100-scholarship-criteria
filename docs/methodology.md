# Methodology

## Ranking list

`data/top100_universities_scholarship_criteria.csv` is generated from the first table in a QS 2026 top-100 mirror page and cross-referenced with the official QS ranking page as the canonical ranking context.[1][2]

Why a mirror page? The official QS page blocks simple extraction in this environment. The script keeps the source URL in every row so the list can be audited or replaced with a licensed/exported QS source later.

## Scholarship links

`scholarship_url_seed` is not a guaranteed final application URL. It is a seed link from Scholars4Dev’s page collecting scholarship-program links for top universities.[3]

Because scholarship pages move often, users should verify every link on the official university site before applying.

## Winner-profile statistics

The winner profile dataset is built from public Knight-Hennessy Scholars 2025 profiles.[5]

Process:

1. Crawl the 2025 cohort page.
2. Visit each `/people/...` profile.
3. Extract name, degree, location text, profile URL, and public bio excerpt.
4. Keyword-code six signals:
   - academic_excellence
   - research_publication
   - leadership_initiative
   - community_public_service
   - global_cross_cultural
   - professional_impact
5. Aggregate counts and percentages.

This is directional evidence, not causal proof. Keyword coding can under-count subtle evidence and over-count ambiguous words. The right use is to identify recurring evidence patterns and then read individual bios manually.

## Why Knight-Hennessy sample?

Knight-Hennessy is tied to Stanford, a top-100 university, and publishes many structured scholar profiles. It also states a clear selection frame: independence of thought, purposeful leadership and civic mindset.[4][5]

The repo also records official selection language from Rhodes, Fulbright and Schwarzman as qualitative triangulation: these programs repeatedly emphasize academic excellence, leadership, public service/character, cross-cultural commitment and impact.[6][7][8][9]

## How to extend

Add more winner datasets:

- `winner_profiles_rhodes_2025.csv`
- `winner_profiles_gates_cambridge_2026.csv`
- `winner_profiles_schwarzman_2026.csv`
- `winner_profiles_fulbright_vietnam.csv`

For each dataset, preserve:

- source URL
- public profile excerpt
- coding method
- extraction date
- limitations

## Sources

[1] QS World University Rankings 2026: Top 100 list (Careers360 mirror) — https://studyabroad.careers360.com/articles/qs-world-university-rankings
[2] QS World University Rankings 2026 official page — https://www.topuniversities.com/world-university-rankings/2026
[3] Scholars4Dev links to scholarship programs of top universities — https://www.scholars4dev.com/8801/worlds-top-100-universities-international-scholarships
[4] Knight-Hennessy Scholars overview and selection criteria — https://knight-hennessy.stanford.edu/about-knight-hennessy-scholars/overview-knight-hennessy-scholars
[5] Knight-Hennessy Scholars 2025 cohort profiles — https://knight-hennessy.stanford.edu/scholars/2025-cohort
[6] Rhodes Scholarship selection criteria — https://www.rhodeshouse.ox.ac.uk/scholarships/selection-criteria
[7] Rhodes Scholar Class of 2025 announcement — https://www.rhodeshouse.ox.ac.uk/about/latest-news/2025/january/introducing-the-rhodes-scholar-class-of-2025
[8] Fulbright FAQ: common Fulbrighter characteristics — https://fulbrightprogram.org/about/faq-contact
[9] Schwarzman Scholars admissions criteria — https://www.schwarzmanscholars.org/admissions
