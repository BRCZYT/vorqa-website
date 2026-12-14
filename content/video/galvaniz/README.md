# Galvanizing video drafts

The three topics are line modernization, energy measurement and ISO 1461. Each topic has a French and an English edit in both portrait (1080 × 1920) and landscape (1920 × 1080). All edits follow the exact five six-second scenes in the work order. The proposed videos are for review.

The renders use real equipment photography, the existing VORQA logo and a locally composed instrumental track. Camera movement is applied to still photographs. The ISO scenes use examples of coated parts as background imagery. The photographs show equipment and process context without claiming VORQA performed the installation, testing or certification.

Technical references: [ISO 1461:2022](https://www.iso.org/standard/81435.html) and [Commission Implementing Decision (EU) 2022/2110](https://eur-lex.europa.eu/eli/dec_impl/2022/2110/oj/eng). The published ISO scope has product exclusions. The EU decision is referenced for the topic of energy measurement, without an assertion about a specific facility's legal obligations.

## Rebuild

Use Python with Pillow, FFmpeg with libx264 and AAC support, and a directory containing `arial.ttf` and `arialbd.ttf`. From this directory:

```sh
python video_builder.py --ffmpeg ffmpeg --music instrumental.m4a --fonts /path/to/fonts --out renders
python check_video.py --ffmpeg ffmpeg --renders renders --preview review
```

`visual-sources.json` maps each scene to its image. The scene JSON files retain the original texts and background categories. The checked review MP4s under `mp4/` were compressed to an approximately 2.1 Mb/s video target with the AAC track copied. `review/verification.json` records their SHA-256 hashes. The French and English scene sheets show frames from every scene in both formats. Confirm final media and channel copy with the user before scheduling or release.
