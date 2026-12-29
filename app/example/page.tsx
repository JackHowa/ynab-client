import type { Metadata } from "next";
import { ExampleCharts } from "@/components/ExampleCharts";
import { getExamples } from "@/lib/examples";

export const metadata: Metadata = {
  title: "Example · YNAB Client",
  description: "Sample questions and charts from a made-up budget",
};

export default function ExamplePage() {
  return (
    <main className="example-page">
      <header>
        <h1>Example</h1>
        <a className="button" href="/">
          ← Chat
        </a>
      </header>
      <p className="chat-hint">
        Sample questions and the charts the assistant answers with. The budget is
        made up, and you don’t need an account or an API key to look around.
      </p>
      <ExampleCharts examples={getExamples()} />
    </main>
  );
}
