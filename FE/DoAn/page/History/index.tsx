import { useEffect, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  ShieldCheck,
} from "lucide-react";
import { getHistory } from "../../api/predictionService";
import {
  RACE_LABELS,
  GENDER_LABELS,
  AGE_LABELS,
  ADMISSION_TYPE_LABELS,
  DISCHARGE_DISPOSITION_LABELS,
  ADMISSION_SOURCE_LABELS,
  DIAG_GROUP_LABELS,
  GLUCOSE_SERUM_LABELS,
  A1C_LABELS,
  INSULIN_LABELS,
  CHANGE_LABELS,
  YES_NO_LABELS,
  translate,
} from "../../types/Labelmaps";

interface PredictionHistoryItem {
  Id: number | string;
  TimeInHospital: number;
  NumLabProcedures: number;
  NumProcedures: number;
  NumMedications: number;
  NumberOutpatient: number;
  NumberEmergency: number;
  NumberInpatient: number;
  NumberDiagnoses: number;

  Race: string;
  Gender: string;
  Age: string;

  AdmissionTypeId: string;
  DischargeDispositionId: string;
  AdmissionSourceId: string;

  Diag1Group: string;
  Diag2Group: string;
  Diag3Group: string;

  MaxGluSerum: string;
  A1Cresult: string;
  Insulin: string;
  Change: string;
  DiabetesMed: string;

  Result: string;
  Probability: number;
  Threshold: number;
  CreatedAt: string;
}

const formatDate = (value: string) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const InfoItem = ({
  label,
  value,
}: {
  label: string;
  value: string | number;
}) => (
  <div className="flex flex-col">
    <span className="text-xs text-slate-400">{label}</span>
    <span className="text-sm font-medium text-slate-700">{value}</span>
  </div>
);

