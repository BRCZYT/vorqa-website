"""Decode the exports and make a visual review sheet from all French scenes."""

import argparse
import hashlib
import io
import json
import re
import subprocess
from pathlib import Path

from PIL import Image, ImageDraw

from video_builder import FORMATS, TOPICS


def ffmpeg(executable, *args):
    return subprocess.run([str(executable), "-hide_banner", *map(str,args)], capture_output=True, check=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ffmpeg", required=True)
    parser.add_argument("--renders", type=Path, required=True)
    parser.add_argument("--preview", type=Path, required=True)
    args = parser.parse_args()
    args.preview.mkdir(exist_ok=True, parents=True)
    boards = {lang: Image.new("RGB", (1100, 1430), "#102638") for lang in ("fr", "en")}
    rows = []
    for group, topic in enumerate(TOPICS):
        for lang in ("fr", "en"):
            for fmt, (w,h) in FORMATS.items():
                name = f"vorqa-{topic}-{lang}-{fmt}.mp4"
                path = args.renders / name
                output = ffmpeg(args.ffmpeg, "-v", "info", "-xerror", "-i", path, "-vf", "scale=160:-2", "-af", "volumedetect", "-f", "null", "-").stderr.decode(errors="replace")
                duration = re.search(r"Duration: 00:00:([\d.]+)", output)
                video = re.search(r"Stream #0:\d[^\n]*: Video:[^\n]*", output)
                audio = re.search(r"Stream #0:\d[^\n]*: Audio:[^\n]*", output)
                peak = re.search(r"max_volume: ([\d.-]+) dB", output)
                assert duration and abs(float(duration[1])-30)<0.06, name
                assert video and f"{w}x{h}" in video[0] and "h264" in video[0], name
                assert audio and "aac" in audio[0] and peak and float(peak[1]) < 0, name
                assert re.search(r"frame=\s*720\b",output), name
                rows.append(dict(file=name,width=w,height=h,seconds=float(duration[1]),frames=720,audio_peak_db=float(peak[1]),sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
                board = boards[lang]
                labels = ImageDraw.Draw(board)
                y = group * 475 + (31 if fmt == "vertical" else 334)
                labels.text((20,y-20), f"{topic.upper()}  /  {lang.upper()}  /  {fmt}", fill="white")
                for i in range(5):
                    data = ffmpeg(args.ffmpeg, "-v", "error", "-ss", 2+i*6, "-i", path, "-frames:v", 1, "-vf", "scale=200:-2", "-c:v", "mjpeg", "-f", "image2pipe", "-").stdout
                    still = Image.open(io.BytesIO(data))
                    still.thumbnail((195,284) if fmt=="vertical" else (195,110))
                    board.paste(still,(20+217*i,y))
    for lang, board in boards.items():
        board.save(args.preview / f"galvaniz-{lang}-scenes.jpg", quality=91)
    (args.preview / "verification.json").write_text(json.dumps(rows, indent=2)+"\n",encoding="utf-8")
    print(f"Verified {len(rows)} full decodes and exported both language review sheets.")


if __name__ == "__main__":
    main()
