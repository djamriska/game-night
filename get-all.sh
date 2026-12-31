#!/bin/sh
# Downloads every game next to this folder (or updates them) so you can play from your laptop.
cd "$(dirname "$0")/.." || exit 1
for g in the-way-out deep-dig summit castle-siege panic-room blind-heist handlers the-way-out-remastered war-council doodle-duel; do
  if [ -d "$g/.git" ]; then git -C "$g" pull; else git clone "https://github.com/djamriska/$g.git"; fi
done
echo; echo "To play: python3 -m http.server 8080"; echo "Run it in: $(pwd)"; echo "Then open: http://YOUR-WIFI-ADDRESS:8080/game-night/"
