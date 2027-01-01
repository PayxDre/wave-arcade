#!/bin/bash
# Builds WaveArcade.exe with its name, icon and version inside, and nothing stripped out. Needs go and go-winres (go install github.com/tc-hib/go-winres@latest)
set -e; cd "$(dirname "$0")"; go-winres make --arch amd64; CGO_ENABLED=0 GOOS=windows GOARCH=amd64 go build -trimpath -o ../dist/WaveArcade.exe .
