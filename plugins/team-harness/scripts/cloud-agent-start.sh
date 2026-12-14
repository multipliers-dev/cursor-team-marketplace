#!/usr/bin/env sh
# Portable Cloud Agent start (team-harness marketplace primitive).
# Prepend session PATH, log Node probe, then run repo-local ensure-hooks.

set -eu

SCRIPT_DIR=$(CDPATH= cd -- "$(dirname "$0")" && pwd)
REPO_ROOT=$(CDPATH= cd -- "$SCRIPT_DIR/.." && pwd)
# shellcheck source=/dev/null
. "$SCRIPT_DIR/cloud-agent-session-path.sh"

MARKER="team-harness-cloud-node-path"
LOG_DIR="${HOME}/.cursor"
LOG_FILE="${LOG_DIR}/${MARKER}.log"
START_NVMRC_BAD_LINE=""

start_nvmrc_pin_major() {
  _nvmrc="${REPO_ROOT}/.nvmrc"
  if [ ! -f "$_nvmrc" ]; then
    return 2
  fi
  _line=$(grep -v '^[[:space:]]*#' "$_nvmrc" | grep -v '^[[:space:]]*$' | head -1 | tr -d '[:space:]')
  if [ -z "$_line" ]; then
    return 3
  fi
  _major=$(printf '%s' "$_line" | sed 's/^v//' | cut -d. -f1)
  case "$_major" in
    '' | *[!0-9]*)
      START_NVMRC_BAD_LINE=$_line
      return 4
      ;;
  esac
  printf '%s' "$_major"
}

mkdir -p "$LOG_DIR"
{
  printf '=== cloud-agent-start %s ===\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
  printf 'PATH=%s\n' "$PATH"

  node_path=""
  actual_major=""
  actual_ready=0
  if command -v node >/dev/null 2>&1; then
    node_path=$(command -v node)
    _node_ver=$(node -v 2>/dev/null || printf '')
    _parsed_major=$(printf '%s' "$_node_ver" | sed 's/^v//' | cut -d. -f1)
    case "$_parsed_major" in
      '' | *[!0-9]*) ;;
      *)
        actual_major=$_parsed_major
        actual_ready=1
        ;;
    esac
    printf 'node=%s\n' "$node_path"
    node -v
  else
    printf 'node=not found\n'
  fi

  expected_major=""
  compare_actual="unavailable"
  compare_binary="missing"
  compare_tag="INDETERMINATE"

  if [ -n "$node_path" ]; then
    compare_binary=$node_path
  fi

  if [ "$actual_ready" -eq 1 ]; then
    compare_actual=$actual_major
    if pin_major=$(start_nvmrc_pin_major); then
      expected_major=$pin_major
      if [ "$pin_major" = "$actual_major" ]; then
        compare_tag="OK"
      else
        compare_tag="MISMATCH"
      fi
    else
      _pin_rc=$?
      case "$_pin_rc" in
        2)
          expected_major="unpinned (no .nvmrc)"
          compare_tag="UNPINNED"
          ;;
        3)
          expected_major="unavailable (.nvmrc empty)"
          compare_tag="INDETERMINATE"
          ;;
        4)
          expected_major="unavailable (.nvmrc invalid: ${START_NVMRC_BAD_LINE})"
          compare_tag="INDETERMINATE"
          ;;
        *)
          expected_major="unavailable (.nvmrc empty)"
          compare_tag="INDETERMINATE"
          ;;
      esac
    fi
  else
    compare_actual="unavailable"
    if pin_major=$(start_nvmrc_pin_major); then
      expected_major=$pin_major
    else
      _pin_rc=$?
      case "$_pin_rc" in
        2) expected_major="unpinned (no .nvmrc)" ;;
        3) expected_major="unavailable (.nvmrc empty)" ;;
        4) expected_major="unavailable (.nvmrc invalid: ${START_NVMRC_BAD_LINE})" ;;
        *) expected_major="unavailable (.nvmrc empty)" ;;
      esac
    fi
    compare_tag="INDETERMINATE"
  fi

  printf 'Node: expected major=%s, actual=%s, binary=%s [%s]\n' \
    "$expected_major" "$compare_actual" "$compare_binary" "$compare_tag"
} >>"$LOG_FILE"

# Block Cloud Agent work until agent-hooks bridge is live (fail closed, not silent skip).
ENSURE_HOOKS_MODE=wait ENSURE_HOOKS_WAIT_SECS="${ENSURE_HOOKS_START_WAIT_SECS:-120}" \
  sh "$SCRIPT_DIR/ensure-hooks.sh"