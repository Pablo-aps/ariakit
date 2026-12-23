import * as ak from "@ariakit/react";
import { useState } from "react";

function ExampleComposite({ virtualFocus = false }) {
  const name = virtualFocus ? "Virtual focus" : "Roving focus";
  const store = ak.useCompositeStore({ orientation: "vertical", virtualFocus });
  const [renamed, setRenamed] = useState(false);
  const [renamedInactive, setRenamedInactive] = useState(false);
  const activeId = ak.useStoreState(store, "activeId");
  const prefix = virtualFocus ? "virtual" : "roving";
  return (
    <section aria-label={name}>
      <ak.Composite store={store} role="toolbar" aria-label={name}>
        <ak.CompositeItem id={`${prefix}-one`}>One</ak.CompositeItem>
        <ak.CompositeItem
          id={renamed ? `${prefix}-two` : undefined}
          onClick={() => setRenamed(!renamed)}
        >
          Two
        </ak.CompositeItem>
        <ak.CompositeItem
          id={`${prefix}-${renamedInactive ? "last" : "three"}`}
        >
          Three
        </ak.CompositeItem>
      </ak.Composite>
      <button
        type="button"
        onClick={() => setRenamedInactive(!renamedInactive)}
      >
        Rename inactive item
      </button>
      <output aria-label={`${name} active ID`}>{activeId}</output>
    </section>
  );
}

export default function Example() {
  return (
    <>
      <ExampleComposite />
      <ExampleComposite virtualFocus />
    </>
  );
}
