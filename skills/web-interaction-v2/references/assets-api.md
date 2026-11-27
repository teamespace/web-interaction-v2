# Rute C — API key sendiri

Dua script stdlib (tanpa `pip install`) di `scripts/`. Key **hanya** dibaca dari environment. Kalau belum ada, beri tahu user perintahnya dan biarkan user sendiri yang menjalankan; jangan menyimpan key ke file, `.env` di repo, atau log.

```bash
export OPENAI_API_KEY=...     # gambar: gpt-image
export GEMINI_API_KEY=...     # gambar: Nano Banana · video: Veo/Omni
export FAL_KEY=...            # video: Kling, Seedance, Wan, dll. lewat fal.ai
```

Cek tanpa membocorkan nilai: `env | cut -d= -f1 | grep -E '^(OPENAI_API_KEY|GEMINI_API_KEY|FAL_KEY)$'`.

## Gambar — `scripts/gen_image.py`

```bash
# still 16:9 (OpenAI)
python3 scripts/gen_image.py --provider openai --size 1536x864 --quality medium \
  --prompt "Studio product photograph: ..." --out <build>/assets/raw/hero.webp

# cutout transparan (OpenAI, butuh model yang mendukung transparansi)
python3 scripts/gen_image.py --provider openai --transparent --size 1024x1536 \
  --prompt "A glass jar of chilli sambal, three-quarter view, soft studio light ..." --out <build>/assets/raw/jar.png

# varian konsisten dari gambar pertama (edit dengan referensi)
python3 scripts/gen_image.py --provider openai --ref <build>/assets/raw/jar.png \
  --prompt "Same jar, same angle, same light. Only the label colour changes to deep green." --out <build>/assets/raw/jar-green.png
# what did the edit really change? white = changed pixels; only the label may be white
scripts/media_prep.sh diff <build>/assets/raw/jar.png <build>/assets/raw/jar-green.png <build>/assets/raw/jar-green-diff.png

# Gemini (Nano Banana), rasio via --aspect
python3 scripts/gen_image.py --provider gemini --aspect 16:9 --prompt "..." --out <build>/assets/raw/plate.webp

# model apa saja yang bisa dipakai key ini
python3 scripts/gen_image.py --provider openai --list-models
python3 scripts/gen_image.py --provider gemini --list-models
```

- Default model (diset 2026-11-27): OpenAI `gpt-image-2.5-flare` (mendukung latar transparan; `gpt-image-2` tidak), Gemini `gemini-2.5-flash-image`. Ganti dengan `--model` atau env `WIV2_OPENAI_IMAGE_MODEL` / `WIV2_GEMINI_IMAGE_MODEL`. Kalau dapat HTTP 400/404 soal model, jalankan `--list-models`.
- OpenAI: ukuran `WIDTHxHEIGHT` kelipatan 16, rasio 1:3–3:1 (`1536x864`, `1024x1536`, `1536x1024`). `--transparent` butuh output `.png`/`.webp`.
- Kalimat "No text, no letters, no words, no watermark, no signature." ditambahkan otomatis (matikan dengan `--no-negative`).
- Setiap file mendapat sidecar `<file>.json` berisi provider, model, prompt. Simpan untuk tim.
- Generate beberapa gambar paralel (jalankan beberapa perintah di background), lalu lanjut membangun selama menunggu.

## Video — `scripts/gen_video.py`

```bash
# Gemini API: start + end frame (scrub-clip), 16:9
python3 scripts/gen_video.py --provider gemini --start raw/gaze-start.png --end raw/gaze-end.png \
  --duration 8 --aspect 16:9 --prompt "Locked-off camera ... one continuous motion ... nothing else moves." \
  --out <build>/assets/raw/gaze.mp4

# loop: start = end
python3 scripts/gen_video.py --provider gemini --start raw/plate.png --end raw/plate.png --prompt "..." --out raw/loop.mp4

# fal.ai: nama field input berbeda per model, cek halaman modelnya di fal.ai
python3 scripts/gen_video.py --provider fal --fal-model fal-ai/kling-video/v2.1/pro/image-to-video \
  --start raw/a.png --end raw/b.png --start-key image_url --end-key tail_image_url \
  --param duration=5 --prompt "..." --out raw/turn.mp4

python3 scripts/gen_video.py --provider gemini --list-models   # model + apakah mendukung predictLongRunning
```

- Gemini: `POST …/models/<model>:predictLongRunning` lalu poll operasi tiap 10 s. Default model `gemini-omni-1.2-flash` (pengganti Veo 3.1 preview yang dimatikan 2026-10-22). Pastikan model yang dipakai mendukung `predictLongRunning` (lihat `--list-models`). Audio Veo selalu menyala; script membuang track audio.
- fal: queue API (`queue.fal.run`), header `Authorization: Key $FAL_KEY`, gambar dikirim sebagai data URI.
- **OpenAI tidak punya API video lagi** (Sora/Videos API ditutup 2026-09-24).
- Setelah generate: `scripts/media_prep.sh scrub|loop|pingpong|frames|poster` (lihat `assets.md` §4).

## Biaya dan waktu

- Sebut perkiraan jumlah panggilan di asset plan (mis. "6 gambar + 2 video") dan minta persetujuan sebelum batch.
- Video 1–6 menit per klip. Jalankan di background dan lanjutkan build dengan poster/placeholder.
- Kalau provider mengembalikan error kuota/billing, berhenti dan laporkan ke user; jangan mencoba provider lain diam-diam.
