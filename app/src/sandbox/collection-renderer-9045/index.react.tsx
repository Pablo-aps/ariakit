import { CollectionRenderer } from "@ariakit/react-components/collection/collection-renderer";
import { useState } from "react";

const wrappingItems = [
  { id: "first", label: "One" },
  { id: "second", label: "Another item" },
  {
    id: "last",
    label:
      "This last item has a fairly long description that should wrap inside the allocated space instead of slowly expanding to fit the full contents",
  },
];

const resizableItems = Array.from({ length: 20 }, (_, index) => ({
  id: `resizable-item-${index}`,
  label: String(index),
}));

export default function Example() {
  const [mode, setMode] = useState<"wrapping" | "resizable">();
  return (
    <>
      <button type="button" onClick={() => setMode("wrapping")}>
        Show wrapping list
      </button>
      <button type="button" onClick={() => setMode("resizable")}>
        Show resizable list
      </button>
      {mode === "wrapping" && (
        <div style={{ width: 240, height: 130, overflow: "auto" }}>
          <CollectionRenderer
            id="wrapping-renderer"
            items={wrappingItems}
            orientation="horizontal"
            initialItems={wrappingItems.length}
            overscan={10}
            estimatedItemSize={80}
            role="list"
            style={{ height: 110 }}
          >
            {({ label, index, ...item }) => (
              <div
                key={item.id}
                {...item}
                role="listitem"
                style={{
                  ...item.style,
                  boxSizing: "content-box",
                  padding: "0 0.9rem",
                  font: "16px/20px Arial",
                }}
              >
                {label}
              </div>
            )}
          </CollectionRenderer>
        </div>
      )}
      {mode === "resizable" && (
        <div style={{ width: 900, height: 80, overflow: "auto" }}>
          <CollectionRenderer
            id="resizable-renderer"
            items={resizableItems}
            orientation="horizontal"
            initialItems={resizableItems.length}
            overscan={20}
            estimatedItemSize={40}
            role="list"
            style={{ height: 44 }}
          >
            {({ label, index, ...item }) => (
              <div
                key={item.id}
                {...item}
                role="listitem"
                style={{
                  ...item.style,
                  width: "var(--item-width, 40px)",
                  height: 32,
                  boxSizing: "border-box",
                  writingMode: "var(--item-writing-mode, horizontal-tb)",
                }}
              >
                {label}
              </div>
            )}
          </CollectionRenderer>
        </div>
      )}
    </>
  );
}
