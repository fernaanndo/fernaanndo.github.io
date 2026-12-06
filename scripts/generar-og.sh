#!/usr/bin/env bash
# Genera las imágenes para compartir (1200 × 630) a partir de scripts/og.html con Chrome
# sin interfaz: public/og.png en español y public/og-en.png en inglés.
# Uso: bash scripts/generar-og.sh
# Variable opcional: CHROME, ruta al ejecutable de Chrome o Chromium.
set -euo pipefail

raiz="$(cd "$(dirname "$0")/.." && pwd)"
chrome="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

if [[ ! -x "$chrome" ]]; then
  echo "No encuentro Chrome en: $chrome" >&2
  echo "Indica la ruta con la variable CHROME." >&2
  exit 1
fi

# og.html toma las fuentes de node_modules. Si faltan, Chrome usaría las del sistema
# y la imagen saldría distinta sin ningún aviso.
for fuente in \
  "@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2" \
  "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2"; do
  if [[ ! -f "$raiz/node_modules/$fuente" ]]; then
    echo "Falta node_modules/$fuente. Corre pnpm install." >&2
    exit 1
  fi
done

# Perfil temporal: Chrome no toca el perfil del usuario.
temporal="$(mktemp -d "${TMPDIR:-/tmp}/og-chrome.XXXXXX")"
trap 'rm -rf "$temporal"' EXIT

generar() {
  local archivo="$1" idioma="$2"
  local destino="$raiz/public/$archivo"
  rm -f "$destino"
  # La salida de Chrome se guarda y solo se muestra si algo falla.
  if ! "$chrome" --headless=new --disable-gpu --hide-scrollbars --no-first-run \
    --no-default-browser-check --user-data-dir="$temporal/perfil" \
    --force-device-scale-factor=1 --window-size=1200,630 \
    --allow-file-access-from-files --virtual-time-budget=3000 \
    --screenshot="$destino" "file://$raiz/scripts/og.html?lang=$idioma" \
    >"$temporal/chrome.log" 2>&1 || [[ ! -s "$destino" ]]; then
    echo "Chrome no generó public/$archivo. Esto fue lo que respondió:" >&2
    cat "$temporal/chrome.log" >&2
    exit 1
  fi
  echo "Listo: public/$archivo"
}

generar og.png es
generar og-en.png en
