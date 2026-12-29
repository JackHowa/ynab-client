"use client";

import { useEffect, useState } from "react";
import { renderGenerative } from "@/components/generative/registry";
import type { Example } from "@/lib/examples";

/** Sample questions, each with the chart or card the assistant would render. */
export function ExampleCharts({ examples }: { examples: Example[] }) {
  // The cards format numbers in the visitor's locale and size to their
  // container, so render them in the browser only to avoid hydration mismatches.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="example-grid">
      {examples.map((e) => (
        <section key={e.question}>
          <h2 className="example-question">“{e.question}”</h2>
          <div className="example-answer">
            {mounted && renderGenerative(e.name, e.args)}
          </div>
        </section>
      ))}
    </div>
  );
}
