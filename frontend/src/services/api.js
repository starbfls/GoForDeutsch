import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  timeout: 25000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  let learner = localStorage.getItem("gfd-learner");
  if (!learner) {
    learner = crypto.randomUUID();
    localStorage.setItem("gfd-learner", learner);
  }
  config.headers["X-Learner-ID"] = learner;
  return config;
});

export const authApi = {
  register: (password) => api.post("/auth/register", { password }),
  login: (username, password) =>
    api.post("/auth/login", { username, password }),
  me: () => api.get("/auth/me"),
};

export const learningApi = {
  bootstrap: () => api.get("/learning/bootstrap"),
  start: (mission_id) => api.post("/learning/start", { mission_id }),
  turn: (data) => api.post("/learning/turn", data),
};

export const flashcardApi = {
  library: () => api.get("/flashcards"),
  collect: (card_ids) => api.post("/flashcards/collect", { card_ids }),
  review: (card_id, rating, review_id) =>
    api.post("/flashcards/review", { card_id, rating, review_id }),
  favorite: (card_id, favorite) =>
    api.post("/flashcards/favorite", { card_id, favorite }),
};

export const wardrobeApi = {
  get: () => api.get("/wardrobe"),
  equip: (outfit_id) => api.post("/wardrobe/equip", { outfit_id }),
  purchase: (outfit_id) => api.post("/wardrobe/purchase", { outfit_id }),
};

export const companionApi = {
  get: () => api.get("/companions"),
  select: (companion_id) => api.post("/companions/select", { companion_id }),
  story: (story_id) => api.post("/companions/stories", { story_id }),
};

export default api;
