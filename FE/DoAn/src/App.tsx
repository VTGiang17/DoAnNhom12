import { BrowserRouter, Routes, Route } from "react-router-dom";

import MainLayout from "../components/layouts/mainLayout";

import PredictPage from "../page/Predict";
import HistoryPage from "../page/History";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<PredictPage />} />

          <Route path="/history" element={<HistoryPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
