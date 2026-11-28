#!/usr/bin/env bash
# publish_release.sh <release-tag> "<title>" <notes.md> <file>...
# Pushes a temporary upload-<tag> tag; the "Publish release" workflow creates the GitHub Release.
# Files > 95 MB are split into parts for the upload commit only (never on a branch).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
TAG=$1; TITLE=$2; NOTES=$3; shift 3
BR=$(git rev-parse --abbrev-ref HEAD); TARGET=$(git rev-parse HEAD)
WT=$(mktemp -d); git worktree add -q --detach "$WT" "$TARGET"
mkdir -p "$WT/release"
FILES=(); declare -A PARTS
for f in "$@"; do
  sz=$(stat -c%s "$f")
  if [ "$sz" -gt 95000000 ]; then
    b=$(basename "$f"); mkdir -p "$WT/release/parts"
    split -b 95M -d "$f" "$WT/release/parts/$b.part"
    PARTS[$b]=$(cd "$WT" && ls release/parts/$b.part* | tr '\n' ' ')
  elif git ls-files --error-unmatch "$f" >/dev/null 2>&1 && git diff --quiet HEAD -- "$f"; then
    FILES+=("$f")
  else
    mkdir -p "$WT/release/files"; cp "$f" "$WT/release/files/"; FILES+=("release/files/$(basename "$f")")
  fi
done
python3 - "$WT/release/manifest.json" "$TAG" "$TITLE" "$TARGET" "$NOTES" "${FILES[@]:-}" <<PY
import json,sys
out,tag,title,target,notes,*files=sys.argv[1:]
parts={k:v.split() for k,v in {$(for k in "${!PARTS[@]}"; do printf '"%s":"%s",' "$k" "${PARTS[$k]}"; done)}.items()}
json.dump({"tag":tag,"title":title,"target":target,"notes":open(notes).read(),"files":[f for f in files if f],"parts":parts},open(out,"w"),indent=1)
PY
( cd "$WT" && git add -A release && git commit -qm "Release upload: $TAG" && git tag -f "upload-$TAG" && git push -q origin "upload-$TAG" )
git worktree remove --force "$WT"; git tag -d "upload-$TAG" >/dev/null
echo "Pushed upload-$TAG – release will appear at https://github.com/Funnylookingclouds/AI_weekly/releases/tag/$TAG"
