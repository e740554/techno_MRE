# techno_MRE

> Canonical policy file for every agent. Keep no rules in `CLAUDE.md`; it holds at most the one line `@AGENTS.md`. The founder doctrine is `~/.codex/AGENTS.md`; do not restate it here.

Personal audio project: Python synthesis scripts that use the Pyo library. Agents work here on personal tasks only. No company material belongs here.

- `Techno kick loop.py` is the script. `web/` holds a browser lab with no dependencies: open `web/index.html`.
- `pyo.zip`, `pyo-1.0.5/`, and `pyo_extracted/` are git-ignored. A fresh clone does not have them.
- Pyo manual: https://belangeo.github.io/pyo/. Local examples: `pyo-1.0.5/scripts/`.

## Checks

- Syntax, with no sound: `.venv/Scripts/python.exe -B -c "import ast; ast.parse(open('Techno kick loop.py', encoding='utf-8').read())"`.
- A real run opens a window and plays sound: `.venv/Scripts/python.exe "Techno kick loop.py"`.
- State on 2026-12-22: the real run is `BLOCKED: pyo is not installed`. `.venv` runs Python 3.13.14, and the wheel build failed (`pip-pyo-install.log`).

## Script pattern

Every Pyo script starts the server first, builds the audio chain, and then opens the window:

```python
from pyo import *

s = Server().boot()
s.start()
# audio chain here; call .out() to send an object to the speakers
s.gui(locals())
```
