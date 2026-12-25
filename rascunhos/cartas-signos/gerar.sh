#!/bin/sh
# Gera cartas/signos/0.jpg a 11.jpg a partir de gerar.html. Rodar na raiz do site.
CHROME="/c/Program Files/Google/Chrome/Application/chrome.exe"
RAIZ="$(pwd -W 2>/dev/null || pwd)"
mkdir -p cartas/signos
for s in 0 1 2 3 4 5 6 7 8 9 10 11; do
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1080,1350 --virtual-time-budget=6000 \
    --screenshot="$RAIZ/cartas/signos/$s.png" "file:///$RAIZ/rascunhos/cartas-signos/gerar.html?s=$s" >/dev/null 2>&1
  python -c "from PIL import Image; import sys, os; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], quality=88, optimize=True); os.remove(sys.argv[1])" "cartas/signos/$s.png" "cartas/signos/$s.jpg"
done
