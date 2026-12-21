import { useState, type ReactNode } from "react";
import type { StageTask, TaskScene } from "./stages";
import { chapterTwoVocabularyImages } from "./chapter-content/chapter-two-art";

function imageFor(phrase: string): string | null {
  const words = phrase.toLowerCase().split(" ");
  const last = words[words.length - 1] ?? "";
  const candidates = [
    words.slice(-2).join("-"),
    last,
    last.replace(/es$/, ""),
    last.replace(/s$/, ""),
  ];
  for (const id of candidates) {
    const src = chapterTwoVocabularyImages[id];
    if (src) return src;
  }
  return null;
}

function Thing({ name, className }: { name: string; className: string }) {
  const src = imageFor(name);
  return (
    <span className={`c2-thing ${className}`}>
      {src ? <img src={src} alt="" draggable={false} /> : <span className="c2-thing-box" />}
      <small>{name}</small>
    </span>
  );
}

export function SceneDiagram({ scene }: { scene: TaskScene }) {
  const relation = scene.relation.replace(" ", "-");
  const place = scene.place.replace(/^two /, "");
  const verb = scene.plural ? "are" : "is";
  return (
    <figure
      className={`c2-scene c2-scene-${relation}`}
      role="img"
      aria-label={`Picture: the ${scene.item} ${verb} ${scene.relation} the ${scene.place}.`}
    >
      <Thing name={place} className="c2-place" />
      {scene.relation === "between" && <Thing name={place} className="c2-place second" />}
      <Thing name={scene.item} className="c2-item" />
      <figcaption>Look at the picture</figcaption>
    </figure>
  );
}

const antParts = [
  { id: "tree", label: "Tree colony", fact: "Some ant colonies are up in trees." },
  {
    id: "hill",
    label: "Ant hill",
    fact: "Ants dig and bring dirt up into a pile called an ant hill.",
  },
  { id: "food", label: "Food room", fact: "The food room is just under the ant hill." },
  { id: "nursery", label: "Nursery", fact: "Young ants grow in the nursery, under the food room." },
  {
    id: "queen",
    label: "Queen’s room",
    fact: "The queen’s room is the deepest room, under the nursery.",
  },
  {
    id: "tunnels",
    label: "Tunnels",
    fact: "Tunnels join the rooms. Most colonies are under the ground.",
  },
  {
    id: "farm",
    label: "Glass ant farm",
    fact: "An ant farm is a glass case with sand. It is on the counter next to the sink.",
  },
  {
    id: "tools",
    label: "Shovel & bucket",
    fact: "The shovel is next to the ant hill. The bucket is next to the tree.",
  },
] as const;
type AntPart = (typeof antParts)[number]["id"];

export function AntColonyDiagram() {
  const [active, setActive] = useState<AntPart | null>(null);
  const on = (id: AntPart) => (active === id ? "active" : "");
  const info = antParts.find((part) => part.id === active);
  return (
    <figure className="c2-ants" aria-label="Ant Observatory reference diagram">
      <svg
        viewBox="0 0 400 300"
        role="img"
        aria-label="Cross-section of a courtyard ant colony beside a glass ant farm on a counter"
      >
        <rect x="0" y="0" width="400" height="118" className="c2-sky" />
        <rect x="0" y="118" width="280" height="182" className="c2-soil" />
        <g className={`c2-part ${on("tree")}`}>
          <rect x="40" y="46" width="12" height="72" className="c2-trunk" />
          <circle cx="46" cy="42" r="34" className="c2-leaves" />
          <ellipse cx="58" cy="40" rx="11" ry="8" className="c2-nest" />
        </g>
        <g className={`c2-part ${on("tools")}`}>
          <rect x="72" y="96" width="20" height="22" rx="3" className="c2-bucket" />
          <line x1="186" y1="116" x2="212" y2="84" className="c2-shovel" />
          <rect x="208" y="76" width="12" height="12" rx="2" className="c2-shovel-head" />
        </g>
        <g className={`c2-part ${on("hill")}`}>
          <path d="M120 118 Q150 78 180 118 Z" className="c2-hill" />
        </g>
        <g className={`c2-part ${on("tunnels")}`}>
          <path d="M150 112 L150 150 M150 168 L136 198 M136 216 L156 246" className="c2-tunnel" />
        </g>
        <g className={`c2-part ${on("food")}`}>
          <ellipse cx="150" cy="158" rx="34" ry="12" className="c2-room" />
        </g>
        <g className={`c2-part ${on("nursery")}`}>
          <ellipse cx="136" cy="206" rx="30" ry="11" className="c2-room" />
        </g>
        <g className={`c2-part ${on("queen")}`}>
          <ellipse cx="158" cy="256" rx="32" ry="12" className="c2-room queen" />
        </g>
        <rect x="282" y="186" width="118" height="114" className="c2-counter" />
        <g className={`c2-part ${on("farm")}`}>
          <rect x="292" y="128" width="58" height="58" rx="3" className="c2-glass" />
          <rect x="294" y="152" width="54" height="32" className="c2-sand" />
        </g>
        <path d="M358 170 h34 v16 h-34 Z" className="c2-sink" />
        <text x="46" y="14">
          tree
        </text>
        <text x="150" y="74">
          ant hill
        </text>
        <text x="82" y="92">
          bucket
        </text>
        <text x="226" y="80">
          shovel
        </text>
        <text x="196" y="162">
          food room
        </text>
        <text x="182" y="210">
          nursery
        </text>
        <text x="202" y="260">
          queen’s room
        </text>
        <text x="321" y="122">
          ant farm
        </text>
        <text x="375" y="164">
          sink
        </text>
        <text x="341" y="206">
          counter
        </text>
      </svg>
      <div className="c2-ant-keys" role="group" aria-label="Explore the diagram">
        {antParts.map((part) => (
          <button
            key={part.id}
            type="button"
            aria-pressed={active === part.id}
            onClick={() => setActive((value) => (value === part.id ? null : part.id))}
          >
            {part.label}
          </button>
        ))}
      </div>
      <figcaption aria-live="polite">
        {info ? info.fact : "Tap a label to explore the diagram."}
      </figcaption>
    </figure>
  );
}

export function chapterTwoAside(order: number): ((task: StageTask) => ReactNode) | undefined {
  if (order === 4) return () => <AntColonyDiagram />;
  if (order === 2 || order === 6) {
    const Aside = (task: StageTask) => (task.scene ? <SceneDiagram scene={task.scene} /> : null);
    return Aside;
  }
  return undefined;
}
