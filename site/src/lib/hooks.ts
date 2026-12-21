import { useEffect, useRef, useState, type RefObject } from "react";
import type { Filter, Workers } from "../types";

export type Theme = "auto" | "light" | "dark";
const THEME_KEY = "tlabench-theme";

/**
 * Reads and writes the saved theme. A browser can refuse storage (a privacy setting, a disabled
 * store), and then `localStorage` is null or throws. The theme still works for the visit.
 */
function storedTheme(): string | null {
  try {
    return localStorage.getItem(THEME_KEY);
  } catch {
    return null;
  }
}

function storeTheme(theme: Theme): void {
  try {
    if (theme === "auto") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Nothing to do: the choice lasts until the page closes.
  }
}

function readTheme(): Theme {
  const t = storedTheme();
  return t === "light" || t === "dark" ? t : "auto";
}

export function useTheme(): [Theme, () => void] {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", theme);
    storeTheme(theme);
  }, [theme]);
  const next = () => setTheme((t) => (t === "auto" ? "light" : t === "light" ? "dark" : "auto"));
  return [theme, next];
}

export interface UrlState {
  w: Workers;
  filter: Filter;
  compare: string[];
}

function parseUrl(defaultCompare: string[], checkerIds: string[]): UrlState {
  const q = new URLSearchParams(window.location.search);
  const wRaw = q.get("w");
  const w: Workers = wRaw === "4" ? 4 : wRaw === "8" ? 8 : 1;
  const fRaw = q.get("filter");
  const filter: Filter = fRaw === "clean" || fRaw === "full" ? fRaw : "all";
  const cRaw = q.get("compare");
  // An old link can name a checker that no longer exists. Unknown ids are dropped here, so the
  // address bar and the pickers always show the same checkers.
  const compare = cRaw ? cRaw.split(",").filter((id) => checkerIds.includes(id)).slice(0, 3) : defaultCompare;
  return { w, filter, compare: compare.length >= 2 ? compare : defaultCompare };
}

/** Global controls kept in the query string, such as `?w=1&filter=all&compare=tlc,ttla`. */
export function useUrlState(defaultCompare: string[], checkerIds: string[]): [UrlState, (patch: Partial<UrlState>) => void] {
  const [state, setState] = useState<UrlState>(() => parseUrl(defaultCompare, checkerIds));
  // Back and Forward change the address without a reload, so the controls follow the address.
  useEffect(() => {
    const onPop = () => setState(parseUrl(defaultCompare, checkerIds));
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [defaultCompare, checkerIds]);
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    q.delete("w");
    q.delete("filter");
    q.delete("compare");
    const rest = q.toString();
    const ours = `w=${state.w}&filter=${state.filter}&compare=${state.compare.map(encodeURIComponent).join(",")}`;
    const url = `${window.location.pathname}?${ours}${rest ? `&${rest}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", url);
  }, [state]);
  const update = (patch: Partial<UrlState>) => setState((s) => ({ ...s, ...patch }));
  return [state, update];
}

/** Returns the id of the section nearest the top of the viewport, below the sticky bar. */
export function useScrollSpy(ids: string[], offset: number): string {
  const [active, setActive] = useState(ids[0] ?? "");
  const key = ids.join(",");
  useEffect(() => {
    const list = key.split(",");
    const onScroll = () => {
      let current = list[0] ?? "";
      for (const id of list) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top - offset <= 1) current = id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [key, offset]);
  return active;
}

export function useElementWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.round(entry.contentRect.width));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

/** Copies text through a hidden textarea, for browsers that refuse the Clipboard API. */
function copyWithTextarea(text: string): boolean {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.setAttribute("aria-hidden", "true");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.left = "-9999px";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  area.remove();
  return ok;
}

/** Copies text and reports `true` for two seconds once the copy succeeds. */
export function useCopy(): [boolean, (text: string) => void] {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number>(0);
  const mounted = useRef(true);
  const copy = (text: string) => {
    // The Clipboard API is missing on an insecure page and in some older browsers.
    const written: Promise<boolean> = navigator.clipboard?.writeText
      ? navigator.clipboard.writeText(text).then(
          () => true,
          () => copyWithTextarea(text),
        )
      : Promise.resolve(copyWithTextarea(text));
    void written.then((ok) => {
      if (!ok || !mounted.current) return;
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    });
  };
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);
  return [copied, copy];
}

/** True when the visitor asked the system for less motion. Animations then show their last frame at once. */
export function useReducedMotion(): boolean {
  const query = "(prefers-reduced-motion: reduce)";
  const [reduced, setReduced] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const onChange = () => setReduced(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

/** Reports whether the element is on screen, so an animation runs only while someone can see it. */
export function useInView<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry) setInView(entry.isIntersecting);
    }, { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}
