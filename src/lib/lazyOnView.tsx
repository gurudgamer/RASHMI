import {
  Suspense,
  lazy,
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type ComponentProps,
} from 'react';

interface LazyOnViewOptions {
  /** DOM id of the section the component renders (used for #anchor navigation before it loads). */
  anchorId?: string;
  /** Reserve vertical space so the page doesn't jump when the section mounts (px). */
  minHeight?: number;
  /** How early to start loading before the section scrolls into view. */
  rootMargin?: string;
}

/**
 * Code-splits a component AND defers loading until it is close to the viewport (or its
 * #anchor is navigated to). The chunk — and any heavy libs it pulls in such as d3 or
 * qrcode — is downloaded only when needed.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyOnView<C extends ComponentType<any>>(
  loader: () => Promise<{ default: C }>,
  { anchorId, minHeight = 320, rootMargin = '800px 0px' }: LazyOnViewOptions = {}
) {
  type P = ComponentProps<C>;
  const Loaded = lazy(loader) as unknown as ComponentType<P>;

  return function LazyOnView(props: P) {
    const holderRef = useRef<HTMLDivElement>(null);
    const [shouldLoad, setShouldLoad] = useState(false);

    useEffect(() => {
      if (shouldLoad) return;
      const el = holderRef.current;
      if (!el) return;

      const hashTargetsMe = () =>
        Boolean(anchorId) && window.location.hash === `#${anchorId}`;

      if (hashTargetsMe() || !('IntersectionObserver' in window)) {
        setShouldLoad(true);
        return;
      }

      const onHashChange = () => {
        if (hashTargetsMe()) setShouldLoad(true);
      };
      window.addEventListener('hashchange', onHashChange);

      const observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldLoad(true);
          }
        },
        { rootMargin }
      );
      observer.observe(el);

      return () => {
        window.removeEventListener('hashchange', onHashChange);
        observer.disconnect();
      };
    }, [shouldLoad]);

    // Once the real section has mounted, bring it into view if the URL hash points at it.
    useEffect(() => {
      if (!shouldLoad || !anchorId || window.location.hash !== `#${anchorId}`) return;
      const id = window.setTimeout(() => {
        document.getElementById(anchorId)?.scrollIntoView({ block: 'start' });
      }, 250);
      return () => window.clearTimeout(id);
    }, [shouldLoad]);

    const placeholder = (
      <div
        ref={holderRef}
        id={shouldLoad ? undefined : anchorId}
        style={{ minHeight }}
        aria-hidden="true"
      />
    );

    if (!shouldLoad) return placeholder;
    return (
      <Suspense fallback={<div style={{ minHeight }} aria-hidden="true" />}>
        <Loaded {...props} />
      </Suspense>
    );
  };
}

/** Returns true from the first render in which `flag` was true onwards (mount-on-first-open). */
export function useEverTrue(flag: boolean): boolean {
  const seen = useRef(false);
  if (flag) seen.current = true;
  return seen.current;
}
