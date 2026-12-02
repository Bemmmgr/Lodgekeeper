import { useEffect, useRef } from "react";

/** Calls `handler` on clicks outside the element the returned ref is attached to. */
export function useOutsideClick<T extends HTMLElement = HTMLDivElement>(handler: () => void, listenCapturing = true) {
  const ref = useRef<T>(null);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      if (ref.current && event.target instanceof Node && !ref.current.contains(event.target)) handler();
    }

    document.addEventListener("click", handleClick, listenCapturing);
    return () => document.removeEventListener("click", handleClick, listenCapturing);
  }, [handler, listenCapturing]);

  return ref;
}
