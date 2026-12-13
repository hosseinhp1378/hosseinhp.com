import type { ExplodedView } from "@/content/types";

// How an app is built, drawn without the world: its layers as plates on one
// axis, top (what the user touches) to bottom (where the data ends up). The
// marked layer is inverted, a gap stands for the network hop, and a "board"
// numbers its steps instead. The words are the layers themselves, so the
// drawing needs no other text alternative.
export function ExplodedList({ view }: { view: ExplodedView }) {
  return (
    <>
      <ol className={view.kind === "board" ? "plates steps" : "plates"}>
        {view.layers.map((l) => (
          <li
            key={l.id}
            className="plate"
            data-focus={l.id === view.focus ? "" : undefined}
            data-hop={l.id === view.hop ? "" : undefined}
          >
            <b>{l.name}</b>
            <span>{l.detail}</span>
          </li>
        ))}
      </ol>
      <p className="callout">{view.callout}</p>
    </>
  );
}
