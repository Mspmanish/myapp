import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as tasksApi from "../../services/tasksApi";

export const loadTasks = createAsyncThunk("tasks/loadTasks", async (userId) => {
  const data = await tasksApi.fetchTasksByUser(userId);
  return data;
});

const tasksSlice = createSlice({
  name: "tasks",
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(loadTasks.pending, (state) => {
        state.loading = true;
      })
      .addCase(loadTasks.fulfilled, (state, action) => {
        state.items = action.payload;
        state.loading = false;
      })
      .addCase(loadTasks.rejected, (state) => {
        state.loading = false;
      });
  }
});

export default tasksSlice.reducer;
