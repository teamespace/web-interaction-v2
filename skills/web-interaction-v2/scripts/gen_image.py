#!/usr/bin/env python3
"""gen_image.py — generate one image with your own API key (route C in references/assets-api.md).

  python3 gen_image.py --provider openai --prompt "..." --out assets/hero.webp --size 1536x864
  python3 gen_image.py --provider openai --prompt "..." --out assets/jar.png --transparent
  python3 gen_image.py --provider openai --prompt "same jar, honey flavour" --ref assets/jar.png --out assets/jar-honey.png
  python3 gen_image.py --provider gemini --prompt "..." --out assets/hero.webp --aspect 16:9
  python3 gen_image.py --provider openai --list-models

Keys come only from the environment: OPENAI_API_KEY, GEMINI_API_KEY. This script never writes a key.
Stdlib only. A sidecar <out>.json keeps provider, model and prompt for the team.
Model ids change often: the defaults below were set 2026-11-27. Override with --model or the env vars
WIV2_OPENAI_IMAGE_MODEL / WIV2_GEMINI_IMAGE_MODEL, and use --list-models to see what your key can use.
"""
import argparse, base64, json, mimetypes, os, shutil, subprocess, sys, time, uuid
import urllib.request, urllib.error

DEFAULTS = {
    "openai": os.environ.get("WIV2_OPENAI_IMAGE_MODEL", "gpt-image-2.5-flare"),   # supports transparent backgrounds
    "gemini": os.environ.get("WIV2_GEMINI_IMAGE_MODEL", "gemini-2.5-flash-image"),
}
NEGATIVE = "No text, no letters, no words, no watermark, no signature."


def die(msg, code=1):
    print(msg, file=sys.stderr)
    sys.exit(code)


def key(name):
    v = os.environ.get(name)
    if not v:
        die(f"{name} is not set. Ask the user to run:  export {name}=...  (never paste keys into files)", 2)
    return v


def http(url, data=None, headers=None, method=None, timeout=300):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.read()
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8", "replace")[:1200]
        hint = {400: "\nhint: run with --list-models to see current model ids",
                404: "\nhint: run with --list-models to see current model ids",
                401: "\nhint: the key was rejected. Ask the user to create a new key and export it again.",
                403: "\nhint: the key has no access to this model (organisation verification or plan)."}.get(e.code, "")
        die(f"HTTP {e.code} from {url}\n{body}{hint}")


def multipart(fields, files):
    b = uuid.uuid4().hex
    out = bytearray()
    for k, v in fields.items():
        out += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
    for k, path in files:
        mime = mimetypes.guess_type(path)[0] or "image/png"
        out += f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{os.path.basename(path)}"\r\nContent-Type: {mime}\r\n\r\n'.encode()
        out += open(path, "rb").read() + b"\r\n"
    out += f"--{b}--\r\n".encode()
    return bytes(out), f"multipart/form-data; boundary={b}"


def openai(a):
    k = key("OPENAI_API_KEY")
    if a.list_models:
        data = json.loads(http("https://api.openai.com/v1/models", headers={"Authorization": f"Bearer {k}"}))
        for m in sorted(x["id"] for x in data["data"] if "image" in x["id"]):
            print(m)
        return []
    fmt = os.path.splitext(a.out)[1].lstrip(".").lower().replace("jpg", "jpeg") or "png"
    if a.transparent and fmt not in ("png", "webp"):
        die("--transparent needs a .png or .webp output")
    fields = {"model": a.model, "prompt": a.prompt, "size": a.size or "auto", "quality": a.quality,
              "n": str(a.n), "output_format": fmt if fmt in ("png", "jpeg", "webp") else "png"}
    if a.transparent:
        fields["background"] = "transparent"
    h = {"Authorization": f"Bearer {k}"}
    if a.ref:
        body, ctype = multipart(fields, [("image[]", p) for p in a.ref])
        raw = http("https://api.openai.com/v1/images/edits", body, {**h, "Content-Type": ctype})
    else:
        js = {**fields, "n": a.n}
        raw = http("https://api.openai.com/v1/images/generations", json.dumps(js).encode(), {**h, "Content-Type": "application/json"})
    data = json.loads(raw)
    return [base64.b64decode(d["b64_json"]) for d in data.get("data", []) if d.get("b64_json")]


