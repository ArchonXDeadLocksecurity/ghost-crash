#!/data/data/com.termux/files/usr/bin/bash
# language: bash, file: setup.sh, target: Termux

set -eu

PREFIX="${PREFIX:-/data/data/com.termux/files/usr}"

info() { printf '\033[36m[*]\033[0m %s\n' "$*"; }
ok()   { printf '\033[32m[+]\033[0m %s\n' "$*"; }

if ! command -v node >/dev/null 2>&1; then
  info "installing nodejs-lts"
  pkg update -y || true
  pkg install -y nodejs-lts
fi

if ! command -v termux-open >/dev/null 2>&1; then
  info "installing termux-tools (termux-open)"
  pkg install -y termux-tools || true
fi

info "installing npm deps"
npm install --no-audit --no-fund

chmod +x setup.sh
ok "ready — run: node index.js"
