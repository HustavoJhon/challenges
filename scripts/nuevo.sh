#!/usr/bin/env bash
# Crea la carpeta de un evento a partir de la plantilla.
# Uso: scripts/nuevo.sh "Nombre del evento"
set -euo pipefail
cd "$(dirname "$0")/.."

nombre="${1:?Uso: scripts/nuevo.sh \"Nombre del evento\"}"
slug=$(printf '%s' "$nombre" | iconv -f UTF-8 -t ASCII//TRANSLIT | tr '[:upper:]' '[:lower:]' | sed -E 's/[^a-z0-9]+/-/g; s/^-+|-+$//g')
[[ -n "$slug" ]] || { echo "El nombre necesita letras o números" >&2; exit 1; }
destino="eventos/$(date +%Y)-$slug"
[[ ! -e "$destino" ]] || { echo "Ya existe $destino" >&2; exit 1; }

mkdir -p eventos
cp -r plantilla "$destino"
echo "Creado $destino"
echo "1. Completa $destino/BRIEF.md"
echo "2. node scripts/taller.mjs $destino"
