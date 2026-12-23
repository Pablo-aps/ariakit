import { CollectionRenderer } from "@ariakit/react-components/collection/collection-renderer";
import { useRef, useState } from "react";

const padding = 16;
const description =
  "This last item contains a long sentence that intentionally wraps in the allotted space to check whether the end padding grows the available size again each time the renderer measures it. A second sentence makes the content longer.";

function makeItems(count: number, prefix: string) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${prefix}-${index + 1}`,
    title:
      index === count - 1
        ? `Version ${index + 1}: ${description}`
        : `Version ${String(index + 1).padStart(String(count).length, "0")}`,
  }));
}

const controlItems = makeItems(3, "control");
const shortItems = makeItems(3, "padded");
const longItems = makeItems(301, "long");

function Episodes({
  title,
  endPadding = 0,
  both = false,
  long = false,
}: {
  title: string;
  endPadding?: number;
  both?: boolean;
  long?: boolean;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const items = long
    ? longItems
    : title === "Control"
      ? controlItems
      : shortItems;
  return (
    <section aria-label={title} className="grid gap-2">
      <h2>{title}</h2>
      {long && (
        <button
          type="button"
          onClick={() => {
            const element = scroller.current;
            if (element) {
              element.scrollTo({
                left: element.scrollWidth,
                behavior: "instant",
              });
            }
          }}
        >
          Latest
        </button>
      )}
      <div
        ref={scroller}
        style={{ width: long ? 800 : 240, height: 130, overflow: "auto" }}
      >
        <CollectionRenderer
          items={items}
          orientation="horizontal"
          initialItems={long ? 0 : items.length}
          estimatedItemSize={long ? 120 : 80}
          gap={3}
          overscan={long ? 2 : 10}
          {...(both ? { padding: endPadding } : { paddingEnd: endPadding })}
          role="list"
          style={{ height: 110 }}
        >
          {(item) => (
            <div
              key={item.id}
              id={item.id}
              ref={item.ref}
              role="listitem"
              style={{
                ...item.style,
                ...(long && item.index !== items.length - 1
                  ? { width: 120 }
                  : {}),
                padding: "0 8px",
                border: "1px solid #aaa",
                boxSizing: "border-box",
                font: "16px/20px Arial",
              }}
            >
              {item.title}
            </div>
          )}
        </CollectionRenderer>
      </div>
    </section>
  );
}

export default function Example() {
  const [mode, setMode] = useState<"end" | "both" | "long" | null>(null);
  return (
    <main className="grid gap-4">
      <button type="button" onClick={() => setMode("end")}>
        Show end padding
      </button>
      <button type="button" onClick={() => setMode("both")}>
        Show both padding
      </button>
      <button type="button" onClick={() => setMode("long")}>
        Show long list
      </button>
      {mode && mode !== "long" && <Episodes title="Control" />}
      {mode === "end" && <Episodes title="Padded" endPadding={padding} />}
      {mode === "both" && <Episodes title="Padded" endPadding={padding} both />}
      {mode === "long" && (
        <Episodes title="Long list" endPadding={padding} long />
      )}
    </main>
  );
}
