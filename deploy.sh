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

[ -n "$(get ADMIN_EMAIL)" ] || fail "ADMIN_EMAIL est vide dans .env."
[[ "$(get ADMIN_PASSWORD)" =~ ^[A-Za-z0-9]{12,}$ ]] ||
  fail "ADMIN_PASSWORD : 12 caractères minimum, lettres et chiffres uniquement."

for name in POSTGRES_PASSWORD JWT_SECRET COOKIE_SECRET ADMIN_SESSION_SECRET; do
  [ -n "$(get "$name")" ] || put "$name" "$(secret)"
done

ts() { docker compose exec -T tailscale tailscale "$@"; }

access=$(get ACCESS)
case "${access:=domaine}" in
  tailscale)
    ts_name=$(get TS_NAME); ts_name=${ts_name:-tcommerce}
    [[ "$ts_name" =~ ^[a-z0-9]([a-z0-9-]*[a-z0-9])?$ ]] ||
      fail "TS_NAME : lettres minuscules, chiffres et tirets uniquement."
    put COMPOSE_FILE docker-compose.yml:docker-compose.tailscale.yml
    # Compose needs a value before the real address is known.
    for name in SITE_URL API_URL; do [ -n "$(get "$name")" ] || put "$name" https://attente.invalid; done

    step "Connexion à Tailscale"
    docker compose up -d tailscale
    for _ in $(seq 30); do
      state=$(ts status --json --peers=false 2>/dev/null | sed -n 's/.*"BackendState": *"\([^"]*\)".*/\1/p' || true)
      case "$state" in Running|NeedsLogin|NeedsMachineAuth|Stopped) break ;; esac
      sleep 1
    done
    if [ "$state" != Running ]; then
      echo "Ouvrez le lien ci-dessous et acceptez, avec votre compte Tailscale habituel :"
      ts up --hostname="$ts_name" --timeout=10m 2>&1 || fail "Connexion à Tailscale refusée ou expirée. Relancez ./deploy.sh."
    fi
    ts_host=$(ts status --json --peers=false |
      sed -n 's/.*"DNSName": *"\([^"]*\)\.".*/\1/p' | head -n 1)
    [ -n "$ts_host" ] || fail "Activez MagicDNS dans la console Tailscale, puis relancez."
    [ "${ts_host%%.*}" = "$ts_name" ] ||
      fail "Le nom $ts_name est déjà pris : Tailscale a donné ${ts_host%%.*}. Dans la console Tailscale (Machines), libérez $ts_name, renommez ${ts_host%%.*} en $ts_name, puis relancez."
    put SITE_URL "https://$ts_host"
    put API_URL "https://$ts_host:8443"
    ;;
  domaine) put COMPOSE_FILE docker-compose.yml ;;
  *) fail "ACCESS doit être tailscale ou domaine." ;;
esac

for name in SITE_URL API_URL; do
  [ -n "$(get "$name")" ] || fail "$name est vide dans .env."
done
for name in SITE_URL API_URL; do
  [[ "$(get "$name")" =~ ^https?://[^/]+$ ]] || fail "$name doit ressembler à https://domaine.tn, sans / à la fin."
  [[ "$(get "$name")" != *votredomaine* ]] || fail "Mettez votre vrai domaine dans $name."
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
    # Prints a link the first time, if Funnel is not allowed yet.
    ts funnel --bg --https="${pair%=*}" "http://caddy:${pair#*=}" ||
      fail "Funnel refusé. Activez HTTPS et Funnel dans la console Tailscale, puis relancez ./deploy.sh."
  done
fi

printf '\nTerminé.\n  Boutique     : %s\n  Dashboard    : %s/admin\n  Medusa Admin : %s/app\n' \
  "$(get SITE_URL)" "$(get SITE_URL)" "$(get API_URL)"
