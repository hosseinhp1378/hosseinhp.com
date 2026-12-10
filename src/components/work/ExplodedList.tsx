import type { ExplodedView } from "@/content/types";

// The exploded view as text: the layers top to bottom, then the point the
// drawing makes. It's what the drawing says, for readers without the world.
export function ExplodedList({ view }: { view: ExplodedView }) {
  return (
    <>
      <ol>
        {view.layers.map((l) => (
          <li key={l.id}>
            {l.name}: {l.detail}
          </li>
        ))}
      </ol>
      <p>{view.callout}</p>
    </>
  );
}
