"use client";
// SearchPanel — the filters on /search.
//
// All 300 games arrive as props and the filtering happens here, in the browser,
// so typing gives instant results with no request. The trade-off is that every
// visitor downloads the whole catalogue once; ARCHITECTURE.md section 12 explains
// why that was the better deal at this size.
// Needs the browser: useState for the filters and change handlers. The games
// arrive as props from the server page, which fetched them from Strapi.
import { useState } from "react";
import GameCard from "./GameCard";
import type { Game } from "../data/types";

type SearchPanelProps = {
  games: Game[];
  genres: string[];
};

export default function SearchPanel({ games, genres }: SearchPanelProps) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [coopOnly, setCoopOnly] = useState(false);

  const text = query.trim().toLowerCase();
  const results = games.filter(
    (game) =>
      (text === "" || game.title.toLowerCase().includes(text)) &&
      (genre === "" || game.genres.includes(genre)) &&
      (!coopOnly || game.coop),
  );

  return (
    <div className="search-panel">
      <div className="toolbar">
        <div className="field">
          <label htmlFor="search-title">Title</label>
          <input
            id="search-title"
            type="text"
            placeholder="Search 300 games"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="search-genre">Genre</label>
          <select id="search-genre" value={genre} onChange={(event) => setGenre(event.target.value)}>
            <option value="">All genres</option>
            {genres.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <label className="check">
          <input
            type="checkbox"
            checked={coopOnly}
            onChange={(event) => setCoopOnly(event.target.checked)}
          />
          Co-op only
        </label>
      </div>
      <p className="result-count">
        {results.length} {results.length === 1 ? "game" : "games"}
      </p>
      <div className="card-grid">
        {results.map((game, index) => (
          <GameCard key={game.slug} game={game} priority={index === 0} />
        ))}
      </div>
    </div>
  );
}
