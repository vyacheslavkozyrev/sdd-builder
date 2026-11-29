#!/usr/bin/env bash
# Task-level check: type check, lint, format check and tests for the whole workspace.
# Run from anywhere; exits non-zero on the first failure.
# A script that is not configured yet is reported as a failure, never a pass.
set -euo pipefail

cd "$(dirname "$0")/.."

echo "==> typecheck"
npm run typecheck

echo "==> lint"
npm run lint

echo "==> format"
npm run format:check

echo "==> test"
if [ "$(npm pkg get scripts.test)" != "{}" ]; then
  npm test
else
  echo "No 'test' script configured in package.json." >&2
  exit 1
fi

echo "==> task check passed"
