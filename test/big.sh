#!/bin/bash
# Runs the five big games side by side: big.sh <players> <level> <skill> <seconds> <shot folder>
D=$(dirname "$0"); for g in ${GAMES:-dash ko rally hero sky}; do node $D/big.js $g $1 $2 $3 $4 ${5:+$5/$g} & done; wait
