#!/usr/bin/env bash
# Regenerates every derived media file in public/ from the game repository (read only).
#   GAME=/path/to/spaceporttycoon bash scripts/media.sh
# Tools: magick (ImageMagick 7), cwebp, avifenc, ffmpeg. Nothing is downloaded.
# ONLY=shots|hero|video|icons|press|fonts to run a single step.
set -euo pipefail
GAME="${GAME:-../../spaceporttycoon}"
OUT="$(cd "$(dirname "$0")/.." && pwd)/public"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
step() { [ -z "${ONLY:-}" ] || [ "$ONLY" = "$1" ]; }

# Game screenshots (real captures, iPad 4:3): 1600 and 800 px, AVIF + WebP, per language.
if step shots; then
  mkdir -p "$OUT/media/shots"
  for lang in fr en; do
    src="$GAME/fastlane/screenshots/$([ $lang = fr ] && echo fr-FR || echo en-US)"
    for f in "$src"/ipad_0*.jpg; do
      id="$(basename "$f" .jpg | sed 's/^ipad_0[0-9]_//')"
      for w in 1600 800; do
        magick "$f" -resize "${w}x" -strip "$TMP/s.png"
        cwebp -quiet -q 80 "$TMP/s.png" -o "$OUT/media/shots/$id-$lang-$w.webp"
        avifenc -q 55 -s 6 "$TMP/s.png" "$OUT/media/shots/$id-$lang-$w.avif" >/dev/null
      done
    done
  done
fi

# Hero: the App Store header art (isometric spaceport), 2400 / 1600 / 960 px, plus a portrait crop for phones.
if step hero; then
  mkdir -p "$OUT/media/hero"
  art="$GAME/fastlane/header/header_5244x2950.jpg"
  for w in 2400 1600 960; do
    magick "$art" -resize "${w}x" -strip "$TMP/h.png"
    cwebp -quiet -q 78 "$TMP/h.png" -o "$OUT/media/hero/base-$w.webp"
    avifenc -q 50 -s 6 "$TMP/h.png" "$OUT/media/hero/base-$w.avif" >/dev/null
  done
  # Portrait crop (3:4) centred on the launch pads, for narrow screens.
  magick "$art" -gravity west -crop 2950x2950+600+0 +repage -resize 900x900 -strip "$TMP/p.png"
  cwebp -quiet -q 78 "$TMP/p.png" -o "$OUT/media/hero/base-square-900.webp"
  avifenc -q 50 -s 6 "$TMP/p.png" "$OUT/media/hero/base-square-900.avif" >/dev/null
  # Link preview (Open Graph) 1200x630.
  magick "$art" -resize 1200x675^ -gravity center -extent 1200x630 -quality 84 -strip "$OUT/og-image.jpg"
fi

# Trailer: the App Store preview (iPad, 27.5 s), 1280x960 H.264 + VP9, with sound, and a poster.
if step video; then
  mkdir -p "$OUT/media/video"
  for lang in fr en; do
    src="$GAME/build/store_previews/preview_${lang}_ipad.mp4"
    ffmpeg -loglevel error -y -i "$src" -vf scale=1280:-2 -c:v libx264 -profile:v high -preset slow -crf 27 -pix_fmt yuv420p \
      -c:a aac -b:a 96k -movflags +faststart "$OUT/media/video/trailer-$lang.mp4"
    ffmpeg -loglevel error -y -i "$src" -vf scale=1280:-2 -c:v libvpx-vp9 -b:v 0 -crf 40 -row-mt 1 -deadline good -cpu-used 2 \
      -c:a libopus -b:a 80k "$OUT/media/video/trailer-$lang.webm"
    ffmpeg -loglevel error -y -ss 21 -i "$src" -frames:v 1 -vf scale=1280:-2 "$TMP/poster.png"
    cwebp -quiet -q 78 "$TMP/poster.png" -o "$OUT/media/video/trailer-$lang-poster.webp"
  done
fi

# Icons from the store icon (1024 px).
if step icons; then
  icon="$GAME/assets/branding/app_icon/icon_1024.png"
  magick "$icon" -resize 512x512 -strip "$OUT/icon-512.png"
  magick "$icon" -resize 192x192 -strip "$OUT/icon-192.png"
  magick "$icon" -resize 180x180 -strip "$OUT/apple-touch-icon.png"
  magick "$icon" -resize 32x32 -strip "$OUT/favicon-32.png"
  magick "$icon" -define icon:auto-resize=48,32,16 "$OUT/favicon.ico"
  magick "$icon" -resize 160x160 -strip "$TMP/i.png"
  cwebp -quiet -q 85 "$TMP/i.png" -o "$OUT/media/icon-160.webp"
fi

# Press kit: icon 1024 PNG and iPad screenshots as 2048 px JPEG, both languages.
if step press; then
  mkdir -p "$OUT/media/press"
  cp "$GAME/assets/branding/app_icon/icon_1024.png" "$OUT/media/press/spaceport-tycoon-icon-1024.png"
  magick "$GAME/fastlane/header/header_3840x1646.jpg" -resize 2560x -quality 85 -strip "$OUT/media/press/spaceport-tycoon-key-art-2560.jpg"
  for lang in fr en; do
    src="$GAME/fastlane/screenshots/$([ $lang = fr ] && echo fr-FR || echo en-US)"
    for f in "$src"/ipad_0*.jpg; do
      n="$(basename "$f" .jpg | sed 's/^ipad_//')"
      magick "$f" -resize 2048x -quality 84 -strip "$OUT/media/press/spaceport-tycoon-$lang-$n.jpg"
    done
  done
fi

# Fonts: the game's own typefaces (SIL Open Font License 1.1), with their licence files.
if step fonts; then
  mkdir -p "$OUT/fonts"
  cp "$GAME/assets/fonts/Orbitron-Bold.ttf" "$GAME/assets/fonts/Orbitron-Black.ttf" \
     "$GAME/assets/fonts/Exo2-Regular.ttf" "$GAME/assets/fonts/Exo2-SemiBold.ttf" "$GAME/assets/fonts/Exo2-Bold.ttf" "$OUT/fonts/"
  cp "$GAME/assets/fonts/OFL-Orbitron.txt" "$GAME/assets/fonts/OFL-Exo2.txt" "$OUT/fonts/"
fi
echo "media: done"
