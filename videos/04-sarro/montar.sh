#!/bin/sh
# Une los tramos del render con el sonido
cd "$(dirname "$0")"
ffmpeg -nostdin -v error -y -f concat -safe 0 -i out/lista.txt -i audio/mezcla.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 24 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart jack_04_sarro_de_la_regadera.mp4
