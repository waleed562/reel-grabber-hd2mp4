import React from "react";

const GradientSpotlight: React.FC<{ className?: string }> = ({ className }) => {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      el.style.setProperty(
        "--spotlight",
        `radial-gradient(600px 600px at ${x}px ${y}px, hsl(var(--primary) / 0.15), transparent 60%)`
      );
    };

    el.addEventListener("mousemove", onMove);
    return () => el.removeEventListener("mousemove", onMove);
  }, []);

  return (
    <div
      ref={ref}
      className={[
        "relative overflow-hidden rounded-xl",
        "before:pointer-events-none before:absolute before:inset-0 before:bg-[image:var(--spotlight)]",
        className || "",
      ].join(" ")}
    />
  );
};

export default GradientSpotlight;
