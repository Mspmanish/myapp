import { api } from "./api";

export const fetchTasksByUser = async (userId) => {
  const res = await api.get(`/tasks?userId=${userId}`);
  return res.data;
};

export const fetchTaskById = async (taskId) => {
  const res = await api.get(`/tasks/${taskId}`);
  return res.data;
};

export const createTask = async (payload) => {
  const res = await api.post("/tasks", payload);
  return res.data;
};

export const updateTask = async (taskId, payload) => {
  const res = await api.patch(`/tasks/${taskId}`, payload);
  return res.data;
};

export const deleteTask = async (taskId) => {
  await api.delete(`/tasks/${taskId}`);
  return true;
};
