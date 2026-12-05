#!/bin/zsh
set -e
cd -- "$(dirname -- "$0")"
python3 tools/serve_app.py --open
