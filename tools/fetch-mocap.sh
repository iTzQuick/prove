#!/bin/sh
# Downloads the motion-capture rigs used by the film set (Mixamo animations shipped with the three.js examples):
# Xbot (idle, walk, run, agree, headShake), Michelle (samba dance), Soldier (idle, walk, run). Not in git: Mixamo licence.
set -e
cd "$(dirname "$0")/../assets" 2>/dev/null || { mkdir -p "$(dirname "$0")/../assets"; cd "$(dirname "$0")/../assets"; }
mkdir -p mocap && cd mocap
for f in Xbot Michelle Soldier; do
  [ -s "$f.glb" ] || curl -sfL -o "$f.glb" "https://raw.githubusercontent.com/mrdoob/three.js/r160/examples/models/gltf/$f.glb"
done
ls -la
