import * as Ariakit from "@ariakit/react";
import { useState } from "react";

function ControlledMenu() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [closeCount, setCloseCount] = useState(0);
  return (
    <Ariakit.MenuProvider
      open={open}
      setOpen={(nextOpen) => {
        if (!nextOpen) {
          setCloseCount((count) => count + 1);
          if (search) {
            setSearch("");
            return;
          }
        }
        setOpen(nextOpen);
      }}
    >
      <Ariakit.MenuButton>Fruits</Ariakit.MenuButton>
      <Ariakit.Menu>
        <input
          aria-label="Search fruits"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <Ariakit.MenuItem>Apple</Ariakit.MenuItem>
      </Ariakit.Menu>
      <div>Menu closes: {closeCount}</div>
    </Ariakit.MenuProvider>
  );
}

function ControlledHovercard() {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [closeCount, setCloseCount] = useState(0);
  return (
    <Ariakit.HovercardProvider
      open={open}
      setOpen={(nextOpen) => {
        if (!nextOpen) {
          setCloseCount((count) => count + 1);
          if (search) {
            setSearch("");
            return;
          }
        }
        setOpen(nextOpen);
      }}
    >
      <Ariakit.HovercardAnchor
        render={<button />}
        showOnHover={false}
        onClick={() => setOpen(true)}
      >
        Details
      </Ariakit.HovercardAnchor>
      <Ariakit.Hovercard aria-label="Details card" hideOnHoverOutside={false}>
        <input
          aria-label="Search details"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </Ariakit.Hovercard>
      <div>Hovercard closes: {closeCount}</div>
    </Ariakit.HovercardProvider>
  );
}

function ReopenMenu() {
  const store = Ariakit.useMenuStore();
  const [reopen, setReopen] = useState(true);
  return (
    <Ariakit.MenuProvider store={store}>
      <Ariakit.MenuButton>Reopen</Ariakit.MenuButton>
      <Ariakit.Menu
        onClose={() => {
          if (!reopen) return;
          setReopen(false);
          requestAnimationFrame(() => store.show());
        }}
      >
        <Ariakit.MenuItem>Reopen item</Ariakit.MenuItem>
      </Ariakit.Menu>
    </Ariakit.MenuProvider>
  );
}

function FocusMenu() {
  const store = Ariakit.useMenuStore();
  const [focusCount, setFocusCount] = useState(0);
  return (
    <Ariakit.MenuProvider store={store}>
      <Ariakit.MenuButton
        onFocusVisible={() => {
          setFocusCount((count) => count + 1);
          store.show();
        }}
      >
        Focus menu
      </Ariakit.MenuButton>
      <Ariakit.Menu>
        <Ariakit.MenuItem>Focus item</Ariakit.MenuItem>
      </Ariakit.Menu>
      <div>Focus callbacks: {focusCount}</div>
    </Ariakit.MenuProvider>
  );
}

function FocusHovercard() {
  const store = Ariakit.useHovercardStore();
  const [focusCount, setFocusCount] = useState(0);
  return (
    <Ariakit.HovercardProvider store={store}>
      <Ariakit.HovercardAnchor
        render={<button />}
        showOnHover={false}
        onFocus={() => {
          setFocusCount((count) => count + 1);
          store.show();
        }}
        onClick={() => store.show()}
      >
        Focus card
      </Ariakit.HovercardAnchor>
      <Ariakit.Hovercard
        aria-label="Focus card details"
        hideOnHoverOutside={false}
      >
        <button>Card item</button>
      </Ariakit.Hovercard>
      <div>Card focus callbacks: {focusCount}</div>
    </Ariakit.HovercardProvider>
  );
}

export default function Example() {
  return (
    <div className="flex flex-col items-start gap-8">
      <ControlledMenu />
      <ControlledHovercard />
      <ReopenMenu />
      <FocusMenu />
      <FocusHovercard />
    </div>
  );
}
