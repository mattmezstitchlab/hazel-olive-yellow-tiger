import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Reveal-on-scroll: adds the `is-visible` class when the element scrolls into
 * view. Subtle, precise, and a strict no-op under `prefers-reduced-motion`
 * (the CSS in styles.css makes `.reveal` visible by default there).
 */
export function Reveal({
  children,
  className = "",
  stagger = false,
  as: Tag = "div",
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  stagger?: boolean;
  as?: "div" | "section" | "li" | "article";
  delay?: number;
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const base = stagger ? "reveal-stagger" : "reveal";
  const style = delay ? { transitionDelay: `${delay}ms` } : undefined;
  return (
    <Tag
      // @ts-expect-error — dynamic tag with a ref is fine at runtime
      ref={ref}
      className={`${base} ${visible ? "is-visible" : ""} ${className}`}
      style={style}
    >
      {children}
    </Tag>
  );
}
