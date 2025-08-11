import React from "react";

interface AdContainerProps {
  className?: string;
}

const AdContainer: React.FC<AdContainerProps> = ({ className }) => {
  return (
    <aside
      aria-label="Advertisement"
      className={[
        "rounded-lg border border-border bg-card text-card-foreground",
        "p-4 md:p-5",
        "flex flex-col items-center justify-center",
        "min-h-[250px] w-full",
        className || "",
      ].join(" ")}
    >
      <div className="w-full">
        <span className="text-xs uppercase tracking-wide text-muted-foreground">Advertisement</span>
      </div>
      <div
        className="mt-3 grid w-full place-items-center rounded-md bg-muted/50"
        style={{ minHeight: 250 }}
      >
        {/* Replace this with your Google Ads snippet. Sizes: 300x250, 336x280, 300x600 */}
        <div className="text-center text-sm text-muted-foreground">
          Your ad here
        </div>
      </div>
    </aside>
  );
};

export default AdContainer;
