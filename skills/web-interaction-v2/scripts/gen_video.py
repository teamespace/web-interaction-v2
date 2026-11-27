#!/usr/bin/env python3
"""gen_video.py — generate one short clip with your own API key (route C in references/assets-api.md).

  # Gemini API (Google): first frame + last frame, 16:9, 8 s
  python3 gen_video.py --provider gemini --prompt "..." --start a.png --end b.png --duration 8 --out assets/turn.mp4
  python3 gen_video.py --provider gemini --list-models      # models + whether they support predictLongRunning

  # fal.ai queue (Kling, Seedance, Wan, …). Input field names differ per model: check its page on fal.ai.
  python3 gen_video.py --provider fal --fal-model fal-ai/kling-video/v2.1/pro/image-to-video \
      --prompt "..." --start a.png --end b.png --start-key image_url --end-key tail_image_url \
      --param duration=5 --out assets/turn.mp4

Keys come only from the environment: GEMINI_API_KEY, FAL_KEY. Nothing is written to disk except the clip.
The audio track is always removed (deliverables are silent). A sidecar <out>.json keeps the prompt.
OpenAI's video API (Sora) was shut down on 2026-09-24, so it is not a provider here.
Model ids change often (defaults set 2026-11-27): use --model / WIV2_GEMINI_VIDEO_MODEL and --list-models.
"""
import argparse, base64, json, mimetypes, os, shutil, subprocess, sys, time
import urllib.request, urllib.error

GEMINI_MODEL = os.environ.get("WIV2_GEMINI_VIDEO_MODEL", "gemini-omni-1.2-flash")
BASE = "https://generativelanguage.googleapis.com/v1beta"


def die(msg, code=1):
    print(msg, file=sys.stderr)
    sys.exit(code)


def key(name):
    v = os.environ.get(name)
    if not v:
        die(f"{name} is not set. Ask the user to run:  export {name}=...  (never paste keys into files)", 2)
    return v


def http(url, data=None, headers=None, method=None, timeout=300, raw=False):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            body = r.read()
            return body if raw else json.loads(body or b"{}")
    except urllib.error.HTTPError as e:
        hint = {401: "\nhint: the key was rejected. Ask the user to create a new key and export it again.",
                403: "\nhint: the key has no access to this model.",
                404: "\nhint: model id not found, run with --list-models."}.get(e.code, "")
        die(f"HTTP {e.code} from {url}\n{e.read().decode('utf-8', 'replace')[:1500]}{hint}")


def b64(path):
    return base64.b64encode(open(path, "rb").read()).decode()


def mime(path):
    return mimetypes.guess_type(path)[0] or "image/png"


def parse_params(items):
    out = {}
    for it in items or []:
        k, v = it.split("=", 1)
        try:
            out[k] = json.loads(v)
        except ValueError:
            out[k] = v
    return out


def gemini(a):
    k = key("GEMINI_API_KEY")
    h = {"x-goog-api-key": k, "Content-Type": "application/json"}
    if a.list_models:
        data = http(f"{BASE}/models?pageSize=1000", headers=h)
        for m in data.get("models", []):
            meth = m.get("supportedGenerationMethods", [])
            if "predictLongRunning" in meth or "veo" in m["name"] or "omni" in m["name"]:
                print(m["name"].replace("models/", ""), "-", ",".join(meth))
        return None
    inst = {"prompt": a.prompt}
    if a.start:
        inst["image"] = {"inlineData": {"mimeType": mime(a.start), "data": b64(a.start)}}
    if a.end:
        inst["lastFrame"] = {"inlineData": {"mimeType": mime(a.end), "data": b64(a.end)}}
    params = {"aspectRatio": a.aspect}
    if a.duration:
        params["durationSeconds"] = a.duration
    if a.resolution:
        params["resolution"] = a.resolution
    params.update(parse_params(a.param))
    op = http(f"{BASE}/models/{a.model}:predictLongRunning", json.dumps({"instances": [inst], "parameters": params}).encode(), h)
    name = op.get("name") or die(f"unexpected response: {op}")
    print("submitted", name, "(polling every 10 s)")
    t0 = time.time()
    while not op.get("done"):
        if time.time() - t0 > a.timeout:
            die(f"timed out after {a.timeout}s; operation {name} may still finish")
        time.sleep(10)
        op = http(f"{BASE}/{name}", headers=h)
    if "error" in op:
        die(f"generation failed: {op['error']}")
    try:
        uri = op["response"]["generateVideoResponse"]["generatedSamples"][0]["video"]["uri"]
    except (KeyError, IndexError):
        die("no video in response:\n" + json.dumps(op)[:1200])
    return http(uri, headers={"x-goog-api-key": k}, raw=True, timeout=600)


