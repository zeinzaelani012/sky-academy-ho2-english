import shield from "@/assets/power-ups/star-shield-collectible.webp.asset.json";
import lantern from "@/assets/power-ups/hint-lantern-collectible.webp.asset.json";
import feather from "@/assets/power-ups/second-chance-feather-collectible.webp.asset.json";
import bell from "@/assets/power-ups/time-bell-collectible.webp.asset.json";
import compass from "@/assets/power-ups/word-compass-collectible.webp.asset.json";
import quill from "@/assets/power-ups/golden-quill-collectible.webp.asset.json";
import type { Illustration } from "./illustrations";
import type { PowerUpId } from "./rewards";

export const powerUpArt = {
  "star-shield": { src: shield.url, alt: "Star Shield: a turquoise shield with a raised gold star and brass rim." },
  "hint-lantern": { src: lantern.url, alt: "Hint Lantern: a warm glowing brass lantern with a turquoise cap and handle." },
  "second-chance-feather": { src: feather.url, alt: "Second Chance Feather: a turquoise feather with a golden return arrow." },
  "time-bell": { src: bell.url, alt: "Time Bell: a gold bell with a turquoise bow and a small clock medallion." },
  "word-compass": { src: compass.url, alt: "Word Compass: an open brass compass with a turquoise face and blank paper tabs." },
  "golden-quill": { src: quill.url, alt: "Golden Quill: a golden feather pen resting in a turquoise ink pot." },
} satisfies Record<PowerUpId, Illustration>;