const HistoryPage = () => {
  const [history, setHistory] = useState<PredictionHistoryItem[]>([]);
  const [expandedId, setExpandedId] = useState<string | number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const data = await getHistory();
      setHistory(data);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id: string | number) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-7xl rounded-xl bg-white p-6 shadow">
        <h1 className="mb-6 text-3xl font-bold text-slate-800">
          Lịch sử dự đoán
        </h1>

        {loading ? (
          <p className="text-center text-slate-400 py-10">
            Đang tải dữ liệu...
          </p>
        ) : history.length === 0 ? (
          <p className="text-center text-slate-400 py-10">
            Chưa có lịch sử dự đoán.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border border-slate-200 text-sm">
              <thead>
                <tr className="bg-slate-100 text-slate-600">
                  <th className="border border-slate-200 p-3 text-left">ID</th>
                  <th className="border border-slate-200 p-3 text-left">
                    Thời gian
                  </th>
                  <th className="border border-slate-200 p-3 text-left">
                    Bệnh nhân
                  </th>
                  <th className="border border-slate-200 p-3 text-left">
                    Kết quả
                  </th>
                  <th className="border border-slate-200 p-3 text-left">
                    Xác suất
                  </th>
                  <th className="border border-slate-200 p-3 text-left">
                    Ngưỡng
                  </th>
                  <th className="border border-slate-200 p-3 text-center">
                    Chi tiết
                  </th>
                </tr>
              </thead>

              <tbody>
                {history.map((item) => {
                  const isExpanded = expandedId === item.Id;
                  const isHighRisk = item.Result === "Có nguy cơ";

                  return (
                    <>
                      <tr key={item.Id} className="hover:bg-slate-50">
                        <td className="border border-slate-200 p-3">
                          {item.Id}
                        </td>
                        <td className="border border-slate-200 p-3 whitespace-nowrap">
                          {formatDate(item.CreatedAt)}
                        </td>
                        <td className="border border-slate-200 p-3 whitespace-nowrap">
                          {translate(GENDER_LABELS, item.Gender)} ·{" "}
                          {translate(AGE_LABELS, item.Age)}
                        </td>
                        <td className="border border-slate-200 p-3">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                              isHighRisk
                                ? "bg-red-100 text-red-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {isHighRisk ? (
                              <AlertTriangle className="h-3.5 w-3.5" />
                            ) : (
                              <ShieldCheck className="h-3.5 w-3.5" />
                            )}
                            {item.Result}
                          </span>
                        </td>
                        <td className="border border-slate-200 p-3 font-semibold text-slate-700">
                          {item.Probability}%
                        </td>
                        <td className="border border-slate-200 p-3 text-slate-500">
                          {item.Threshold}%
                        </td>
                        <td className="border border-slate-200 p-3 text-center">
                          <button
                            onClick={() => toggleExpand(item.Id)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-100"
                          >
                            {isExpanded ? (
                              <>
                                Ẩn <ChevronUp className="h-3.5 w-3.5" />
                              </>
                            ) : (
                              <>
                                Xem <ChevronDown className="h-3.5 w-3.5" />
                              </>
                            )}
                          </button>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr>
                          <td
                            colSpan={7}
                            className="border border-slate-200 bg-slate-50 p-5"
                          >
                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-teal-700">
                                  Thông tin bệnh nhân
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                  <InfoItem
                                    label="Giới tính"
                                    value={translate(
                                      GENDER_LABELS,
                                      item.Gender
                                    )}
                                  />
                                  <InfoItem
                                    label="Nhóm tuổi"
                                    value={translate(AGE_LABELS, item.Age)}
                                  />
                                  <InfoItem
                                    label="Chủng tộc"
                                    value={translate(RACE_LABELS, item.Race)}
                                  />
                                  <InfoItem
                                    label="Số chẩn đoán"
                                    value={item.NumberDiagnoses}
                                  />
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-teal-700">
                                  Thời gian & can thiệp điều trị
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                  <InfoItem
                                    label="Số ngày nằm viện"
                                    value={item.TimeInHospital}
                                  />
                                  <InfoItem
                                    label="Số xét nghiệm"
                                    value={item.NumLabProcedures}
                                  />
                                  <InfoItem
                                    label="Số thủ thuật"
                                    value={item.NumProcedures}
                                  />
                                  <InfoItem
                                    label="Số loại thuốc"
                                    value={item.NumMedications}
                                  />
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-teal-700">
                                  Tiền sử sử dụng dịch vụ y tế
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                  <InfoItem
                                    label="Khám ngoại trú"
                                    value={item.NumberOutpatient}
                                  />
                                  <InfoItem
                                    label="Cấp cứu"
                                    value={item.NumberEmergency}
                                  />
                                  <InfoItem
                                    label="Nhập viện trước đây"
                                    value={item.NumberInpatient}
                                  />
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-teal-700">
                                  Thông tin nhập viện
                                </h3>
                                <div className="grid grid-cols-1 gap-3">
                                  <InfoItem
                                    label="Loại nhập viện"
                                    value={translate(
                                      ADMISSION_TYPE_LABELS,
                                      item.AdmissionTypeId
                                    )}
                                  />
                                  <InfoItem
                                    label="Nguồn nhập viện"
                                    value={translate(
                                      ADMISSION_SOURCE_LABELS,
                                      item.AdmissionSourceId
                                    )}
                                  />
                                  <InfoItem
                                    label="Hình thức xuất viện"
                                    value={translate(
                                      DISCHARGE_DISPOSITION_LABELS,
                                      item.DischargeDispositionId
                                    )}
                                  />
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-teal-700">
                                  Chẩn đoán
                                </h3>
                                <div className="grid grid-cols-1 gap-3">
                                  <InfoItem
                                    label="Chẩn đoán chính"
                                    value={translate(
                                      DIAG_GROUP_LABELS,
                                      item.Diag1Group
                                    )}
                                  />
                                  <InfoItem
                                    label="Chẩn đoán phụ 1"
                                    value={translate(
                                      DIAG_GROUP_LABELS,
                                      item.Diag2Group
                                    )}
                                  />
                                  <InfoItem
                                    label="Chẩn đoán phụ 2"
                                    value={translate(
                                      DIAG_GROUP_LABELS,
                                      item.Diag3Group
                                    )}
                                  />
                                </div>
                              </div>

                              <div>
                                <h3 className="mb-3 text-sm font-semibold text-teal-700">
                                  Xét nghiệm & sử dụng thuốc
                                </h3>
                                <div className="grid grid-cols-2 gap-3">
                                  <InfoItem
                                    label="Glucose huyết thanh"
                                    value={translate(
                                      GLUCOSE_SERUM_LABELS,
                                      item.MaxGluSerum
                                    )}
                                  />
                                  <InfoItem
                                    label="Kết quả HbA1c"
                                    value={translate(
                                      A1C_LABELS,
                                      item.A1Cresult
                                    )}
                                  />
                                  <InfoItem
                                    label="Insulin"
                                    value={translate(
                                      INSULIN_LABELS,
                                      item.Insulin
                                    )}
                                  />
                                  <InfoItem
                                    label="Thay đổi đơn thuốc"
                                    value={translate(
                                      CHANGE_LABELS,
                                      item.Change
                                    )}
                                  />
                                  <InfoItem
                                    label="Dùng thuốc tiểu đường"
                                    value={translate(
                                      YES_NO_LABELS,
                                      item.DiabetesMed
                                    )}
                                  />
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
