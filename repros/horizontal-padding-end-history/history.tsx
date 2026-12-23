import { CollectionRenderer } from "@ariakit/react-components/collection/collection-renderer";
import React, { useState } from "react";
import { createRoot } from "react-dom/client";

const q = new URLSearchParams(location.search);
const mode = q.get("mode") || "today";
const initialEstimate = Number(q.get("estimate") || "80");
const withTail = q.get("path") === "tail";
const pad = 16;
const label =
  "The same release title should have the same width after removing a neighbor";
const initial = [
  { id: "one", label: "First" },
  { id: "two", label: "Second" },
  { id: "target", label },
];
function App() {
  const [tail, setTail] = useState(withTail);
  const items = React.useMemo(
    () => (tail ? [...initial, { id: "tail", label: "Next item" }] : initial),
    [tail],
  );
  return (
    <>
      <button id="remove" onClick={() => setTail(false)}>
        Remove tail
      </button>
      <div id="viewport" style={{ width: 800, height: 150, overflow: "auto" }}>
        <CollectionRenderer
          id="list"
          items={items}
          orientation="horizontal"
          initialItems={items.length}
          overscan={10}
          estimatedItemSize={initialEstimate}
          paddingEnd={pad}
          gap={4}
          style={{ height: 110 }}
        >
          {({ label, index, ...item }) => {
            const last = index === items.length - 1;
            return (
              <div
                key={item.id}
                {...item}
                style={{
                  ...item.style,
                  font: "16px/20px Arial",
                  background: "#eee",
                  border: "1px solid #aaa",
                  padding: "0 6px",
                  boxSizing: "border-box",
                  ...(mode === "A" && last ? { marginRight: pad } : {}),
                  ...(mode === "max-content" && last
                    ? { width: "max-content" }
                    : {}),
                }}
              >
                {label}
              </div>
            );
          }}
        </CollectionRenderer>
      </div>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
