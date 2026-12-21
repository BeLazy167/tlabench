import { createParts } from "@ui-sdk/react/primitive";
import { priority } from "../lib/priority";

const { Root, Item, Help } = createParts(priority, { root: "div", item: "div", help: "div" });

/** The picked metrics as chips, most important first. Drag a chip, or pick it up with Space and move it with the arrows. */
export function PriorityList({
  items,
  onChange,
}: {
  items: { id: string; label: string; weight: number }[];
  onChange: (ids: string[]) => void;
}) {
  const byId = new Map(items.map((x) => [x.id, x]));
  return (
    <Root className="priority" aria-label="Metrics, most important first" value={items.map((x) => x.id)} onValueChange={onChange}>
      {({ order }) => (
        <>
          {order.map((id, i) => {
            // The weight belongs to the place, so it follows the order shown while a chip moves.
            const place = items[i];
            return (
              <Item className="priority-item" key={id} value={id}>
                <svg className="priority-grip" viewBox="0 0 10 16" aria-hidden="true">
                  {[3, 8, 13].flatMap((y) => [2.5, 7.5].map((x) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.3" />))}
                </svg>
                {byId.get(id)?.label}
                <span className="priority-weight">{Math.round((place?.weight ?? 0) * 100)}%</span>
              </Item>
            );
          })}
          <Help>Press Space to pick up a metric, use the arrow keys to move it, and press Space to drop it. Escape puts it back.</Help>
        </>
      )}
    </Root>
  );
}
