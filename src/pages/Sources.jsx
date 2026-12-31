import { useState } from "react";
import {
    Layers3,
    Globe,
    Plus,
    Pencil,
    Pause,
    Play,
    Trash2,
    Film,
    Tv,
    Link2,
    X,
    Radio,
    Info,
} from "lucide-react";

import { api } from "../api";
import { useApi } from "../hooks";
import { Status } from "../ui";

const EMPTY = {
    name: "",
    movieTemplate: "",
    tvTemplate: "",
};

export default function Sources() {
    const { data, reload, ...status } = useApi("/sources");

    const [form, setForm] = useState(EMPTY);
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    const sources = Array.isArray(data) ? data : [];
    const activeCount = sources.filter((s) => s.active).length;

    function updateField(key, value) {
        setForm((previous) => ({
            ...previous,
            [key]: value,
        }));
    }

    async function send(path, method, body, done) {
        setError("");
        setBusy(true);

        try {
            await api(path, { method, body });
            done?.();
            reload();
        } catch (e) {
            setError(e.message);
        } finally {
            setBusy(false);
        }
    }

    function save(e) {
        e.preventDefault();

        const {
            _id,
            name,
            movieTemplate,
            tvTemplate,
        } = form;

        send(
            _id ? `/sources/${_id}` : "/sources",
            _id ? "PATCH" : "POST",
            { name, movieTemplate, tvTemplate },
            () => setForm(EMPTY)
        );
    }

    function edit(source) {
        setForm(source);
        setError("");

        document.getElementById("source-form")
            ?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
    }

    function remove(source) {
        if (!window.confirm(`Excluir a fonte "${source.name}"?`)) {
            return;
        }

        send(
            `/sources/${source._id}`,
            "DELETE",
            undefined,
            () => {
                if (form._id === source._id) {
                    setForm(EMPTY);
                }
            }
        );
    }

    return (
        <section className="sources-page">

            <div className="sources-header">
                <div className="sources-header-icon">
                    <Layers3 size={26} />
                </div>

                <div>
                    <h1>Fontes</h1>
                    <p>Gerencie suas fontes de conteúdo.</p>
                </div>
            </div>

            <div className="sources-stats">
                <div className="source-stat">
                    <div className="source-stat-icon">
                        <Layers3 size={20} />
                    </div>

                    <div>
                        <span>Total de fontes</span>
                        <strong>{sources.length}</strong>
                    </div>
                </div>

                <div className="source-stat">
                    <div className="source-stat-icon green">
                        <Radio size={20} />
                    </div>

                    <div>
                        <span>Fontes ativas</span>
                        <strong>{activeCount}</strong>
                    </div>
                </div>
            </div>

            <Status
                {...status}
                error={error || status.error}
            />

            <div className="sources-layout">

                <div className="sources-panel" id="source-form">
                    <div className="sources-panel-heading">
                        <div className="panel-heading-icon">
                            {form._id
                                ? <Pencil size={19} />
                                : <Plus size={19} />
                            }
                        </div>

                        <div>
                            <h2>
                                {form._id
                                    ? "Editar fonte"
                                    : "Nova fonte"
                                }
                            </h2>

                            <p>
                                Configure os endereços da fonte.
                            </p>
                        </div>
                    </div>

                    <form
                        className="source-form"
                        onSubmit={save}
                    >
                        <label>
                            Nome da fonte

                            <input
                                value={form.name}
                                onChange={(e) =>
                                    updateField("name", e.target.value)
                                }
                                placeholder="Ex.: Minha fonte"
                                required
                                maxLength={60}
                            />
                        </label>

                        <label>
                            <span className="source-label">
                                <Film size={16} />
                                Endereço de filmes
                            </span>

                            <input
                                value={form.movieTemplate}
                                onChange={(e) =>
                                    updateField(
                                        "movieTemplate",
                                        e.target.value
                                    )
                                }
                                placeholder="https://site.com/filme/{slug}-{year}"
                            />
                        </label>

                        <label>
                            <span className="source-label">
                                <Tv size={16} />
                                Endereço de séries
                            </span>

                            <input
                                value={form.tvTemplate}
                                onChange={(e) =>
                                    updateField(
                                        "tvTemplate",
                                        e.target.value
                                    )
                                }
                                placeholder="https://site.com/serie/{slug}-{year}"
                            />
                        </label>

                        <div className="source-hint">
                            <Info size={17} />

                            <div>
                                <strong>Variáveis disponíveis</strong>

                                <div className="source-tokens">
                                    <code>{"{slug}"}</code>
                                    <code>{"{year}"}</code>
                                    <code>{"{id}"}</code>
                                </div>

                                <small>
                                    Nome, ano e código do TMDB.
                                </small>
                            </div>
                        </div>

                        <div className="source-form-actions">
                            <button
                                type="submit"
                                className="button source-submit"
                                disabled={busy}
                            >
                                {form._id
                                    ? <Pencil size={17} />
                                    : <Plus size={18} />
                                }

                                {form._id
                                    ? "Salvar alterações"
                                    : "Adicionar fonte"
                                }
                            </button>

                            {form._id && (
                                <button
                                    type="button"
                                    onClick={() => setForm(EMPTY)}
                                    className="source-cancel"
                                >
                                    <X size={16} />
                                    Cancelar
                                </button>
                            )}
                        </div>
                    </form>
                </div>

                <div className="sources-panel">
                    <div className="sources-panel-heading">
                        <div className="panel-heading-icon">
                            <Globe size={19} />
                        </div>

                        <div>
                            <h2>Fontes cadastradas</h2>
                            <p>Gerencie suas fontes existentes.</p>
                        </div>

                        <span className="source-count">
                            {sources.length}
                        </span>
                    </div>

                    <div className="source-list">
                        {sources.map((source) => (
                            <article
                                className="source-item"
                                key={source._id}
                            >
                                <div className="source-item-top">
                                    <div className="source-item-icon">
                                        <Globe size={20} />
                                    </div>

                                    <div className="source-item-info">
                                        <strong>{source.name}</strong>

                                        <span
                                            className={
                                                source.active
                                                    ? "source-status active"
                                                    : "source-status paused"
                                            }
                                        >
                                            <i />
                                            {source.active
                                                ? "Ativa"
                                                : "Pausada"
                                            }
                                        </span>
                                    </div>
                                </div>

                                <div className="source-item-actions">
                                    <button
                                        type="button"
                                        title="Editar fonte"
                                        aria-label={`Editar ${source.name}`}
                                        onClick={() => edit(source)}
                                        disabled={busy}
                                    >
                                        <Pencil size={16} />
                                    </button>

                                    <button
                                        type="button"
                                        title={
                                            source.active
                                                ? "Pausar fonte"
                                                : "Ativar fonte"
                                        }
                                        aria-label={
                                            source.active
                                                ? `Pausar ${source.name}`
                                                : `Ativar ${source.name}`
                                        }
                                        disabled={busy}
                                        onClick={() =>
                                            send(
                                                `/sources/${source._id}`,
                                                "PATCH",
                                                {
                                                    active: !source.active,
                                                }
                                            )
                                        }
                                    >
                                        {source.active
                                            ? <Pause size={16} />
                                            : <Play size={16} />
                                        }
                                    </button>

                                    <button
                                        type="button"
                                        className="source-delete"
                                        title="Excluir fonte"
                                        aria-label={`Excluir ${source.name}`}
                                        onClick={() => remove(source)}
                                        disabled={busy}
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </article>
                        ))}

                        {!status.loading && !status.error &&
                            sources.length === 0 && (
                                <div className="source-empty">
                                    <Link2 size={28} />
                                    <strong>Nenhuma fonte cadastrada</strong>
                                    <p>Adicione sua primeira fonte.</p>
                                </div>
                            )
                        }
                    </div>
                </div>

            </div>
        </section>
    );
}