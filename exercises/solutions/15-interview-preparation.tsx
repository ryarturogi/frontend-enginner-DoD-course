import { useEffect, useState } from "react";
import { DELAY_MS, type SearchBoxProps } from "../15-interview-preparation/start";

type State = { status: "idle" | "searching" | "ready" | "failed"; results: string[] };

const idle: State = { status: "idle", results: [] };

export function SearchBox({ search }: SearchBoxProps) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState<State>(idle);

  useEffect(() => {
    if (query.trim() === "") return setState(idle);

    const controller = new AbortController();
    const { signal } = controller;

    const timer = setTimeout(async () => {
      setState((previous) => ({ status: "searching", results: previous.results }));
      try {
        const results = await search(query, signal);
        // Not every search function stops when it is told to, so check before showing anything.
        if (!signal.aborted) setState({ status: "ready", results });
      } catch {
        if (!signal.aborted) setState({ status: "failed", results: [] });
      }
    }, DELAY_MS);

    // A new query cancels both the wait and the request of the old one.
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, search]);

  return (
    <div>
      <label>
        Search products
        <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <p role="status">{describe(state)}</p>
      <ul>
        {state.results.map((result) => (
          <li key={result}>{result}</li>
        ))}
      </ul>
    </div>
  );
}

function describe({ status, results }: State): string {
  if (status === "idle") return "";
  if (status === "searching") return "Searching";
  if (status === "failed") return "Search is not working. Try again.";
  if (results.length === 0) return "No results";
  return results.length === 1 ? "1 result" : `${results.length} results`;
}
