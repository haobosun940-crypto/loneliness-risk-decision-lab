# Loneliness & Risk Decision Lab

This project is an English, browser-scored research package for the question:

> Among late adolescents and emerging adults in digitally mediated school and college communities, how does loneliness predict immediate-reward preference, impulsive spending, risky choice, and conflict-response style, and does social connectedness buffer the association?

## Research Boundary

- Broad field: social psychology and behavioral decision science
- Specific population: late adolescents and emerging adults aged 16-24
- Specific variable: loneliness and perceived social connectedness
- Specific outcome: Risk Decision Index from delay, spending, risk, and conflict tasks
- Specific context: digitally mediated peer networks in school and college settings

## Deliverables

- Website: static browser scoring and simulation-only dashboard. No collection endpoint is enabled.
- Paper-style PDF: `outputs/loneliness_risk_research_paper.pdf`
- Editable Word report: `outputs/loneliness_risk_research_report.docx`
- Excel workbook: `outputs/loneliness_risk_research_workbook.xlsx`
- Presentation deck: `outputs/loneliness_risk_research_deck.pptx`
- Narrated video: `outputs/loneliness_risk_intro_video.mp4`
- Survey QR: `assets/questionnaire_qr.png`
- Stata-ready script: `data/stata_analysis.do`
- Synthetic pilot data: `data/synthetic_participants.csv`

## Public build

Run `python3 scripts/verify_public.py` then `python3 scripts/build_root_static_site.py`. Serve only dist/. The docs/ directory is a separate Pages export. Use the [survey](https://loneliness-risk-decision-lab.netlify.app/survey/) for browser scoring. Scores saved in this browser are not research submissions and are excluded from all public previews and downloads.

The workbook and CSV use 420 synthetic profiles. IDs are arbitrary simulation codes. Location and run times are withheld. Do not replace simulation files with research responses. After any change to public assets, review all exports and refresh the approved SHA-256 manifest before release.

## Isolated demo

After building, `python3 server.py` runs a loopback-only test service at 127.0.0.1:18765 with a fresh private-test SQLite database. Only submit fictional data with the separate test consent control. Never expose this test service or package the database. There is no production collection backend in this build.
