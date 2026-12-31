import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../hooks";
import { Card, Status } from "../ui";

const FILTERS = [
    { label: "Todos", value: "all" },
    { label: "Filmes", value: "movie" },
    { label: "Séries", value: "tv" }
];

export default function Favorites() {
    const { data, ...status } = useApi("/favorites");
    const [filter, setFilter] = useState("all");

    const favorites = data || [];

    const filtered = favorites.filter(
        (item) => filter === "all" || item.type === filter
    );

    return (
        <section className="favorites-page">

            <div className="favorites-header">
                <div>
                    <span className="favorites-eyebrow">
                        SUA BIBLIOTECA
                    </span>

                    <h1>Favoritos</h1>

                    <p className="muted">
                        Seus filmes e séries salvos em um só lugar.
                    </p>
                </div>

                <div className="favorites-count">
                    <strong>{favorites.length}</strong>
                    <span>Títulos salvos</span>
                </div>
            </div>

            <Status {...status} />

            {!status.loading && !status.error && (
                <>
                    {favorites.length > 0 ? (
                        <>
                            <div className="favorites-toolbar">
                                <div className="favorites-filters">
                                    {FILTERS.map((f) => (
                                        <button
                                            key={f.value}
                                            className={
                                                filter === f.value
                                                    ? "filter-btn active"
                                                    : "filter-btn"
                                            }
                                            aria-pressed={filter === f.value}
                                            onClick={() => setFilter(f.value)}
                                        >
                                            {f.label}
                                        </button>
                                    ))}
                                </div>

                                <span className="favorites-results">
                                    {filtered.length} títulos
                                </span>
                            </div>

                            {filtered.length > 0 ? (
                                <div className="favorites-grid">
                                    {filtered.map((item) => (
                                        <Card
                                            key={item._id}
                                            item={item}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <p className="muted">
                                    Nenhum título nesta categoria.
                                </p>
                            )}
                        </>
                    ) : (
                        <div className="favorites-empty">
                            <div className="favorites-empty-icon">
                                <svg
                                    width="32"
                                    height="32"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
                                </svg>
                            </div>

                            <h2>Nenhum favorito ainda</h2>

                            <p>
                                Explore o catálogo e salve os títulos
                                que você quer assistir.
                            </p>

                            <Link to="/buscar" className="button">
                                Explorar catálogo
                            </Link>
                        </div>
                    )}
                </>
            )}

        </section>
    );
}