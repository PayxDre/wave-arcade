#!/bin/sh
# Downloads the libraries and tracking models that build.py packs into the site
set -e; mkdir -p vendor/font; cd vendor
npm pack @mediapipe/tasks-vision@1.5.0 @fontsource/fredoka@6.0.1
tar xzf mediapipe-tasks-vision-*.tgz; tar xzf fontsource-fredoka-*.tgz -C font && mv font/package font/fredoka
npm init -y >/dev/null; npm i esbuild@0.28.2 qrcode-generator@2.0.4 peerjs@1.5.5 peer@1.0.2
M=https://storage.googleapis.com/mediapipe-models/pose_landmarker
curl -sSfL -o pose_lite.task $M/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task
curl -sSfL -o pose_full.task $M/pose_landmarker_full/float16/latest/pose_landmarker_full.task
