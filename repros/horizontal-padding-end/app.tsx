import { CollectionRenderer } from "@ariakit/react-components/collection/collection-renderer";
import { createRoot } from "react-dom/client";

const mode = new URLSearchParams(location.search).get("mode") || "pad16";
const paddingEnd = mode === "pad0" ? 0 : 16;
const items = [
  { id: "one", label: "One" },
  { id: "two", label: "Another item" },
  {
    id: "three",
    label:
      "This last item contains a long sentence that intentionally wraps in the allotted space to check whether the end padding grows the available size again each time the renderer measures it. A second sentence makes the content longer.",
  },
];

function App() {
  return (
    <div id="viewport" style={{ width: 240, height: 130, overflow: "auto" }}>
      <CollectionRenderer
        id="list"
        items={items}
        orientation="horizontal"
        initialItems={items.length}
        overscan={10}
        estimatedItemSize={80}
        paddingEnd={paddingEnd}
        role="list"
        style={{ height: 110 }}
      >
        {({ label, index, ...item }) => (
          <div
            {...item}
            key={item.id}
            role="listitem"
            style={{
              ...item.style,
              padding: "0 8px",
              border: "1px solid #aaa",
              boxSizing: "border-box",
              background: "#eee",
              font: "16px/20px Arial",
              ...(mode === "last-margin" && index === items.length - 1
                ? { marginRight: paddingEnd }
                : {}),
            }}
          >
            {label}
          </div>
        )}
      </CollectionRenderer>
    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
