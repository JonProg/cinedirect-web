const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export async function api(path, { method = "GET", body } = {}) {
	const token = localStorage.getItem("token");
	const res = await fetch(BASE + path, {
		method,
		headers: {
			...(body && { "Content-Type": "application/json" }),
			...(token && { Authorization: `Bearer ${token}` }),
		},
		body: body && JSON.stringify(body),
	});
	if (res.status === 204) return null;
	const data = await res.json().catch(() => ({}));
	if (!res.ok) {
		if (res.status === 401 && token) window.dispatchEvent(new Event("logout"));
		throw new Error(data.message || "Não foi possível completar o pedido. Tente de novo.");
	}
	return data;
}
