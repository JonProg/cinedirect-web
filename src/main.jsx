import { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Link, NavLink, Navigate, Route, Routes, useNavigate } from "react-router-dom";
import Home from "./pages/Home";
import Search from "./pages/Search";
import Title from "./pages/Title";
import Favorites from "./pages/Favorites";
import Sources from "./pages/Sources";
import Auth from "./pages/Auth";
import Director from "./pages/Director";
import "./styles.css";

function App() {
	const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("user") || "null"));
	const navigate = useNavigate();

	function login({ token, user }) {
		localStorage.setItem("token", token);
		localStorage.setItem("user", JSON.stringify(user));
		setUser(user);
	}
	function logout() {
		localStorage.removeItem("token");
		localStorage.removeItem("user");
		setUser(null);
	}
	useEffect(() => {
		window.addEventListener("logout", logout);
		return () => window.removeEventListener("logout", logout);
	}, []);

	function search(e) {
		e.preventDefault();
		const query = new FormData(e.target).get("query").trim();
		if (query) navigate(`/buscar?${new URLSearchParams({ query })}`);
	}
	const guard = (page) => (user ? page : <Navigate to="/entrar" replace />);

	return (
		<>
			<header>
				<Link to="/" className="logo">CineDirect</Link>
				<nav>
					<NavLink to="/buscar">Explorar</NavLink>
					{user ? (
						<>
							<NavLink to="/favoritos">Favoritos</NavLink>
							<NavLink to="/fontes">Fontes</NavLink>
							<button onClick={logout}>Sair</button>
						</>
					) : <NavLink to="/entrar">Entrar</NavLink>}
				</nav>
				<form role="search" onSubmit={search}><input name="query" type="search" placeholder="Filme ou série" aria-label="Buscar" /></form>
			</header>
			<main>
				<Routes>
					<Route path="/" element={<Home />} />
					<Route path="/buscar" element={<Search />} />
					<Route path="/titulo/:type/:id" element={<Title user={user} />} />
					<Route path="/diretor/:id" element={<Director />} />
					<Route path="/favoritos" element={guard(<Favorites />)} />
					<Route path="/fontes" element={guard(<Sources />)} />
					<Route path="/entrar" element={user ? <Navigate to="/" replace /> : <Auth onLogin={login} />} />
					<Route path="*" element={<p>Página não encontrada. <Link to="/">Voltar ao início</Link></p>} />
				</Routes>
			</main>
			<footer>Dados e imagens do TMDB. Este produto usa a API do TMDB, mas não é endossado nem certificado pelo TMDB.</footer>
		</>
	);
}

createRoot(document.getElementById("root")).render(<BrowserRouter><App /></BrowserRouter>);
