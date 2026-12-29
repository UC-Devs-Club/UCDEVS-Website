#!/usr/bin/env bash
# Deploy, check and roll back the UC DEVS website copies and the Discord bot on the club server.
#
#   ./deploy.sh prod [commit]      production: website `main` (or the given commit, for a rollback)
#   ./deploy.sh staging [commit]   staging: website `staging`
#   ./deploy.sh bot [commit]       the one Discord bot: discord-bot `main`
#   ./deploy.sh status             what's running, which commit, last event sync, bot logs
#   ./deploy.sh logs <target>      follow one target's logs (Ctrl-C to stop)
#
# Layout (UCDEVS_ROOT, default /srv/ucdevs):
#   prod/     clone of UCDEVS-Website + .env (from deploy/env.prod.example)
#   staging/  clone of UCDEVS-Website + .env (from deploy/env.staging.example)
#   bot/      clone of discord-bot + .env (from its .env.example, "Server" section)
#
# Everything runs inside main(), which bash reads in full before running: this script lives in a
# repo it checks out, so it may be replaced on disk while it runs.

main() {
  set -euo pipefail

  ROOT="${UCDEVS_ROOT:-/srv/ucdevs}"
  NETWORK=ucdevs-internal
  # A setting in the caller's shell must never switch the bot on inside a website copy.
  unset COMPOSE_PROFILES

  local cmd="${1:-}"
  case "$cmd" in
    prod | staging | bot)
      [ $# -le 2 ] || usage
      lock
      deploy "$cmd" "${2:-}"
      ;;
    status) status ;;
    logs)
      [ $# -eq 2 ] || usage
      is_target "$2" || usage
      dc "$2" logs -f --tail 50
      ;;
    -h | --help | help) usage 0 ;;
    *) usage ;;
  esac
}

usage() {
  sed -n '2,8p' "$0" | sed 's/^# \{0,1\}//'
  exit "${1:-2}"
}

die() {
  printf '\ndeploy: %s\n' "$*" >&2
  exit 1
}
warn() { printf 'deploy: warning: %s\n' "$*" >&2; }
step() { printf '\n==> %s\n' "$*"; }

is_target() { case "$1" in prod | staging | bot) return 0 ;; *) return 1 ;; esac }
dir_of() { echo "$ROOT/$1"; }
branch_of() { case "$1" in staging) echo staging ;; *) echo main ;; esac }

# A value from an env file, without sourcing it (values may hold characters the shell would expand).
env_get() {
  local value
  value="$(sed -n "s/^$1=//p" "$2" | tail -n 1)"
  value="${value%\"}"
  value="${value#\"}"
  value="${value%\'}"
  value="${value#\'}"
  printf '%s' "$value"
}

# docker compose for one target, from any working directory.
dc() {
  local target="$1" dir
  shift
  dir="$(dir_of "$target")"
  if [ "$target" = bot ]; then
    docker compose -p ucdevs-bot --project-directory "$dir" -f "$dir/compose.yml" "$@"
  else
    docker compose -p "ucdevs-$target" --project-directory "$dir" \
      -f "$dir/docker-compose.yml" -f "$dir/compose.server.yml" --env-file "$dir/.env" "$@"
  fi
}

# One deploy at a time, whoever runs it.
lock() {
  command -v flock > /dev/null || return 0
  exec 9> "$ROOT/.deploy.lock" || die "can't write $ROOT/.deploy.lock"
  flock -n 9 || die "another deploy is running; try again when it's finished"
}

# ── Checks ───────────────────────────────────────────────────────────────────

require() {
  local file="$1" key
  shift
  for key in "$@"; do
    [ -n "$(env_get "$key" "$file")" ] || die "$key is empty in $file"
  done
}

check_env() {
  local target="$1" dir file
  dir="$(dir_of "$target")"
  file="$dir/.env"
  [ -d "$dir/.git" ] || die "$dir isn't a git clone. See the runbook for first-time setup."
  [ -f "$file" ] || die "$file is missing. Copy the example (see the runbook), fill it in, chmod 600."

  local mode
  mode="$(stat -c %a "$file" 2> /dev/null || echo 600)"
  [ "${mode: -2}" = 00 ] || warn "$file can be read by other users (mode $mode); run: chmod 600 $file"

  if [ "$target" = bot ]; then
    require "$file" DISCORD_TOKEN DISCORD_GUILD_ID SYNC_TARGETS
    [ -z "$(env_get SITE_SYNC_URL "$file")$(env_get SITE_SYNC_SECRET "$file")" ] ||
      die "delete SITE_SYNC_URL and SITE_SYNC_SECRET from $file: on the server the bot uses SYNC_TARGETS"

    local name key secret site_secret
    for name in $(env_get SYNC_TARGETS "$file" | tr ',' ' '); do
      key="SYNC_$(printf '%s' "$name" | tr 'a-z-' 'A-Z_')"
      require "$file" "${key}_URL" "${key}_SECRET"
      # The bot's secret for a copy must match that copy's, or every sync is rejected (401).
      if [ -f "$ROOT/$name/.env" ]; then
        secret="$(env_get "${key}_SECRET" "$file")"
        site_secret="$(env_get EVENTS_SYNC_SECRET "$ROOT/$name/.env")"
        [ "$secret" = "$site_secret" ] ||
          die "${key}_SECRET in $file doesn't match EVENTS_SYNC_SECRET in $ROOT/$name/.env"
      else
        warn "sync target \"$name\" has no $ROOT/$name/.env; its syncs will fail until it's deployed"
      fi
    done
  else
    require "$file" ENV_NAME HTTP_PORT SITE_URL EVENTS_SYNC_SECRET
    [ "$(env_get ENV_NAME "$file")" = "$target" ] || die "ENV_NAME in $file should be $target"
    local site
    site="$(env_get SITE_URL "$file")"
    case "$site" in
      *'<'*) die "SITE_URL in $file still has a placeholder: $site" ;;
      */) die "SITE_URL in $file must not end with /" ;;
      http://* | https://*) ;;
      *) die "SITE_URL in $file must start with http:// or https://" ;;
    esac
    [ "$(env_get EVENTS_SYNC_SECRET "$file" | wc -c)" -gt 32 ] ||
      die "EVENTS_SYNC_SECRET in $file must be at least 32 characters (openssl rand -hex 32)"
    [ -z "$(env_get COMPOSE_PROFILES "$file")" ] ||
      die "COMPOSE_PROFILES must be empty in $file: the bot runs on its own (./deploy.sh bot)"
  fi
}

