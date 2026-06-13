import { useState } from "react";
import {
  Activity,
  Clock,
  FlaskConical,
  Stethoscope,
  Pill,
  UserRound,
  Siren,
  BedDouble,
  ShieldCheck,
  AlertTriangle,
  ClipboardList,
  ListChecks,
} from "lucide-react";
import type {
  PredictionRequest,
  PredictionResponse,
} from "../../types/prediction";
import { predictReadmission } from "../../api/predictionService";

type FormState = {
  [K in keyof PredictionRequest]: PredictionRequest[K] extends number
    ? number | ""
    : string;
};

type FieldKey = keyof PredictionRequest;

interface SelectOption {
  value: string;
  label: string;
}

interface NumberFieldConfig {
  type: "number";
  name: FieldKey;
  label: string;
  hint: string;
  icon: React.ElementType;
  min: number;
  max: number;
}

interface SelectFieldConfig {
  type: "select";
  name: FieldKey;
  label: string;
  hint: string;
  icon: React.ElementType;
  options: SelectOption[];
}

type FieldConfig = NumberFieldConfig | SelectFieldConfig;

interface FieldGroup {
  title: string;
  description: string;
  fields: FieldConfig[];
}

const AGE_OPTIONS: SelectOption[] = [
  { value: "[0-10)", label: "0 - 10 tuổi" },
  { value: "[10-20)", label: "10 - 20 tuổi" },
  { value: "[20-30)", label: "20 - 30 tuổi" },
  { value: "[30-40)", label: "30 - 40 tuổi" },
  { value: "[40-50)", label: "40 - 50 tuổi" },
  { value: "[50-60)", label: "50 - 60 tuổi" },
  { value: "[60-70)", label: "60 - 70 tuổi" },
  { value: "[70-80)", label: "70 - 80 tuổi" },
  { value: "[80-90)", label: "80 - 90 tuổi" },
  { value: "[90-100)", label: "90 - 100 tuổi" },
];

const RACE_OPTIONS: SelectOption[] = [
  { value: "Caucasian", label: "Da trắng (Caucasian)" },
  { value: "AfricanAmerican", label: "Da đen / Mỹ gốc Phi" },
  { value: "Hispanic", label: "Gốc Tây Ban Nha" },
  { value: "Asian", label: "Châu Á" },
  { value: "Other", label: "Khác" },
];

const GENDER_OPTIONS: SelectOption[] = [
  { value: "Male", label: "Nam" },
  { value: "Female", label: "Nữ" },
];

const ADMISSION_TYPE_OPTIONS: SelectOption[] = [
  { value: "1", label: "Cấp cứu (Emergency)" },
  { value: "2", label: "Khẩn cấp (Urgent)" },
  { value: "3", label: "Theo lịch hẹn (Elective)" },
  { value: "4", label: "Trẻ sơ sinh (Newborn)" },
  { value: "7", label: "Trung tâm chấn thương (Trauma Center)" },
  { value: "5", label: "Không xác định" },
];

const DISCHARGE_DISPOSITION_OPTIONS: SelectOption[] = [
  { value: "1", label: "Xuất viện về nhà" },
  { value: "6", label: "Về nhà có dịch vụ chăm sóc tại nhà" },
  { value: "3", label: "Chuyển đến cơ sở điều dưỡng (SNF)" },
  { value: "2", label: "Chuyển đến bệnh viện khác (ngắn hạn)" },
  { value: "5", label: "Chuyển đến cơ sở chăm sóc nội trú khác" },
  { value: "4", label: "Chuyển đến cơ sở chăm sóc trung gian (ICF)" },
  { value: "22", label: "Chuyển đến cơ sở phục hồi chức năng" },
  { value: "25", label: "Không xác định" },
];