def fal(a):
    k = key("FAL_KEY")
    if not a.fal_model:
        die("--fal-model is required for --provider fal (e.g. fal-ai/kling-video/v2.1/pro/image-to-video)")
    h = {"Authorization": f"Key {k}", "Content-Type": "application/json"}
    body = {"prompt": a.prompt}
    if a.start:
        body[a.start_key] = f"data:{mime(a.start)};base64,{b64(a.start)}"
    if a.end:
        body[a.end_key] = f"data:{mime(a.end)};base64,{b64(a.end)}"
    if a.aspect and not a.start:
        body["aspect_ratio"] = a.aspect
    if a.duration:
        body["duration"] = str(a.duration)
    body.update(parse_params(a.param))
    sub = http(f"https://queue.fal.run/{a.fal_model}", json.dumps(body).encode(), h)
    status_url, response_url = sub.get("status_url"), sub.get("response_url")
    if not status_url:
        die(f"unexpected response: {sub}")
    print("submitted", sub.get("request_id"), "(polling every 8 s)")
    t0 = time.time()
    while True:
        st = http(status_url, headers=h)
        if st.get("status") == "COMPLETED":
            break
        if time.time() - t0 > a.timeout:
            die("timed out; check the request later at " + response_url)
        time.sleep(8)
    res = http(response_url, headers=h)
    url = (res.get("video") or {}).get("url") or ((res.get("videos") or [{}])[0]).get("url")
    if not url:
        die("no video url in result:\n" + json.dumps(res)[:1200])
    return http(url, raw=True, timeout=600)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--provider", choices=["gemini", "fal"], required=True)
    p.add_argument("--prompt")
    p.add_argument("--out")
    p.add_argument("--model", default=GEMINI_MODEL)
    p.add_argument("--start", help="first frame image")
    p.add_argument("--end", help="last frame image (same as --start for a seamless loop)")
    p.add_argument("--aspect", default="16:9", help="16:9 or 9:16")
    p.add_argument("--duration", type=int, help="seconds, e.g. 4/6/8 (gemini) or 5/10 (most fal models)")
    p.add_argument("--resolution", help="gemini: 720p / 1080p / 4k (model dependent)")
    p.add_argument("--param", action="append", help="extra model parameter key=value (repeatable)")
    p.add_argument("--fal-model")
    p.add_argument("--start-key", default="image_url")
    p.add_argument("--end-key", default="tail_image_url")
    p.add_argument("--timeout", type=int, default=900)
    p.add_argument("--list-models", action="store_true")
    a = p.parse_args()
    if not a.list_models and (not a.prompt or not a.out):
        die("--prompt and --out are required")
    blob = gemini(a) if a.provider == "gemini" else fal(a)
    if a.list_models:
        return
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    raw = a.out + ".raw.mp4"
    open(raw, "wb").write(blob)
    if shutil.which("ffmpeg"):   # strip audio: every deliverable is silent
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-map", "0:v:0", "-c", "copy", "-an", "-movflags", "+faststart", a.out], check=True)
        os.remove(raw)
    else:
        os.replace(raw, a.out)
        print("! ffmpeg not found: audio track not removed")
    json.dump({"provider": a.provider, "model": a.fal_model or a.model, "prompt": a.prompt, "start": a.start, "end": a.end,
               "aspect": a.aspect, "duration": a.duration, "created": time.strftime("%Y-%m-%d %H:%M")},
              open(a.out + ".json", "w"), indent=2)
    print("saved", a.out, "— next: scripts/media_prep.sh scrub|loop|frames to make it web-ready")


if __name__ == "__main__":
    main()
