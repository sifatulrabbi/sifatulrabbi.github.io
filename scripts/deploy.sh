#!/bin/sh
# Puts a new release in build/, where nginx serves build/client. The release is
# built next to it, so a failure at any step leaves the live one in place.
set -eu
cd "$(dirname "$0")/.."

next=.deploy/next
previous=.deploy/previous

bun run test
rm -rf "$next"
BUILD_DIRECTORY="$next" bun run build

# Stopping between the two moves would leave the site with no files at all.
trap '' HUP INT TERM
rm -rf "$previous"
if [ -d build ]; then mv build "$previous"; fi
if ! mv "$next" build; then
  if [ -d "$previous" ]; then mv "$previous" build; fi
  echo "The new release could not be moved into build/." >&2
  exit 1
fi
echo "Deployed. The release before this one is in $previous."
