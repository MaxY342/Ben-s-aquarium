import { Route, Routes } from "react-router-dom";
import { MainLayout } from "./layouts";
import { HomeView } from "./views/HomeView";
import "./App.css";

export const App = () => {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        <Route element={<HomeView />} path="/" />
      </Route>
    </Routes>
  );
};
