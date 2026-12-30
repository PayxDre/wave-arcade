#!/bin/bash
# sheet.sh out.png a.png b.png ... : two-column contact sheet
o=$1; shift; n=$#; i=""; f=""; l=""; k=0
for x in "$@"; do i="$i -i $x"; f="$f[$k]scale=800:450[s$k];"; l="$l|$(( (k%2)*800 ))_$(( k/2*450 ))"; k=$((k+1)); done
s=""; for ((j=0;j<k;j++)); do s="$s[s$j]"; done
ffmpeg -y -loglevel error $i -filter_complex "$f${s}xstack=inputs=$n:layout=${l:1}:fill=black" $o
