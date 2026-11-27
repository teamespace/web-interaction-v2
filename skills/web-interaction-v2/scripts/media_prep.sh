#!/usr/bin/env bash
# media_prep.sh — make generated media web-ready. Needs ffmpeg/ffprobe.
#
#   media_prep.sh info     <in>                               size, fps, frames, codec, GOP, audio
#   media_prep.sh scrub    <in.mp4> <out.mp4> [width=1920] [fps=24] [crf=20]
#        all-intra H.264 for cursor/scroll scrubbing (every frame is a keyframe, seeks are instant),
#        plus <out>-m.mp4: 960 wide, also all-intra (phones scrub it by drag/scroll too)
#   media_prep.sh loop     <in.mp4> <out.mp4> [width=1600] [crf=24]      ambient loop, small, no audio
#   media_prep.sh pingpong <in.mp4> <out.mp4> [width=1600] [crf=24]      forward + reverse = seamless loop
#   media_prep.sh poster   <in.mp4> <out.jpg|webp> [time=0]              first frame (or at time) as poster
#   media_prep.sh frames   <in.mp4> <out-dir> [fps=24] [width=1600] [quality=78]
#        image sequence (WebP) + manifest.json for canvas scrubbing (most robust on iOS)
#   media_prep.sh key      <in.png> <out.webp> [color=green] [similarity=0.28] [blend=0.08]
#        cut out a green-screen background. Default (green): a "greenness" matte — alpha from how much
#        greener a pixel is than its red/blue — plus despill. Robust to the uneven green image models
#        return (never pure #00FF00) and to green bounce light on the product's shadow side, which a plain
#        colorkey cuts holes into. Another colour (e.g. 0xffffff) uses colorkey with similarity/blend.
#        Blue key (0x0000ff / blue) works the same way: a "blueness" matte plus blue despill (b <= max(r,g)+6).
#        Use it for green/mint products that have white details (bristles, stitching, labels):
#          media_prep.sh key in.png out.webp 0x0000ff
#        White key (0xffffff, plain colorkey, no despill) only for green objects WITHOUT white parts; it eats them.
#        Stickers with a white border: generate on #00FF00, never white (a white key eats the border).
#        Glass/clear products: not on green (it shows through); use the provider's transparent output.
#   media_prep.sh webp     <in> <out.webp> [width] [quality=82]          compress a still (keeps alpha)
#        also the way to resize cutouts when cwebp is missing: ffmpeg libwebp keeps the alpha channel
#   media_prep.sh bbox     <cutout.webp|png>
#        where the object sits in a cutout canvas (from alpha): px box + shares for CONFIG/CSS
#        (fill = object width / canvas width, base = bottom edge / canvas height → transform-origin y)
#   media_prep.sh diff     <master> <edit> <out.png> [threshold=24]
#        what did an image edit change? white = changed pixels (difference blend, eroded to drop noise),
#        prints the bounding box. Look at it: only the area you asked to edit may be white.
set -euo pipefail
cmd="${1:-}"; shift || true
need() { command -v "$1" >/dev/null || { echo "needs $1 (brew install ffmpeg)" >&2; exit 2; }; }
need ffmpeg; need ffprobe
ENC_COLOR=(-color_primaries bt709 -color_trc bt709 -colorspace bt709)
# True for a 0x00ff00-ish key (strong green, weak red and blue) or the names green/lime.
is_green() {
  local c="${1#0x}"; c="${c#0X}"; c="${c#\#}"
  case "$c" in green|lime|Green|Lime) return 0 ;; esac
  [[ "$c" =~ ^[0-9a-fA-F]{6}$ ]] || return 1
  local r=$((16#${c:0:2})) g=$((16#${c:2:2})) b=$((16#${c:4:2}))
  (( g >= 160 && r <= 96 && b <= 96 ))
}
# Same for a 0x0000ff-ish key (strong blue, weak red and green) or the name blue. Image models return ~#022AFB.
is_blue() {
  local c="${1#0x}"; c="${c#0X}"; c="${c#\#}"
  case "$c" in blue|Blue) return 0 ;; esac
  [[ "$c" =~ ^[0-9a-fA-F]{6}$ ]] || return 1
  local r=$((16#${c:0:2})) g=$((16#${c:2:2})) b=$((16#${c:4:2}))
  (( b >= 160 && r <= 96 && g <= 96 ))
}

case "$cmd" in
  info)
    ffprobe -v error -select_streams v:0 -count_packets \
      -show_entries stream=codec_name,width,height,r_frame_rate,nb_read_packets,pix_fmt:format=duration,size \
      -of default=nw=1 "$1"
    printf 'keyframes: '; ffprobe -v error -select_streams v:0 -skip_frame nokey -count_frames \
      -show_entries stream=nb_read_frames -of csv=p=0 "$1"
    printf 'audio streams: '; ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$1" | wc -l | tr -d ' '
    ;;
  scrub)
    in="$1"; out="$2"; w="${3:-1920}"; fps="${4:-24}"; crf="${5:-20}"
    ffmpeg -v error -y -i "$in" -an -vf "fps=$fps,scale=$w:-2:flags=lanczos,format=yuv420p" \
      -c:v libx264 -preset slow -crf "$crf" -g 1 -keyint_min 1 -bf 0 -sc_threshold 0 -x264-params mbtree=0 \
      "${ENC_COLOR[@]}" -movflags +faststart "$out"
    ffmpeg -v error -y -i "$in" -an -vf "fps=$fps,scale=960:-2:flags=lanczos,format=yuv420p" \
      -c:v libx264 -preset slow -crf 25 -g 1 -keyint_min 1 -bf 0 -sc_threshold 0 -x264-params mbtree=0 \
      "${ENC_COLOR[@]}" -movflags +faststart "${out%.mp4}-m.mp4"
    du -h "$out" "${out%.mp4}-m.mp4"
    ;;
  loop)
    in="$1"; out="$2"; w="${3:-1600}"; crf="${4:-24}"
    ffmpeg -v error -y -i "$in" -an -vf "scale=$w:-2:flags=lanczos,format=yuv420p" \
      -c:v libx264 -preset slow -crf "$crf" -g 48 "${ENC_COLOR[@]}" -movflags +faststart "$out"
    du -h "$out" | sed 's|	| |'
    ;;
  pingpong)
    in="$1"; out="$2"; w="${3:-1600}"; crf="${4:-24}"
    ffmpeg -v error -y -i "$in" -an -filter_complex \
      "[0:v]scale=$w:-2:flags=lanczos,format=yuv420p,split[a][b];[b]reverse,trim=start_frame=1,setpts=PTS-STARTPTS[r];[a][r]concat=n=2:v=1:a=0[v]" \
      -map "[v]" -c:v libx264 -preset slow -crf "$crf" -g 48 "${ENC_COLOR[@]}" -movflags +faststart "$out"
    du -h "$out" | sed 's|	| |'
    ;;
  poster)
    in="$1"; out="$2"; t="${3:-0}"
    # -q:v means "lower is better" for JPEG but "quality 0-100" for WebP: pick per format
    case "${out##*.}" in
      webp) ffmpeg -v error -y -ss "$t" -i "$in" -frames:v 1 -c:v libwebp -quality 84 "$out" ;;
      *)    ffmpeg -v error -y -ss "$t" -i "$in" -frames:v 1 -q:v 3 "$out" ;;
    esac
    du -h "$out" | sed 's|	| |'
    ;;
  frames)
    in="$1"; dir="$2"; fps="${3:-24}"; w="${4:-1600}"; q="${5:-78}"
    mkdir -p "$dir"
    ffmpeg -v error -y -i "$in" -vf "fps=$fps,scale=$w:-2:flags=lanczos" -c:v libwebp -quality "$q" "$dir/f%04d.webp"
    n=$(ls "$dir"/f*.webp | wc -l | tr -d ' ')
    IFS=x read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$dir/f0001.webp")
    printf '{ "count": %s, "fps": %s, "width": %s, "height": %s, "pattern": "f%%04d.webp", "start": 1 }\n' "$n" "$fps" "$W" "$H" > "$dir/manifest.json"
    du -sh "$dir" | awk '{print $1" total"}'; cat "$dir/manifest.json"
    ;;
  key)
    in="$1"; out="$2"; color="${3:-green}"; sim="${4:-0.28}"; blend="${5:-0.08}"
    if is_green "$color"; then
      # alpha: fully opaque below 50 "greenness" (g - max(r,b)), fully clear above 95; despill caps g near (r+b)/2.
      # Tested on Flow/Nano Banana green screens (~#17CF2D): no holes on the product, clean edges on dark and light.
      vf="format=rgba,geq=r='r(X,Y)':g='min(g(X,Y),(r(X,Y)+b(X,Y))/2+12)':b='b(X,Y)':a='clip((95-(g(X,Y)-max(r(X,Y),b(X,Y))))*255/45,0,255)'"
    elif is_blue "$color"; then
      # mirror of the green matte: "blueness" = b - max(r,g); despill caps b at max(r,g)+6, so blue bounce on the
      # shadow side and the blue fringe on edges go neutral. Mint/teal plastic (b < g) and white bristles stay untouched.
      vf="format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='min(b(X,Y),max(r(X,Y),g(X,Y))+6)':a='clip((95-(b(X,Y)-max(r(X,Y),g(X,Y))))*255/45,0,255)'"
    else
      vf="colorkey=$color:$sim:$blend"; echo "key $color: colorkey, no despill"
    fi
    ffmpeg -v error -y -i "$in" -vf "$vf,format=yuva420p" -c:v libwebp -quality 86 -lossless 0 "$out"
    du -h "$out" | sed 's|	| |'
    echo "check the edge on a dark and a light background before using it"
    ;;
  bbox)
    in="$1"
    IFS=x read -r W H < <(ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0:s=x "$in")
    box=$(ffmpeg -v info -i "$in" -vf "alphaextract,bbox=min_val=16" -f null - 2>&1 | grep -o 'x1:[0-9]* x2:[0-9]* y1:[0-9]* y2:[0-9]*' | tail -1 || true)
    [[ -n "$box" ]] || { echo "no alpha channel in $in"; exit 1; }
    read -r x1 x2 y1 y2 < <(echo "$box" | sed -E 's/[xy][12]://g')
    awk -v W="$W" -v H="$H" -v x1="$x1" -v x2="$x2" -v y1="$y1" -v y2="$y2" 'BEGIN {
      printf "canvas %dx%d  object x %d-%d  y %d-%d\n", W, H, x1, x2, y1, y2;
      printf "fill %.3f (width share)  height %.3f  base %.3f  centre-x %.3f\n", (x2-x1+1)/W, (y2-y1+1)/H, (y2+1)/H, (x1+x2+1)/2/W }'
    ;;
  diff)
    a="$1"; b="$2"; out="$3"; th="${4:-24}"
    ffmpeg -v info -y -i "$a" -i "$b" -filter_complex \
      "[1:v][0:v]scale2ref[e][m];[m]format=gbrp[m2];[e]format=gbrp[e2];[m2][e2]blend=all_mode=difference,format=gray,lutyuv=y='if(gt(val,$th),255,0)',erosion,bbox=min_val=128" \
      -frames:v 1 "$out" 2>&1 | grep -o 'x1:.*h:[0-9]*' || echo "no pixel changed by more than $th"
    echo "changed pixels are white in $out: check that they cover only the area you asked to edit"
    ;;
  webp)
    in="$1"; out="$2"; w="${3:-}"; q="${4:-82}"
    vf="format=yuva420p"; [[ -n "$w" ]] && vf="scale=$w:-2:flags=lanczos,$vf"
    ffmpeg -v error -y -i "$in" -vf "$vf" -c:v libwebp -quality "$q" "$out"
    du -h "$out" | sed 's|	| |'
    ;;
  *)
    sed -n '2,30p' "$0" | sed 's/^# \{0,1\}//'; exit 2 ;;
esac
