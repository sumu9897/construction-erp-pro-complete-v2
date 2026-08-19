import { configureStore } from "@reduxjs/toolkit";
import auth from "../features/auth/authSlice";
import { erpApi } from "../features/api/api";
export const store = configureStore({
  reducer: { auth, [erpApi.reducerPath]: erpApi.reducer },
  middleware: (getDefault) => getDefault().concat(erpApi.middleware),
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
