#!/bin/zsh
# Установка виджетов рабочего стола для Übersicht на новый Mac.
#   ./install.sh          — скопировать виджеты + поставить шрифты
#   ./install.sh --apps   — то же + скачать и поставить Übersicht и Wallper
set -e

HERE="${0:A:h}"
WIDGETS="$HOME/Library/Application Support/Übersicht/widgets"
FONTS="$HOME/Library/Fonts"
TMP="$(mktemp -d)"

if [[ "$1" == "--apps" ]]; then
  if [[ ! -d "/Applications/Übersicht.app" ]]; then
    echo "→ Übersicht 1.6.82"
    curl -fL --retry 5 -C - -o "$TMP/ub.zip" https://tracesof.net/uebersicht/releases/Uebersicht-1.6.82.app.zip
    ditto -x -k "$TMP/ub.zip" "$TMP/ub"
    ditto "$TMP/ub/Übersicht.app" "/Applications/Übersicht.app"
  fi
  if [[ ! -d "/Applications/Wallper.app" ]]; then
    echo "→ Wallper 1.13.1"
    curl -fL --retry 5 -C - -o "$TMP/wp.zip" https://github.com/alxndlk/wallper-app/releases/download/1.13.1/Wallper.zip
    ditto -x -k "$TMP/wp.zip" "$TMP/wp"
    ditto "$TMP/wp/Wallper.app" "/Applications/Wallper.app"
  fi
fi

echo "→ Шрифты"
[[ -f "$FONTS/Anurati-Regular.ttf" ]] || curl -fsL -o "$FONTS/Anurati-Regular.ttf" \
  "https://raw.githubusercontent.com/JayRaido/Anurati-Regular.woff2/HEAD/Anurati-Regular/Anurati-Regular.ttf"
[[ -f "$FONTS/Quicksand.ttf" ]] || curl -fsL -o "$FONTS/Quicksand.ttf" \
  "https://raw.githubusercontent.com/google/fonts/main/ofl/quicksand/Quicksand%5Bwght%5D.ttf"

echo "→ Виджеты"
mkdir -p "$WIDGETS/desk"
cp -R "$HERE/desk/." "$WIDGETS/desk/"
[[ -f "$WIDGETS/GettingStarted.jsx" ]] && mv "$WIDGETS/GettingStarted.jsx" "$WIDGETS/GettingStarted.jsx.off"

rm -rf "$TMP"
echo "Готово. Если Übersicht запущен и виджеты не появились — перезапусти его."
