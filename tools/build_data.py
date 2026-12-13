"""Regenerate assets/data.js from api/events.json (run after every data update)."""
import json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
api = json.loads((root / "api/events.json").read_text(encoding="utf-8"))
(root / "assets/data.js").write_text("window.DAQEEQA=" + json.dumps(api, ensure_ascii=False) + ";", encoding="utf-8")
print("events:", len(api["events"]), "updated:", api.get("updated"))
