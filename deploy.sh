#!/usr/bin/env bash
# Installs or updates the whole store. Safe to run again after every change.
set -euo pipefail
cd "$(dirname "$0")"

fail() { echo "ERREUR : $*" >&2; exit 1; }
step() { printf '\n== %s\n' "$*"; }

command -v docker >/dev/null || fail "Docker n'est pas installé. Voir DEPLOY.md."
docker compose version >/dev/null 2>&1 || fail "Docker Compose v2 manque. Voir DEPLOY.md."
[ -f .env ] || fail "Le fichier .env manque. Faites : cp .env.example .env, puis remplissez-le."
chmod 600 .env

# .env is read as plain text, never executed.
get() { sed -n "s/^$1=//p" .env | tail -n 1 | tr -d '\r'; }
put() {
  local tmp
  tmp=$(mktemp)
  grep -v "^$1=" .env > "$tmp" || true
  [ -z "$(tail -c 1 "$tmp")" ] || echo >> "$tmp"
  printf '%s=%s\n' "$1" "$2" >> "$tmp"
  cat "$tmp" > .env
  rm -f "$tmp"
}
secret() { od -An -tx1 -N32 /dev/urandom | tr -d ' \n'; }

access=$(get ACCESS)
case "${access:=domaine}" in
  tailscale)
    command -v tailscale >/dev/null || fail "Tailscale n'est pas installé. Voir DEPLOY.md."
    # First DNSName in the status is this machine.
    ts_host=$(tailscale status --json --peers=false 2>/dev/null |
      sed -n 's/.*"DNSName": *"\([^"]*\)\.".*/\1/p' | head -n 1)
    [ -n "$ts_host" ] || fail "Tailscale n'est pas connecté, ou MagicDNS est désactivé. Lancez : sudo tailscale up"
    # Never take over a port that already serves another site.
    ts_config=$(tailscale serve status --json 2>/dev/null | tr -d ' \n\t' || true)
    for pair in 443=8081 8443=8082; do
      used=$(echo "$ts_config" | grep -oE ":${pair%=*}\":\{\"Handlers\":\{[^}]*" | head -n 1 || true)
      [ -z "$used" ] || [[ "$used" == *"127.0.0.1:${pair#*=}\""* ]] ||
        fail "Tailscale utilise déjà le port ${pair%=*} pour un autre site. Voir : tailscale serve status"
    done
    put SITE_URL "https://$ts_host"
    put API_URL "https://$ts_host:8443"
    put COMPOSE_FILE docker-compose.yml:docker-compose.tailscale.yml
    ;;
  domaine) put COMPOSE_FILE docker-compose.yml ;;
  *) fail "ACCESS doit être tailscale ou domaine." ;;
esac

for name in SITE_URL API_URL ADMIN_EMAIL ADMIN_PASSWORD; do
  [ -n "$(get "$name")" ] || fail "$name est vide dans .env."
done
for name in SITE_URL API_URL; do
  [[ "$(get "$name")" =~ ^https?://[^/]+$ ]] || fail "$name doit ressembler à https://domaine.tn, sans / à la fin."
  [[ "$(get "$name")" != *votredomaine* ]] || fail "Mettez votre vrai domaine dans $name."
done
[[ "$(get ADMIN_PASSWORD)" =~ ^[A-Za-z0-9]{12,}$ ]] ||
  fail "ADMIN_PASSWORD : 12 caractères minimum, lettres et chiffres uniquement."

for name in POSTGRES_PASSWORD JWT_SECRET COOKIE_SECRET ADMIN_SESSION_SECRET; do
  [ -n "$(get "$name")" ] || put "$name" "$(secret)"
done

step "1/4 Backend et base de données"
docker compose build backend
docker compose up -d --wait postgres redis backend

step "2/4 Réglages de la boutique"
output=$(docker compose exec -T backend npx medusa exec ./src/scripts/setup-store.js 2>&1) ||
  { echo "$output"; fail "La préparation de la boutique a échoué."; }
echo "$output" | grep '\[setup\]' || true
key=$(echo "$output" | sed -n 's/^PUBLISHABLE_KEY=//p' | tr -d '\r' | tail -n 1)
[[ "$key" == pk_* ]] || { echo "$output"; fail "Clé publique introuvable."; }
put PUBLISHABLE_KEY "$key"

step "3/4 Compte admin"
users=$(docker compose exec -T postgres psql -U medusa -d medusa -Atc \
  'select count(*) from "user" where deleted_at is null')
if [ "$users" = 0 ]; then
  docker compose exec -T backend npx medusa user -e "$(get ADMIN_EMAIL)" -p "$(get ADMIN_PASSWORD)" >/dev/null
  echo "Compte $(get ADMIN_EMAIL) créé."
else
  echo "Un compte existe déjà, rien à faire."
fi

step "4/4 Boutique et HTTPS"
docker compose build frontend
docker compose up -d --wait
# Picks up Caddyfile changes without cutting open connections.
docker compose exec -T caddy caddy reload --config /etc/caddy/Caddyfile >/dev/null 2>&1 || true

if [ "$access" = tailscale ]; then
  echo "Ouverture au public avec Tailscale Funnel..."
  for pair in 443=8081 8443=8082; do
    tailscale funnel --bg --https="${pair%=*}" "http://127.0.0.1:${pair#*=}" >/dev/null ||
      fail "Funnel refusé. Essayez : sudo tailscale set --operator=\$USER, puis relancez ./deploy.sh."
  done
fi

printf '\nTerminé.\n  Boutique     : %s\n  Dashboard    : %s/admin\n  Medusa Admin : %s/app\n' \
  "$(get SITE_URL)" "$(get SITE_URL)" "$(get API_URL)"
