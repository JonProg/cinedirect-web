import { useRef } from "react";
import { Link } from "react-router-dom";

import {
    Play,
    ChevronLeft,
    ChevronRight,
    Star,
    Flame,
    Clapperboard,
    Tv,
    CalendarDays,
    TrendingUp,
} from "lucide-react";

import { useApi } from "../hooks";
import { Card, Status, img } from "../ui";

function Row({ title, path, type, ranked = false, icon: Icon }) {
    const { data, ...status } = useApi(path);
    const rowRef = useRef(null);

    function scroll(direction) {
        rowRef.current?.scrollBy({
            left: direction * rowRef.current.clientWidth * 0.8,
            behavior: "smooth",
        });
    }

    const results = data?.results?.slice(0, ranked ? 10 : 20) || [];

    return (
        <section className="home-section">
            <div className="home-section-header">
                <div className="home-section-title">
                    {Icon && <Icon size={21} strokeWidth={2} />}

                    <h2>{title}</h2>
                </div>

                <div className="home-carousel-controls">
                    <button
                        type="button"
                        onClick={() => scroll(-1)}
                        aria-label={`Voltar em ${title}`}
                    >
                        <ChevronLeft size={19} />
                    </button>

                    <button
                        type="button"
                        onClick={() => scroll(1)}
                        aria-label={`Avançar em ${title}`}
                    >
                        <ChevronRight size={19} />
                    </button>
                </div>
            </div>

            <Status {...status} />

            <div
                ref={rowRef}
                className={
                    ranked
                        ? "home-carousel home-ranked"
                        : "home-carousel"
                }
            >
                {results.map((item, index) => (
                    <div
                        className="home-carousel-item"
                        key={item.id}
                    >
                        {ranked && (
                            <span className="home-rank-number">
                                {index + 1}
                            </span>
                        )}

                        <Card item={item} type={type} />
                    </div>
                ))}
            </div>
        </section>
    );
}

export default function Home() {
    const { data } = useApi("/trending");

    const hero = data?.results?.find(
        (item) => item.backdrop_path
    );

    const title = hero?.title || hero?.name;

    const type = hero?.media_type || "movie";

    const year = (
        hero?.release_date ||
        hero?.first_air_date ||
        ""
    ).slice(0, 4);

    return (
        <div className="home-page">

            {hero && (
                <section
                    className="home-hero"
                    style={{
                        backgroundImage: `
                            linear-gradient(
                                0deg,
                                #0c0c0c 0%,
                                rgba(12,12,12,.5) 30%,
                                transparent 75%
                            ),
                            linear-gradient(
                                90deg,
                                #0c0c0c 0%,
                                rgba(12,12,12,.85) 25%,
                                rgba(12,12,12,.3) 60%,
                                transparent 100%
                            ),
                            url("${img(hero.backdrop_path, "original")}")
                        `,
                    }}
                >
                    <div className="home-hero-content">

                        <div className="home-hero-badge">
                            <Flame size={15} />
                            Em destaque
                        </div>

                        <h1>{title}</h1>

                        <div className="home-hero-meta">
                            {hero.vote_average > 0 && (
                                <span className="home-rating">
                                    <Star
                                        size={16}
                                        fill="currentColor"
                                    />
                                    {hero.vote_average.toFixed(1)}
                                </span>
                            )}

                            {year && <span>{year}</span>}

                            <span className="home-type">
                                {type === "tv" ? "Série" : "Filme"}
                            </span>
                        </div>

                        <p className="home-hero-description">
                            {hero.overview || "Sem sinopse disponível."}
                        </p>

                        <Link
                            className="home-watch-button"
                            to={`/titulo/${type}/${hero.id}`}
                        >
                            <Play size={19} fill="currentColor" />
                            Ver detalhes
                        </Link>

                    </div>
                </section>
            )}

            <Row
                title="Em alta na semana"
                path="/trending"
                icon={Flame}
                ranked
            />

            <Row
                title="Séries populares"
                path="/series/popular"
                type="tv"
                icon={Tv}
            />

            <Row
                title="Mais bem avaliados"
                path="/top"
                icon={TrendingUp}
            />

            <Row
                title="Próximas estreias"
                path="/releases"
                icon={CalendarDays}
            />

        </div>
    );
}