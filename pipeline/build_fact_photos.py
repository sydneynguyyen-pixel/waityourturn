"""Color copies of the generation event photos, cropped to the same square as their 56x56 typed-character grids,
so the real photo can show through the characters under the pointer (reveal on the site).
Writes game-assets/facts/<key>.jpg (448px). Run from the project root after build_fact_images.py and add_local_fact_image.py.
Uses macOS sips. game-assets/facts/ must deploy with chamber.html."""
import csv, json, os, re, subprocess
OUT, S = "game-assets/facts", 448
os.makedirs(OUT, exist_ok=True)
fimg = json.load(open("data/fact_img.json"))
crops = {r["key"]: r["crop"] for r in csv.DictReader(open("data/fact_images.csv"))}
LOCAL = {"3-born-1954": "data/raw/facts/GettyImages-brown_v_board.jpg.sq.jpg", "0-born-1998": "data/raw/facts/larry-page-and-sergey-brin.webp.sq.jpg"}
def size(p):
    o = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", p], capture_output=True, text=True).stdout
    return [int(x) for x in re.findall(r"pixel(?:Width|Height): (\d+)", o)]
for key in fimg:
    out = f"{OUT}/{key}.jpg"
    if key in LOCAL:
        src = LOCAL[key]; args = []
    else:
        src = os.path.join("data/raw/facts", re.sub(r"[^A-Za-z0-9._-]", "_", fimg[key]["file"].replace(" ", "_")))
        w, h = size(src); s = min(w, h)
        top = 0 if crops.get(key) == "t" else (h - s) // 2
        args = ["-c", str(s), str(s), "--cropOffset", str(top), str((w - s) // 2)]
    subprocess.run(["sips", *args, src, "--out", out + ".tmp.png", "-s", "format", "png"], capture_output=True, check=True)
    subprocess.run(["sips", "-z", str(S), str(S), "-s", "format", "jpeg", "-s", "formatOptions", "78", out + ".tmp.png", "--out", out], capture_output=True, check=True)
    os.remove(out + ".tmp.png"); print(key, os.path.getsize(out) // 1024, "KB")
