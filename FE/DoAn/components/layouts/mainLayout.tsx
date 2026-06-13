import { Link, Outlet, useLocation } from "react-router-dom";

const MainLayout = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-slate-800 text-white shadow">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">Hệ thống dự đoán tái nhập viện</h1>

          <nav className="flex gap-4">
            <Link
              to="/"
              className={`px-4 py-2 rounded-lg ${
                location.pathname === "/" ? "bg-blue-600" : "bg-slate-700"
              }`}
            >
              Dự đoán
            </Link>

            <Link
              to="/history"
              className={`px-4 py-2 rounded-lg ${
                location.pathname === "/history"
                  ? "bg-blue-600"
                  : "bg-slate-700"
              }`}
            >
              Lịch sử
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <Outlet />
      </main>
    </div>
  );
};

export default MainLayout;
