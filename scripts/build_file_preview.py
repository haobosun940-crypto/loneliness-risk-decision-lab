"""Refresh the file:// preview using the same public data as Netlify."""
import json
from build_root_static_site import ROOT, DIST, PUBLIC_SITE, build_static_api

build_static_api()
snapshot = {"/api/" + name: json.loads((DIST / "api" / (name + ".json")).read_text())
            for name in ("config", "summary", "responses")}
config = {"preferStaticApi": True, "publicSiteUrl": PUBLIC_SITE}
(ROOT / "static/preview-data.js").write_text(
    "window.LRDL_CONFIG=" + json.dumps(config) + ";\n"
    + "window.LRDL_SNAPSHOT=" + json.dumps(snapshot, separators=(",", ":")) + ";\n",
    encoding="utf-8")

