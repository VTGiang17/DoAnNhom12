import { useEffect, useState } from "react";
import { getHistory } from "../../api/predictionService";

const HistoryPage = () => {
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getHistory();
    setHistory(data);
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="max-w-7xl mx-auto bg-white rounded-xl shadow p-6">
        <h1 className="text-3xl font-bold mb-6">Lịch sử dự đoán</h1>

        <table className="w-full border">
          <thead>
            <tr className="bg-slate-200">
              <th className="p-3 border">ID</th>
              <th className="p-3 border">Kết quả</th>
              <th className="p-3 border">Xác suất</th>
            </tr>
          </thead>

          <tbody>
            {history.map((item) => (
              <tr key={item.Id}>
                <td className="p-3 border">{item.Id}</td>

                <td className="p-3 border">{item.Result}</td>

                <td className="p-3 border">{item.Probability}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default HistoryPage;
