import { useState } from "react";

export type SearchBoxProps = {
  search: (query: string, signal: AbortSignal) => Promise<string[]>;
};

export const DELAY_MS = 200;

/**
 * The classic exercise. It works when you type slowly on a fast network. Make it work for people:
 *  - Wait DELAY_MS after the last key before searching. Do not search for an empty box.
 *  - An old answer must never replace a newer one.
 *  - Say what is happening in the status: "Searching", "2 results", "1 result", "No results",
 *    or "Search is not working. Try again."
 */
export function SearchBox({ search }: SearchBoxProps) {
  const [results, setResults] = useState<string[]>([]);

  async function handleChange(query: string) {
    setResults(await search(query, new AbortController().signal));
  }

  return (
    <div>
      <label>
        Search products
        <input type="search" onChange={(event) => handleChange(event.target.value)} />
      </label>
      <p role="status" />
      <ul>
        {results.map((result) => (
          <li key={result}>{result}</li>
        ))}
      </ul>
    </div>
  );
}
