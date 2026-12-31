import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    Search,
    Heart,
    Star,
    Film,
    Tv,
    Globe,
    ExternalLink,
    Link2,
    Loader2,
    CalendarDays,
} from "lucide-react";

import { api } from "../api";
import { useApi } from "../hooks";
import { Status, img } from "../ui";

function Actions({ item, type }) {
    const favorites = useApi("/favorites");

    const [links, setLinks] = useState(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    const title = item.title || item.name;

    const saved = favorites.data?.some(
        (f) => f.tmdbId === item.id && f.type === type
    );

    async function run(task) {
        setBusy(true);
        setError("");

        try {
            await task();
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    function toggle() {
        return run(async () => {
            if (saved) {
                await api(`/favorites/${type}/${item.id}`, {
                    method: "DELETE",
                });
            } else {
                await api("/favorites", {
                    method: "POST",
                    body: {
                        tmdbId: item.id,
                        type,
                        title,
                        posterPath: item.poster_path,
                    },
                });
            }

            favorites.reload();
        });
    }

    function search() {
        return run(async () => {
            const year = (
                item.release_date ||
                item.first_air_date ||
                ""
            ).slice(0, 4);

            const result = await api("/valid-links", {
                method: "POST",
                body: {
                    movieTitle: title,
                    type,
                    year,
                    tmdbId: item.id,
                },
            });

            setLinks(result || {});
        });
    }

    return (
        <div className="title-actions">
            <div className="title-action-buttons">
                <button
                    type="button"
                    className="title-primary"
                    disabled={busy}
                    onClick={search}
                >
                    {busy ? (
                        <Loader2 size={19} className="title-spinner" />
                    ) : (
                        <Search size={19} />
                    )}

                    Procurar links
                </button>

                <button
                    type="button"
                    className={`title-favorite ${saved ? "is-saved" : ""}`}
                    disabled={busy || !favorites.data}
                    onClick={toggle}
                    aria-pressed={Boolean(saved)}
                >
                    <Heart
                        size={19}
                        fill={saved ? "currentColor" : "none"}
                    />

                    {saved ? "Favoritado" : "Favoritar"}
                </button>
            </div>

            <Status error={error || favorites.error} />

            {links !== null && (
                <section className="title-sources">
                    <div className="title-sources-heading">
                        <Link2 size={19} />
                        <h2>Fontes disponíveis</h2>

                        <span>
                            {Object.keys(links).length}
                        </span>
                    </div>

                    {Object.keys(links).length ? (
                        <div className="title-source-list">
                            {Object.entries(links).map(([name, url]) => (
                                <a
                                    key={name}
                                    className="title-source"
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    <div className="title-source-icon">
                                        <Globe size={20} />
                                    </div>

                                    <div className="title-source-info">
                                        <strong>{name}</strong>
                                        <small>Abrir fonte</small>
                                    </div>

                                    <ExternalLink size={17} />
                                </a>
                            ))}
                        </div>
                    ) : (
                        <div className="title-empty">
                            <p>Nenhuma fonte disponível para este título.</p>

                            <Link to="/fontes">
                                Gerenciar fontes
                            </Link>
                        </div>
                    )}
                </section>
            )}
        </div>
    );
}

export default function Title({ user }) {
    const { type, id } = useParams();

    const {
        data: item,
        ...status
    } = useApi(`/movie/${type}/${id}`);

    if (!item) {
        return <Status {...status} />;
    }

    const title = item.title || item.name;

    const year = (
        item.release_date ||
        item.first_air_date ||
        ""
    ).slice(0, 4);

    const rating = Number(item.vote_average || 0);

    const genres = item.genres || [];

    const isSeries = type === "tv";

    return (
        <article className="title-page" key={`${type}-${id}`}>
            <div
                className="title-backdrop"
                style={
                    item.backdrop_path
                        ? {
                            backgroundImage: `
                                url("${img(item.backdrop_path, "w1280")}")
                            `,
                        }
                        : undefined
                }
            />

            <div className="title-container">
                <button
                    type="button"
                    className="title-back"
                    onClick={() => window.history.back()}
                >
                    <ArrowLeft size={18} />
                    Voltar
                </button>

                <div className="title-layout">
                    <div className="title-poster">
                        {item.poster_path ? (
                            <img
                                src={img(item.poster_path, "w500")}
                                alt={`Pôster de ${title}`}
                            />
                        ) : (
                            <div className="title-no-poster">
                                <Film size={48} />
                            </div>
                        )}
                    </div>

                    <div className="title-content">
                        <div className="title-type">
                            {isSeries ? (
                                <Tv size={15} />
                            ) : (
                                <Film size={15} />
                            )}

                            {isSeries ? "Série" : "Filme"}
                        </div>

                        <h1>{title}</h1>

                        <div className="title-meta">
                            {rating > 0 && (
                                <span className="title-rating">
                                    <Star size={17} fill="currentColor" />
                                    {rating.toFixed(1)}
                                </span>
                            )}

                            {year && (
                                <span>
                                    <CalendarDays size={16} />
                                    {year}
                                </span>
                            )}

                            {item.runtime > 0 && (
                                <span>{item.runtime} min</span>
                            )}
                        </div>

                        {genres.length > 0 && (
                            <div className="title-genres">
                                {genres.map((genre) => (
                                    <span key={genre.id}>
                                        {genre.name}
                                    </span>
                                ))}
                            </div>
                        )}

                        <div className="title-synopsis">
                            <h2>Sinopse</h2>

                            <p>
                                {item.overview ||
                                    "Sem sinopse disponível em português."}
                            </p>
                        </div>

                        {user ? (
                            <Actions item={item} type={type} />
                        ) : (
                            <div className="title-login">
                                <Link
                                    className="title-primary"
                                    to="/entrar"
                                >
                                    Entrar na conta
                                </Link>

                                <p>
                                    Entre para salvar favoritos e procurar links.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </article>
    );
}