# ── Deploy ───────────────────────────────────────────────────────────────────

deploy() {
  local target="$1" ref="$2" dir branch previous
  dir="$(dir_of "$target")"
  branch="$(branch_of "$target")"
  check_env "$target"

  step "Fetching $target ($(git -C "$dir" remote get-url origin))"
  [ -z "$(git -C "$dir" status --porcelain --untracked-files=no)" ] ||
    die "$dir has local changes to tracked files. Commit them in the repo instead; on the server, discard with: git -C $dir checkout -- ."
  git -C "$dir" fetch --prune --quiet origin
  previous="$(git -C "$dir" rev-parse --short HEAD)"

  if [ -z "$ref" ]; then
    ref="origin/$branch"
  else
    git -C "$dir" rev-parse --verify --quiet "$ref^{commit}" > /dev/null || die "no commit $ref in $dir"
    git -C "$dir" merge-base --is-ancestor "$ref" "origin/$branch" ||
      warn "$ref isn't on origin/$branch; deploying it anyway"
  fi
  git -C "$dir" -c advice.detachedHead=false checkout --quiet --detach "$ref"
  local commit
  commit="$(git -C "$dir" log -1 --format='%h %s')"
  echo "    $previous -> $commit"

  docker network inspect "$NETWORK" > /dev/null 2>&1 || {
    step "Creating the shared network $NETWORK"
    docker network create "$NETWORK" > /dev/null
  }

  step "Building and starting $target (this can take a few minutes)"
  if ! dc "$target" up -d --build --remove-orphans --wait --wait-timeout 600; then
    dc "$target" ps || true
    dc "$target" logs --tail 30 || true
    die "$target didn't come up healthy. Logs above. To go back: ./deploy.sh $target $previous"
  fi

  printf '%s %s %s %s\n' "$(date -Is)" "$target" "$(git -C "$dir" rev-parse --short HEAD)" "${SUDO_USER:-$USER}" >> "$ROOT/deploy.log"

  step "Deployed $target at $commit"
  if [ "$target" = bot ]; then
    echo "    Check the first sync reached every target: ./deploy.sh logs bot  (look for \"sync sent\" per target)"
  else
    echo "    Address: $(env_get SITE_URL "$dir/.env")"
    echo "    Health:  $(health "$target")"
  fi
  echo "    Roll back: ./deploy.sh $target $previous"
}

# ── Status ───────────────────────────────────────────────────────────────────

# The backend's /api/health through this copy's proxy: status and when the last event list arrived.
health() {
  local port
  port="$(env_get HTTP_PORT "$(dir_of "$1")/.env")"
  curl -fsS --max-time 5 "http://127.0.0.1:$port/api/health" 2> /dev/null || echo "not answering on port $port"
}

status() {
  local target dir
  for target in prod staging bot; do
    dir="$(dir_of "$target")"
    printf '\n── %s ' "$target"
    printf '%.0s─' $(seq 1 $((60 - ${#target})))
    echo
    if [ ! -d "$dir/.git" ]; then
      echo "not set up ($dir)"
      continue
    fi
    echo "commit:  $(git -C "$dir" log -1 --format='%h %s (%cr)')"
    if [ "$target" != bot ]; then
      echo "address: $(env_get SITE_URL "$dir/.env" 2> /dev/null)"
      echo "health:  $(health "$target")"
    fi
    dc "$target" ps --format 'table {{.Service}}\t{{.Status}}' 2> /dev/null || echo "(not running)"
  done

  if [ -d "$(dir_of bot)/.git" ]; then
    printf '\n── bot: last 20 log lines\n'
    dc bot logs --tail 20 --no-log-prefix 2> /dev/null || true
  fi

  if [ -f "$ROOT/deploy.log" ]; then
    printf '\n── last deploys\n'
    tail -n 5 "$ROOT/deploy.log"
  fi
}

main "$@"
exit
