#!/bin/bash
# Local copy of the website plus a pairing service. serve.sh <folder>; prints the two process ids
S=$1; R=$(dirname "$(readlink -f "$0")")/..; rm -rf "$S"; cp -r "$R/docs" "$S"; cp "$R/vendor/pose.jpg" "$S/"
echo "self.WAVE_PEER = { host: 'localhost', port: 9000, path: '/', secure: false, config: { iceServers: [] } }; self.WAVE_RELAY = ${RELAY:-null};" > "$S/config.js"
sed -i 's#https://0.peerjs.com wss://0.peerjs.com#http://localhost:9000 ws://localhost:9000 ws://localhost:8787#; s#img-src#img-src http:#' "$S/phone.html" "$S/karaoke.html"
(cd "$R/vendor" && exec node node_modules/peer/dist/bin/peerjs.js --host 0.0.0.0 --port 9000 --path / >/dev/null 2>&1) & echo $!
python3 -m http.server 8000 -d "$S" >/dev/null 2>&1 & echo $!
