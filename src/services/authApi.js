import { api } from "./api";

export const checkEmailExists = async (email) => {
  const res = await api.get(`/users?email=${encodeURIComponent(email)}`);
  return res.data?.length > 0;
};

export const signupUser = async (payload) => {
  const res = await api.post("/users", payload);
  return res.data;
};

export const loginUser = async (email, password) => {
  const res = await api.get(`/users?email=${encodeURIComponent(email)}`);
  const user = res.data?.[0];
  if (!user) return { ok: false, message: "User not found" };
  if (user.password !== password) return { ok: false, message: "Invalid password" };
  return { ok: true, user };
};

export const updateUser = async (userId, payload) => {
  const res = await api.patch(`/users/${userId}`, payload);
  return res.data;
};

export async function fetchUserById(id) {
  // try /users/:id first
  try {
    const res = await fetch(`${BASE_URL}/users/${id}`);
    if (res.ok) return res.json();
  } catch (e) {
    // ignore and try fallback
  }

  // fallback: /users?id=1 (json-server filter)
  const res2 = await fetch(`${BASE_URL}/users?id=${id}`);
  if (!res2.ok) throw new Error("Failed to fetch user");
  const arr = await res2.json();
  return arr?.[0] || null;
}
