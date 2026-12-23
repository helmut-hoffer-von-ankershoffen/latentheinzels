#!/bin/zsh
# The small silent films of the fourteen nights for the front page, cut from the set's own films, and their first frames as pictures.
#   home/films.sh NIGHT-MEDIA OUT      OUT/night-08.mp4 goes to the media store under /media/home/; assets/home/night-08.webp and home/films.json into this repository
set -e
cd ${0:A:h:h}; M=$1; O=$2; mkdir -p $O; T=$(mktemp -d)
typeset -A FROM; FROM=(2 74.4 7 44.6)   # where the first frame of the usual place says little; steps of 14.884 s, eight bars. The last beat goes to black and the first frame comes hard on the one: never two moments over each other
for n in {1..14}; do
  k=${(l:2::0:)n}; at=${FROM[$n]:-29.768}
  ffmpeg -v error -ss $at -t 14.884 -i $M/film-$n.mp4 -an -vf "scale=640:360:flags=lanczos,fps=24,fade=t=out:st=14.42:d=0.40" -c:v libx264 -preset slow -crf 30 -maxrate 420k -bufsize 900k -pix_fmt yuv420p -threads 3 -movflags +faststart -y $O/night-$k.mp4
  ffmpeg -v error -ss $at -i $M/film-$n.mp4 -frames:v 1 -vf "scale=640:360:flags=lanczos" -y $T/$k.png
done
uv run -q --with pillow python - $T $O <<'Q'
import hashlib, json, sys
from pathlib import Path
from PIL import Image
t, o = Path(sys.argv[1]), Path(sys.argv[2]); marks = {}
for p in sorted(t.glob("*.png")):
    Image.open(p).convert("RGB").save(f"assets/home/night-{p.stem}.webp", "WEBP", quality=58, method=6)
    marks[f"night-{p.stem}.mp4"] = hashlib.sha256((o / f"night-{p.stem}.mp4").read_bytes()).hexdigest()[:8]
Path("home/films.json").write_text(json.dumps(marks, indent=1) + "\n")
Q
rm -r $T