const ADMISSION_SOURCE_OPTIONS: SelectOption[] = [
  { value: "7", label: "Khoa cấp cứu (Emergency Room)" },
  { value: "1", label: "Bác sĩ giới thiệu (Physician Referral)" },
  { value: "2", label: "Phòng khám giới thiệu (Clinic Referral)" },
  { value: "4", label: "Chuyển viện từ bệnh viện khác" },
  { value: "5", label: "Chuyển từ cơ sở điều dưỡng (SNF)" },
  { value: "6", label: "Chuyển từ cơ sở y tế khác" },
  { value: "3", label: "Giới thiệu từ HMO" },
  { value: "17", label: "Không xác định" },
];

const DIAG_GROUP_OPTIONS: SelectOption[] = [
  { value: "Circulatory", label: "Tim mạch" },
  { value: "Respiratory", label: "Hô hấp" },
  { value: "Digestive", label: "Tiêu hóa" },
  { value: "Diabetes", label: "Đái tháo đường" },
  { value: "Genitourinary", label: "Tiết niệu - sinh dục" },
  { value: "Musculoskeletal", label: "Cơ xương khớp" },
  { value: "Injury", label: "Chấn thương" },
  { value: "Neoplasms", label: "Khối u" },
  { value: "Other", label: "Khác" },
  { value: "Missing", label: "Không có" },
];

const GLUCOSE_SERUM_OPTIONS: SelectOption[] = [
  { value: "None", label: "Không xét nghiệm" },
  { value: "Norm", label: "Bình thường" },
  { value: ">200", label: "Trên 200 mg/dL" },
  { value: ">300", label: "Trên 300 mg/dL" },
];

const A1C_OPTIONS: SelectOption[] = [
  { value: "None", label: "Không xét nghiệm" },
  { value: "Norm", label: "Bình thường" },
  { value: ">7", label: "Trên 7%" },
  { value: ">8", label: "Trên 8%" },
];

const INSULIN_OPTIONS: SelectOption[] = [
  { value: "No", label: "Không dùng" },
  { value: "Steady", label: "Giữ liều ổn định" },
  { value: "Up", label: "Tăng liều" },
  { value: "Down", label: "Giảm liều" },
];

const CHANGE_OPTIONS: SelectOption[] = [
  { value: "No", label: "Không thay đổi đơn thuốc" },
  { value: "Ch", label: "Có thay đổi đơn thuốc" },
];

const YES_NO_OPTIONS: SelectOption[] = [
  { value: "Yes", label: "Có" },
  { value: "No", label: "Không" },
];

// =====================================================
// CẤU HÌNH NHÓM TRƯỜNG NHẬP LIỆU
// =====================================================

