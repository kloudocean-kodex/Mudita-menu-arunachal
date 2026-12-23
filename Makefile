.PHONY: preview exports verify scan smoke
preview:
	python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
exports:
	python3 tools/prep.py
	python3 tools/qr.py
	python3 tools/card.py
	python3 tools/editions.py Day
	python3 tools/editions.py Night
	node tools/offline.mjs
	python3 tools/pack.py
verify:
	node --check dist/menu.js
	node --check dist/table.js
	node --check dist/steamer.js
	node --check tools/smoke.cjs
	python3 tools/check.py
scan:
	python3 tools/scan.py
smoke:
	node tools/smoke.cjs
