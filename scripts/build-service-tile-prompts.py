"""Build AI prompt catalog for Makhdom maintenance service tiles (Sanam-style UI cards)."""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STORE = ROOT / "src" / "data" / "store-data.ts"
OUT = ROOT / "scripts" / "service-tile-prompts.json"

GLOW = {
    "popular": "soft sky-blue glow",
    "electrical": "soft warm amber glow",
    "plumbing": "soft light blue glow",
    "ac": "soft cyan glow",
    "finishing": "soft violet-pink glow",
    "appliances": "soft cool grey-blue glow",
    "building": "soft stone grey glow",
    "specialty": "soft mint green glow",
}

SUBJECTS: dict[str, str] = {
    "electrical-works": "ONE glossy 3D illustration of electrical tools: wire stripper, voltage tester and cable coil as a single neat hero set",
    "plumbing-piping": "ONE glossy 3D illustration of plumbing tools: adjustable wrench, pipe and faucet as a single neat hero set",
    "ac-install": "ONE glossy 3D split AC indoor unit with small toolkit beside it, filling lower half",
    "painting-decor": "ONE glossy 3D paint roller, paint bucket and color swatches as one neat set",
    "home-appliances": "ONE glossy 3D toolbox with screwdriver and wrench for appliance repair, filling lower half",
    "carpentry-doors": "ONE glossy 3D wooden door panel with hammer and saw as one neat set",
    "roof-insulation": "ONE glossy 3D roof insulation roll and waterproofing bucket as one neat set",
    "lighting": "ONE glossy 3D LED bulb and electrical panel box side by side",
    "wiring": "ONE glossy 3D electrical wires, junction box and plug as one neat set",
    "generators": "ONE glossy 3D portable generator filling lower half",
    "cameras": "ONE glossy 3D security camera and intercom panel side by side",
    "plumbing-general": "ONE glossy 3D pipe wrench and PVC pipes as one neat set",
    "leak-detection": "ONE glossy 3D water leak detector device with droplet icon feel",
    "sewage": "ONE glossy 3D drain snake tool and manhole cover illustration as one set",
    "tank-cleaning": "ONE glossy 3D water tank and cleaning hose as one neat set",
    "ac-split": "ONE glossy 3D wall split AC unit with service gauge, filling frame",
    "ac-central": "ONE glossy 3D central AC outdoor unit filling lower half",
    "ac-install-new": "ONE glossy 3D new AC unit in box with installation bracket as one set",
    "interior-paint": "ONE glossy 3D interior paint roller and wall paint can filling lower half",
    "exterior-paint": "ONE glossy 3D exterior house wall with paint roller and bucket",
    "gypsum": "ONE glossy 3D gypsum board panel and decorative ceiling mold as one set",
    "flooring": "ONE glossy 3D porcelain tile stack and tile cutter as one set",
    "washing-machine": "ONE glossy 3D washing machine front view filling lower half",
    "refrigerator": "ONE glossy 3D refrigerator with wrench tool beside it",
    "oven-stove": "ONE glossy 3D kitchen stove/oven with repair tool as one set",
    "restoration": "ONE glossy 3D building restoration tools: trowel, brick and hard hat as one set",
    "demolition": "ONE glossy 3D demolition hammer and safety helmet as one set",
    "excavation": "ONE glossy 3D mini excavator and foundation blocks as one set",
    "paving": "ONE glossy 3D interlock paving stones stack filling lower half",
    "cleaning": "ONE glossy 3D cleaning spray bottle, mop and bucket as one neat set",
    "pest-control": "ONE glossy 3D pest control sprayer and shield icon as one set",
    "moving": "ONE glossy 3D moving boxes stack and furniture dolly as one set",
    "landscaping": "ONE glossy 3D garden shears, potted plant and grass patch as one set",
    "pool": "ONE glossy 3D swimming pool skimmer net and pool filter as one set",
    "elevator": "ONE glossy 3D elevator cabin door with maintenance wrench as one set",
}


def parse_categories() -> list[dict]:
    text = STORE.read_text(encoding="utf-8")
    rows = []
    for m in re.finditer(
        r'\{ id: "(?P<id>[^"]+)", name: "(?P<name>[^"]+)", nameEn: "(?P<en>[^"]+)", icon: "[^"]+", image: [^,]+, color: "[^"]+", section: "(?P<section>[^"]+)" \}',
        text,
    ):
        rows.append(
            {
                "id": m.group("id"),
                "name": m.group("name"),
                "nameEn": m.group("en"),
                "section": m.group("section"),
            }
        )
    return rows


def main() -> None:
    cats = parse_categories()
    rows = []
    for cat in cats:
        slug = cat["id"]
        name = cat["name"]
        section = cat["section"]
        glow = GLOW.get(section, "soft sky-blue glow")
        subject = SUBJECTS.get(
            slug,
            f"ONE glossy 3D maintenance service illustration for '{name}', filling lower half generously",
        )
        prompt = (
            f"Square maintenance service category card UI, 1:1, clean modern Saudi home-services app "
            f"like premium Sanam/Ninja grocery category tiles but for maintenance. "
            f"Soft off-white background (#f6f7f9). Top center ONLY Arabic title \"{name}\" in bold black modern sans-serif — "
            f"absolutely NO orange line, NO underline, NO colored bar under the text. "
            f"Bottom ~15-20%: professional soft feathered {glow} semi-circular wash blending upward. "
            f"Hero: {subject}. "
            f"Stylized glossy 3D icon illustration, NOT a real photograph, NOT photorealistic people. "
            f"Soft realistic contact shadows only. Subject fills lower area generously like a hero shot. "
            f"NO decorative shapes besides the soft bottom glow, NO frames, NO strong shadows, "
            f"NO random collage clutter, NO busy background. High resolution app UI tile."
        )
        rows.append(
            {
                "id": slug,
                "name": name,
                "nameEn": cat["nameEn"],
                "section": section,
                "glow": glow,
                "subject": subject,
                "prompt": prompt,
            }
        )
    OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"wrote {OUT} count={len(rows)}")


if __name__ == "__main__":
    main()