const FIELD_GROUPS: FieldGroup[] = [
  {
    title: "Thông tin bệnh nhân",
    description: "Đặc điểm chung của bệnh nhân",
    fields: [
      {
        type: "select",
        name: "gender",
        label: "Giới tính",
        hint: "Giới tính của bệnh nhân",
        icon: UserRound,
        options: GENDER_OPTIONS,
      },
      {
        type: "select",
        name: "age",
        label: "Nhóm tuổi",
        hint: "Khoảng tuổi của bệnh nhân",
        icon: UserRound,
        options: AGE_OPTIONS,
      },
      {
        type: "select",
        name: "race",
        label: "Chủng tộc",
        hint: "Thông tin chủng tộc theo hồ sơ",
        icon: UserRound,
        options: RACE_OPTIONS,
      },
      {
        type: "number",
        name: "number_diagnoses",
        label: "Số chẩn đoán",
        hint: "Tổng số chẩn đoán được ghi nhận",
        icon: ListChecks,
        min: 0,
        max: 20,
      },
    ],
  },
  {
    title: "Thời gian & can thiệp điều trị",
    description: "Thông tin trong đợt điều trị hiện tại",
    fields: [
      {
        type: "number",
        name: "time_in_hospital",
        label: "Số ngày nằm viện",
        hint: "Tổng số ngày của đợt điều trị này",
        icon: Clock,
        min: 1,
        max: 365,
      },
      {
        type: "number",
        name: "num_lab_procedures",
        label: "Số xét nghiệm",
        hint: "Tổng số lượt xét nghiệm cận lâm sàng",
        icon: FlaskConical,
        min: 0,
        max: 1000,
      },
      {
        type: "number",
        name: "num_procedures",
        label: "Số phẫu thuật",
        hint: "Phẫu thuật đã thực hiện",
        icon: Stethoscope,
        min: 0,
        max: 100,
      },
      {
        type: "number",
        name: "num_medications",
        label: "Số loại thuốc",
        hint: "Số loại thuốc được kê trong đợt điều trị",
        icon: Pill,
        min: 0,
        max: 200,
      },
    ],
  },
  {
    title: "Tiền sử sử dụng dịch vụ y tế",
    description: "Trong vòng 12 tháng trước đợt điều trị này",
    fields: [
      {
        type: "number",
        name: "number_outpatient",
        label: "Số lần khám ngoại trú",
        hint: "Lượt khám không cần nhập viện",
        icon: UserRound,
        min: 0,
        max: 100,
      },
      {
        type: "number",
        name: "number_emergency",
        label: "Số lần cấp cứu",
        hint: "Lượt nhập viện qua khoa cấp cứu",
        icon: Siren,
        min: 0,
        max: 100,
      },
      {
        type: "number",
        name: "number_inpatient",
        label: "Số lần nhập viện trước đây",
        hint: "Lượt điều trị nội trú trước đó",
        icon: BedDouble,
        min: 0,
        max: 100,
      },
    ],
  },
  {
    title: "Thông tin nhập viện",
    description: "Cách thức và nơi bệnh nhân nhập viện, xuất viện",
    fields: [
      {
        type: "select",
        name: "admission_type_id",
        label: "Loại nhập viện",
        hint: "Hình thức nhập viện của đợt điều trị",
        icon: Activity,
        options: ADMISSION_TYPE_OPTIONS,
      },
      {
        type: "select",
        name: "admission_source_id",
        label: "Nguồn nhập viện",
        hint: "Nơi bệnh nhân được chuyển đến",
        icon: Activity,
        options: ADMISSION_SOURCE_OPTIONS,
      },
      {
        type: "select",
        name: "discharge_disposition_id",
        label: "Hình thức xuất viện",
        hint: "Nơi bệnh nhân được chuyển đến sau xuất viện",
        icon: Activity,
        options: DISCHARGE_DISPOSITION_OPTIONS,
      },
    ],
  },
  {
    title: "Chẩn đoán",
    description: "Nhóm bệnh lý chính được chẩn đoán",
    fields: [
      {
        type: "select",
        name: "diag_1_group",
        label: "Chẩn đoán chính",
        hint: "Nhóm bệnh chẩn đoán hàng đầu",
        icon: Stethoscope,
        options: DIAG_GROUP_OPTIONS,
      },
      {
        type: "select",
        name: "diag_2_group",
        label: "Chẩn đoán phụ 1",
        hint: "Nhóm bệnh chẩn đoán thứ hai",
        icon: Stethoscope,
        options: DIAG_GROUP_OPTIONS,
      },
      {
        type: "select",
        name: "diag_3_group",
        label: "Chẩn đoán phụ 2",
        hint: "Nhóm bệnh chẩn đoán thứ ba",
        icon: Stethoscope,
        options: DIAG_GROUP_OPTIONS,
      },
    ],
  },
  {
    title: "Xét nghiệm & sử dụng thuốc",
    description: "Kết quả cận lâm sàng và tình trạng dùng thuốc",
    fields: [
      {
        type: "select",
        name: "max_glu_serum",
        label: "Glucose huyết thanh",
        hint: "Kết quả xét nghiệm glucose huyết thanh",
        icon: FlaskConical,
        options: GLUCOSE_SERUM_OPTIONS,
      },
      {
        type: "select",
        name: "A1Cresult",
        label: "Kết quả HbA1c",
        hint: "Kết quả xét nghiệm HbA1c",
        icon: FlaskConical,
        options: A1C_OPTIONS,
      },
      {
        type: "select",
        name: "insulin",
        label: "Sử dụng Insulin",
        hint: "Thay đổi liều insulin trong đợt điều trị",
        icon: Pill,
        options: INSULIN_OPTIONS,
      },
      {
        type: "select",
        name: "change",
        label: "Thay đổi đơn thuốc",
        hint: "Có thay đổi thuốc điều trị tiểu đường không",
        icon: Pill,
        options: CHANGE_OPTIONS,
      },
      {
        type: "select",
        name: "diabetesMed",
        label: "Đang dùng thuốc tiểu đường",
        hint: "Bệnh nhân có đang dùng thuốc điều trị tiểu đường",
        icon: Pill,
        options: YES_NO_OPTIONS,
      },
    ],
  },
];