def gemini(a):
    k = key("GEMINI_API_KEY")
    base = "https://generativelanguage.googleapis.com/v1beta"
    if a.list_models:
        data = json.loads(http(f"{base}/models?pageSize=1000", headers={"x-goog-api-key": k}))
        for m in data.get("models", []):
            if "image" in m["name"] or "omni" in m["name"] or "veo" in m["name"]:
                print(m["name"].replace("models/", ""), "-", ",".join(m.get("supportedGenerationMethods", [])))
        return []
    parts = [{"text": a.prompt}]
    for p in a.ref or []:
        parts.append({"inline_data": {"mime_type": mimetypes.guess_type(p)[0] or "image/png",
                                      "data": base64.b64encode(open(p, "rb").read()).decode()}})
    cfg = {"responseModalities": ["IMAGE"]}
    if a.aspect:
        cfg["imageConfig"] = {"aspectRatio": a.aspect}
    body = {"contents": [{"parts": parts}], "generationConfig": cfg}
    outs = []
    for _ in range(a.n):
        raw = http(f"{base}/models/{a.model}:generateContent", json.dumps(body).encode(),
                   {"x-goog-api-key": k, "Content-Type": "application/json"})
        data = json.loads(raw)
        for c in data.get("candidates", []):
            for part in c.get("content", {}).get("parts", []):
                inline = part.get("inlineData") or part.get("inline_data")
                if inline and inline.get("data"):
                    outs.append(base64.b64decode(inline["data"]))
    if not outs:
        die("no image in response:\n" + json.dumps(data)[:800])
    return outs


def save(blobs, a):
    paths = []
    stem, ext = os.path.splitext(a.out)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    for i, blob in enumerate(blobs):
        path = a.out if len(blobs) == 1 else f"{stem}-{i + 1}{ext}"
        tmp = path + ".raw"
        open(tmp, "wb").write(blob)
        # Convert to the requested extension when the provider returned another format.
        head = blob[:12]
        is_png, is_jpg, is_webp = head[:4] == b"\x89PNG", head[:3] == b"\xff\xd8\xff", head[8:12] == b"WEBP"
        want = ext.lower()
        same = (want == ".png" and is_png) or (want in (".jpg", ".jpeg") and is_jpg) or (want == ".webp" and is_webp)
        if same or not shutil.which("ffmpeg"):
            os.replace(tmp, path)
        else:
            args = ["ffmpeg", "-v", "error", "-y", "-i", tmp]
            if want == ".webp":
                args += ["-c:v", "libwebp", "-quality", "86", "-pix_fmt", "yuva420p"]
            subprocess.run(args + [path], check=True)
            os.remove(tmp)
        paths.append(path)
        json.dump({"provider": a.provider, "model": a.model, "prompt": a.prompt, "size": a.size, "aspect": a.aspect,
                   "transparent": a.transparent, "refs": a.ref, "created": time.strftime("%Y-%m-%d %H:%M")},
                  open(path + ".json", "w"), indent=2)
    return paths


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--provider", choices=["openai", "gemini"], required=True)
    p.add_argument("--prompt")
    p.add_argument("--out", help="file path; the extension picks the format (.webp/.png/.jpg)")
    p.add_argument("--model")
    p.add_argument("--size", help="openai: WIDTHxHEIGHT, edges multiple of 16, e.g. 1536x864, 1024x1536")
    p.add_argument("--aspect", help="gemini: 1:1, 3:4, 4:3, 9:16, 16:9, 21:9 …")
    p.add_argument("--quality", default="medium", choices=["low", "medium", "high", "auto"])
    p.add_argument("--transparent", action="store_true", help="openai: transparent background (png/webp)")
    p.add_argument("--ref", action="append", help="reference image(s): edit/keep the subject consistent")
    p.add_argument("--n", type=int, default=1)
    p.add_argument("--no-negative", action="store_true", help="do not append the no-text clause")
    p.add_argument("--list-models", action="store_true")
    a = p.parse_args()
    a.model = a.model or DEFAULTS[a.provider]
    if not a.list_models:
        if not a.prompt or not a.out:
            die("--prompt and --out are required")
        if not a.no_negative and NEGATIVE.lower() not in a.prompt.lower():
            a.prompt = a.prompt.rstrip() + " " + NEGATIVE
    blobs = openai(a) if a.provider == "openai" else gemini(a)
    if a.list_models:
        return
    for path in save(blobs, a):
        print("saved", path)


if __name__ == "__main__":
    main()
