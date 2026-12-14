"""Render the Galvaniz work order with still-image motion, original typography and a music bed."""

import argparse
import json
import subprocess
import tempfile
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


HERE = Path(__file__).resolve().parent
REPO = HERE.parents[2]
TOPICS = {"retrofit": "01 / RETROFIT", "energie_mesure": "02 / ENERGY", "iso_1461": "03 / ISO 1461"}
FORMATS = {"vertical": (1080, 1920), "horizontal": (1920, 1080)}
NAVY, BLUE, WHITE = "#0a2540", "#2874b2", "#f3f7fb"


def run(*arguments):
    subprocess.run([str(arg) for arg in arguments], check=True)


def wrap(draw, value, font, width):
    lines, line = [], ""
    for word in value.replace(" :", "\u00a0:").split(" "):
        candidate = (line + " " + word).strip()
        if line and draw.textlength(candidate, font=font) > width:
            lines.append(line)
            line = word
        else:
            line = candidate
    return "\n".join(lines + [line])


def frame(size, topic, language, index, scene, logo, font_path, bold_path):
    w, h = size
    vertical = h > w
    left = 92 if vertical else 126
    top = 155 if vertical else 85
    panel = 1090 if vertical else 460
    canvas = Image.new("RGBA", size)
    draw = ImageDraw.Draw(canvas)
    for y in range(h):
        strength = min(1, max(0, (y - panel + 150) / 300))
        opacity = int(35 + 207 * strength)
        draw.line((0, y, w, y), fill=(10, 37, 64, opacity))
    brand = ImageOps.contain(logo, (275 if vertical else 245, 90))
    canvas.alpha_composite(brand, (left, top))
    draw.line((left, top+110, left+124, top+110), fill=BLUE, width=5)
    label = TOPICS[topic].replace("ENERGY", "ÉNERGIE") if language == "fr" else TOPICS[topic]
    tiny = ImageFont.truetype(font_path, 33 if vertical else 28)
    draw.text((left, panel+72), label, font=tiny, fill="#a0cdeb")
    draw.text((w-left, panel+72), f"{index:02d} / 05", font=tiny, fill="#a0cdeb", anchor="ra")
    draw.line((left, panel+126, w-left, panel+126), fill="#427399", width=2)
    max_width = w - 2 * left if vertical else min(w - 2*left, 1090)
    for font_size in range(83 if vertical else 86, 39, -2):
        headline = ImageFont.truetype(bold_path, font_size)
        lines = wrap(draw, scene["text_" + language], headline, max_width)
        box = draw.multiline_textbbox((0, 0), lines, font=headline, spacing=9)
        if box[2] <= max_width and box[3] - box[1] <= (390 if vertical else 230):
            break
    draw.multiline_text((left, panel+164), lines, font=headline, spacing=9, fill=WHITE)
    if scene["bg"] == "cta":
        draw.text((left, panel+(560 if vertical else 431)), "purchasing@vorqaglobal.com", font=ImageFont.truetype(bold_path, 38), fill="#bde2ff")
    else:
        footer = {"retrofit":"vorqaglobal.com", "energie_mesure":"BAT / EU 2022/2110", "iso_1461":"ISO 1461:2022"}[topic]
        draw.text((left, panel+(560 if vertical else 431)), footer, font=tiny, fill="#bde2ff")
    return canvas


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ffmpeg", required=True)
    parser.add_argument("--music", type=Path, required=True)
    parser.add_argument("--fonts", type=Path, required=True, help="Directory containing arial.ttf and arialbd.ttf")
    parser.add_argument("--out", type=Path, default=HERE / "renders")
    parser.add_argument("--topic", choices=TOPICS, default=None)
    parser.add_argument("--language", choices=("fr", "en"), default=None)
    args = parser.parse_args()
    args.out.mkdir(parents=True, exist_ok=True)
    roles = json.loads((HERE / "visual-sources.json").read_text(encoding="utf-8"))
    logo = Image.open(REPO / roles["logo"]).convert("RGBA")
    for topic in ([args.topic] if args.topic else TOPICS):
        scenes = json.loads((HERE / topic / "scenes.json").read_text(encoding="utf-8"))
        assert len(scenes) == 5 and all(x["sec"] == 6 for x in scenes)
        for language in ([args.language] if args.language else ("fr", "en")):
            for format_name, size in FORMATS.items():
                w, h = size
                name = f"vorqa-{topic}-{language}-{format_name}"
                with tempfile.TemporaryDirectory(prefix="vorqa-render-", dir=args.out.resolve()) as scratch:
                    d = Path(scratch)
                    for i, scene in enumerate(scenes, 1):
                        asset = roles["scenes"][topic][i-1]
                        source = Image.open(REPO / asset["path"]).convert("RGB")
                        bg = ImageOps.fit(source, (w, h), Image.Resampling.LANCZOS, centering=tuple(asset.get(format_name, [0.5, 0.5])))
                        bg.save(d / "bg.jpg", quality=94)
                        frame(size, topic, language, i, scene, logo, args.fonts / "arial.ttf", args.fonts / "arialbd.ttf").save(d / "type.png")
                        zoom = "1.07-on*0.00032" if i % 2 else "1.015+on*0.00032"
                        effects = (f"[0:v]scale=2400:-2,zoompan=z='{zoom}':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=144:s={w}x{h}:fps=24,"
                                   "gblur=sigma=1.15,eq=brightness=-0.08:saturation=0.88[bg];[bg][1:v]overlay,format=yuv420p,setsar=1[v]")
                        run(args.ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-i", d / "bg.jpg", "-i", d / "type.png", "-filter_complex_threads", "2", "-filter_complex", effects, "-map", "[v]", "-frames:v", "144", "-an", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "23", "-maxrate", "2100k", "-bufsize", "4200k", "-threads", "4", d / f"{i}.mp4")
                    (d / "concat.txt").write_text("".join(f"file '{i}.mp4'\n" for i in range(1, 6)), encoding="ascii")
                    run(args.ffmpeg, "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "1", "-i", d / "concat.txt", "-stream_loop", "-1", "-i", args.music, "-map", "0:v:0", "-map", "1:a:0", "-af", "volume=0.72,afade=t=in:d=0.4,afade=t=out:st=28.8:d=1.2", "-t", "30", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", args.out / (name + ".mp4"))
                print(name, flush=True)


if __name__ == "__main__":
    main()
