import { Route, Routes } from "react-router-dom";
import { HomeView } from "./views/HomeView";
import "./App.css";

export const App = () => {
  return (
    <Routes>
      <Route element={<HomeView />} path="/" />
    </Routes>
  );
};
