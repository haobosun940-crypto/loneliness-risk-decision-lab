"""Public downloads contain only reviewed research artifacts and synthetic data."""
import csv
import io
import re
from zipfile import ZipFile, ZIP_DEFLATED
from build_root_static_site import ROOT, OUTPUT_FILES

paths = [ROOT / "outputs" / n for n in OUTPUT_FILES if not n.endswith(".zip")]
paths += [ROOT / "data" / n for n in (
    "synthetic_participants.csv", "public_benchmarks.csv", "sources.json",
    "study_config.json", "stats_summary.json", "DATA_DICTIONARY.md", "stata_analysis.do")]
with (ROOT / "data/synthetic_participants.csv").open(encoding="utf-8") as f:
    rows = list(csv.DictReader(f))
if len(rows) != 420 or len({r["participant_id"] for r in rows}) != 420 or any(
    r["source_type"] != "synthetic_pilot" or not re.fullmatch(r"Sim-\d{5}", r["participant_id"])
    or r["region"] != "Withheld" or r["created_at"] != "Withheld" for r in rows
):
    raise ValueError("Unexpected public data")

buffer = io.BytesIO()
with ZipFile(buffer, "w", ZIP_DEFLATED) as archive:
    for path in paths:
        if path.is_symlink() or path.resolve() != path:
            raise ValueError("Unexpected input path")
        archive.writestr(path.relative_to(ROOT).as_posix(), path.read_bytes())
(ROOT / "outputs/loneliness_risk_research_package.zip").write_bytes(buffer.getvalue())

