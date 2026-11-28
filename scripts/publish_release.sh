#!/usr/bin/env bash
# publish_release.sh <release-tag> "<title>" <notes.md> <file>...
# Writes release/<tag>.json (+ split parts for files > 95 MB, + copies of untracked files),
# commits and pushes them on the current branch. Then start the "Publish release" workflow
# (workflow_dispatch, input manifest=release/<tag>.json) – it creates the GitHub Release.
# After the release is up, `publish_release.sh --cleanup <tag>` removes the parts from the tree.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
if [ "$1" = "--cleanup" ]; then
  git rm -rq --ignore-unmatch "release/parts/$2" "release/files/$2"; git commit -qm "Release $2: remove upload parts" || true; exit 0
fi
TAG=$1; TITLE=$2; NOTES=$3; shift 3
TARGET=$(git rev-parse HEAD)
mkdir -p release; FILES=(); PJSON="{"
for f in "$@"; do
  b=$(basename "$f"); sz=$(stat -c%s "$f")
  if [ "$sz" -gt 95000000 ]; then
    d="release/parts/$TAG"; mkdir -p "$d"; split -b 95M -d "$f" "$d/$b.part"
    PJSON+="\"$b\": [$(ls $d/$b.part* | sed 's/.*/"&"/' | paste -sd,)],"
  elif git ls-files --error-unmatch "$f" >/dev/null 2>&1 && git diff --quiet HEAD -- "$f"; then
    FILES+=("$f")
  else
    d="release/files/$TAG"; mkdir -p "$d"; cp "$f" "$d/"; FILES+=("$d/$b")
  fi
done
PJSON="${PJSON%,}}"
python3 - "release/$TAG.json" "$TAG" "$TITLE" "$TARGET" "$NOTES" "$PJSON" "${FILES[@]:-}" <<'PY'
import json,sys
out,tag,title,target,notes,parts,*files=sys.argv[1:]
json.dump({"tag":tag,"title":title,"target":target,"notes":open(notes).read(),"files":[f for f in files if f],"parts":json.loads(parts)},open(out,"w"),indent=1)
PY
git add release && git commit -qm "Release upload: $TAG"
for i in 1 2 3 4; do git push -q origin HEAD && break || sleep $((2**i)); done
echo "Manifest: release/$TAG.json – trigger workflow 'Publish release' on $(git rev-parse --abbrev-ref HEAD)"
