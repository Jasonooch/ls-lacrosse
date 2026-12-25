#!/usr/bin/env bash
# Vercel build command (see vercel.json). Production builds apply pending database migrations first,
# because the build prerenders pages from the database and fails if a column is missing.
# Preview builds never migrate, so an unmerged branch can't change a database it shares with production.
set -euo pipefail

if [ "${VERCEL_ENV:-}" = "production" ]; then
  log=$(mktemp)
  # If the database was ever changed by Payload's dev mode, `migrate` warns about data loss and asks
  # whether to go on. Always answer no: unanswered, it would hang the build.
  printf 'n\n' | pnpm run payload migrate 2>&1 | tee "$log"

  # Declining exits 0 without migrating. "Done." is only logged when it really finished.
  if ! grep -q 'Done\.' "$log"; then
    echo "Migrations did not run: Payload needs a manual confirmation. Run 'pnpm payload migrate:status'" >&2
    echo "against the production database and resolve it there before redeploying." >&2
    exit 1
  fi
fi

# Vercel restores .next/cache between builds. Its saved query results can predate a recent edit, and
# would be baked into the pages built now.
rm -rf .next/cache/fetch-cache

pnpm run build
