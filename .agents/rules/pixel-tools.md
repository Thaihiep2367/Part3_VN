# Pixel Game Tools — Workspace Rules

## Python Virtual Environments

- **Agent Sprite Forge Python (`.venv`)**:
  `D:\Bài Tập Lớn FullStack\Part3\.vendor\agent-sprite-forge\.venv\Scripts\python.exe`
  Always use this Python interpreter when running scripts from `codeart2d`, `generate2dmap`, `generate2dmedia`, `generate2dsprite`, or `video2dsprite` (set `PYTHONUTF8=1` on Windows if needed).

- **Meowa `game-assets` Python (`.venv`)**:
  `D:\Bài Tập Lớn FullStack\Part3\.vendor\meowa-skills\.venv\Scripts\python.exe`
  Use this Python interpreter when running `.agents/skills/game-assets/meowa.py` (requires `requests` and `Pillow` installed in this `.venv`).

## pixelfx Paths & License

- **`PIXELFX_DIR`**: `D:\Bài Tập Lớn FullStack\Part3\.vendor\pixelfx`
- The `pixelfx` skill (`.agents/skills/pixelfx/SKILL.md`, written for Claude Code) references relative paths under `tools/` (such as `tools/render.mjs`, `tools/list.mjs`, `tools/act.mjs`, `tools/new.mjs`, `tools/check.mjs`), `src/` (such as `src/core/index.js`, `src/core/color.js`, `src/core/sim.js`, `src/fx/<category>/<name>.js`), and `docs/` (`docs/CATALOG.md`, `docs/AUTHORING.md`).
- Always resolve those `tools/`, `src/`, and `docs/` paths inside `D:\Bài Tập Lớn FullStack\Part3\.vendor\pixelfx` (`PIXELFX_DIR`) instead of the project root.
- **License notice (MIT)**: Always keep `LICENSE` and `NOTICE.md` from `D:\Bài Tập Lớn FullStack\Part3\.vendor\pixelfx` intact when incorporating `pixelfx` effects or code into the game.
