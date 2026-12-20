import { Route, Routes } from "react-router-dom";
import { HomeView } from "./views/HomeView";
import { MainLayout } from "./layouts";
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