const NUMERIC_DEFAULTS: Record<string, number | ""> = {
  time_in_hospital: 0,
  num_lab_procedures: 0,
  num_procedures: 0,
  num_medications: 0,
  number_outpatient: 0,
  number_emergency: 0,
  number_inpatient: 0,
  number_diagnoses: 0,
};

const CATEGORICAL_DEFAULTS: Record<string, string> = {
  gender: "Male",
  age: "[50-60)",
  race: "Caucasian",
  admission_type_id: "1",
  admission_source_id: "7",
  discharge_disposition_id: "1",
  diag_1_group: "Diabetes",
  diag_2_group: "Other",
  diag_3_group: "Other",
  max_glu_serum: "None",
  A1Cresult: "None",
  insulin: "No",
  change: "No",
  diabetesMed: "Yes",
};

const INITIAL_FORM_STATE: FormState = {
  ...NUMERIC_DEFAULTS,
  ...CATEGORICAL_DEFAULTS,
} as FormState;

const NUMERIC_FIELD_NAMES = new Set(Object.keys(NUMERIC_DEFAULTS));

const PredictPage = () => {
  const [formData, setFormData] = useState<FormState>(INITIAL_FORM_STATE);
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (value === "") {
      setFormData((prev) => ({ ...prev, [name]: "" }));
      return;
    }

    const numericValue = Number(value);
    if (Number.isNaN(numericValue)) return;

    setFormData((prev) => ({
      ...prev,
      [name]: Math.max(0, numericValue),
    }));
  };

  const handleNumberBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (value === "") {
      setFormData((prev) => ({ ...prev, [name]: 0 }));
    }
  };

  const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    const timeInHospital = Number(formData.time_in_hospital) || 0;
    const numLabProcedures = Number(formData.num_lab_procedures) || 0;

    if (timeInHospital < 1) {
      setError("Số ngày nằm viện phải lớn hơn 0");
      return false;
    }

    if (numLabProcedures < 1) {
      setError("Số xét nghiệm phải lớn hơn 0");
      return false;
    }

    setError(null);
    return true;
  };

  const handlePredict = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);

      const payload: Record<string, unknown> = {};

      (Object.keys(formData) as FieldKey[]).forEach((key) => {
        const value = formData[key];
        payload[key] = NUMERIC_FIELD_NAMES.has(key)
          ? value === ""
            ? 0
            : value
          : value;
      });

      const response = await predictReadmission(
        payload as unknown as PredictionRequest
      );
      setResult(response);
    } catch (err) {
      console.error(err);
      setError("Không thể kết nối hệ thống. Vui lòng thử lại sau.");
    } finally {
      setLoading(false);
    }
  };

  const isHighRisk = result?.prediction === 1;
  const probability = result
    ? Math.min(100, Math.max(0, result.probability))
    : 0;

  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - probability / 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/40 to-slate-100 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-col items-center text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-600">
            Hệ thống hỗ trợ quyết định lâm sàng
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900 sm:text-4xl">
            Dự đoán nguy cơ tái nhập viện
          </h1>
          <p className="mt-2 max-w-xl text-slate-500">
            Đánh giá nguy cơ tái nhập viện trong vòng 30 ngày đối với bệnh nhân
            đái tháo đường, dựa trên dữ liệu của đợt điều trị hiện tại.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="space-y-6 lg:col-span-2">
            {FIELD_GROUPS.map((group) => (
              <section
                key={group.title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-5">
                  <h2 className="text-lg font-semibold text-slate-800">
                    {group.title}
                  </h2>
                  <p className="text-sm text-slate-500">{group.description}</p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  {group.fields.map((field) => {
                    const Icon = field.icon;
                    return (
                      <div key={field.name}>
                        <label
                          htmlFor={field.name}
                          className="mb-1.5 flex items-center gap-2 text-sm font-medium text-slate-700"
                        >
                          <Icon className="h-4 w-4 text-teal-600" />
                          {field.label}
                        </label>

                        {field.type === "number" ? (
                          <input
                            id={field.name}
                            type="number"
                            inputMode="numeric"
                            min={field.min}
                            max={field.max}
                            name={field.name}
                            value={formData[field.name]}
                            onChange={handleNumberChange}
                            onBlur={handleNumberBlur}
                            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                          />
                        ) : (
                          <select
                            id={field.name}
                            name={field.name}
                            value={formData[field.name]}
                            onChange={handleSelectChange}
                            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-2.5 text-slate-900 transition focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/30"
                          >
                            {field.options.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        )}

                        <p className="mt-1 text-xs text-slate-400">
                          {field.hint}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))}

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                {error}
              </div>
            )}

            <button
              onClick={handlePredict}
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-teal-600 py-3.5 text-base font-semibold text-white shadow-lg shadow-teal-600/20 transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:bg-teal-300 disabled:shadow-none"
            >
              {loading ? (
                <>
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                  Đang phân tích...
                </>
              ) : (
                <>
                  <ClipboardList className="h-5 w-5" />
                  Dự đoán nguy cơ
                </>
              )}
            </button>
          </div>

          <div className="lg:sticky lg:top-10">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-5 text-lg font-semibold text-slate-800">
                Kết quả đánh giá
              </h2>

              {!result ? (
                <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-slate-200 bg-slate-50 px-6 py-10 text-center">
                  <ShieldCheck className="h-9 w-9 text-slate-300" />
                  <p className="text-sm text-slate-400">
                    Nhập đầy đủ thông tin và nhấn{" "}
                    <span className="font-medium text-slate-500">
                      “Dự đoán nguy cơ”
                    </span>{" "}
                    để xem kết quả.
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="relative h-40 w-40">
                    <svg viewBox="0 0 160 160" className="h-40 w-40 -rotate-90">
                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke="#E2E8F0"
                        strokeWidth="12"
                      />
                      <circle
                        cx="80"
                        cy="80"
                        r={radius}
                        fill="none"
                        stroke={isHighRisk ? "#DC2626" : "#0D9488"}
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        strokeDashoffset={dashOffset}
                        className="transition-all duration-700 ease-out"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-slate-800">
                        {probability.toFixed(1)}%
                      </span>
                      <span className="text-xs text-slate-400">xác suất</span>
                    </div>
                  </div>

                  <div
                    className={`mt-5 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold ${
                      isHighRisk
                        ? "bg-red-100 text-red-700"
                        : "bg-emerald-100 text-emerald-700"
                    }`}
                  >
                    {isHighRisk ? (
                      <AlertTriangle className="h-4 w-4" />
                    ) : (
                      <ShieldCheck className="h-4 w-4" />
                    )}
                    {isHighRisk
                      ? "Nguy cơ tái nhập viện cao"
                      : "Nguy cơ tái nhập viện thấp"}
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-slate-500">
                    {isHighRisk
                      ? "Bệnh nhân nên được theo dõi sát sau xuất viện và cân nhắc lịch tái khám sớm."
                      : "Bệnh nhân có nguy cơ thấp, tiếp tục theo dõi và tái khám định kỳ theo lịch."}
                  </p>

                  {typeof result.threshold === "number" && (
                    <p className="mt-3 text-xs text-slate-400">
                      Ngưỡng phân loại của mô hình: {result.threshold}%
                    </p>
                  )}
                </div>
              )}
            </div>

            <p className="mt-4 px-2 text-center text-xs text-slate-400">
              Kết quả chỉ mang tính tham khảo, không thay thế chẩn đoán của bác
              sĩ.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PredictPage;
