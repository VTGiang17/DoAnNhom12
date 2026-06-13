export const RACE_LABELS: Record<string, string> = {
  Caucasian: "Da trắng (Caucasian)",
  AfricanAmerican: "Da đen / Mỹ gốc Phi",
  Hispanic: "Gốc Tây Ban Nha",
  Asian: "Châu Á",
  Other: "Khác",
};

export const GENDER_LABELS: Record<string, string> = {
  Male: "Nam",
  Female: "Nữ",
};

export const AGE_LABELS: Record<string, string> = {
  "[0-10)": "0 - 10 tuổi",
  "[10-20)": "10 - 20 tuổi",
  "[20-30)": "20 - 30 tuổi",
  "[30-40)": "30 - 40 tuổi",
  "[40-50)": "40 - 50 tuổi",
  "[50-60)": "50 - 60 tuổi",
  "[60-70)": "60 - 70 tuổi",
  "[70-80)": "70 - 80 tuổi",
  "[80-90)": "80 - 90 tuổi",
  "[90-100)": "90 - 100 tuổi",
};

export const ADMISSION_TYPE_LABELS: Record<string, string> = {
  "1": "Cấp cứu (Emergency)",
  "2": "Khẩn cấp (Urgent)",
  "3": "Theo lịch hẹn (Elective)",
  "4": "Trẻ sơ sinh (Newborn)",
  "7": "Trung tâm chấn thương (Trauma Center)",
  "5": "Không xác định",
};

export const DISCHARGE_DISPOSITION_LABELS: Record<string, string> = {
  "1": "Xuất viện về nhà",
  "6": "Về nhà có dịch vụ chăm sóc tại nhà",
  "3": "Chuyển đến cơ sở điều dưỡng (SNF)",
  "2": "Chuyển đến bệnh viện khác (ngắn hạn)",
  "5": "Chuyển đến cơ sở chăm sóc nội trú khác",
  "4": "Chuyển đến cơ sở chăm sóc trung gian (ICF)",
  "22": "Chuyển đến cơ sở phục hồi chức năng",
  "25": "Không xác định",
};

export const ADMISSION_SOURCE_LABELS: Record<string, string> = {
  "7": "Khoa cấp cứu (Emergency Room)",
  "1": "Bác sĩ giới thiệu (Physician Referral)",
  "2": "Phòng khám giới thiệu (Clinic Referral)",
  "4": "Chuyển viện từ bệnh viện khác",
  "5": "Chuyển từ cơ sở điều dưỡng (SNF)",
  "6": "Chuyển từ cơ sở y tế khác",
  "3": "Giới thiệu từ HMO",
  "17": "Không xác định",
};

export const DIAG_GROUP_LABELS: Record<string, string> = {
  Circulatory: "Tim mạch",
  Respiratory: "Hô hấp",
  Digestive: "Tiêu hóa",
  Diabetes: "Đái tháo đường",
  Genitourinary: "Tiết niệu - sinh dục",
  Musculoskeletal: "Cơ xương khớp",
  Injury: "Chấn thương",
  Neoplasms: "Khối u",
  Other: "Khác",
  Missing: "Không có",
};

export const GLUCOSE_SERUM_LABELS: Record<string, string> = {
  None: "Không xét nghiệm",
  Norm: "Bình thường",
  ">200": "Trên 200 mg/dL",
  ">300": "Trên 300 mg/dL",
};

export const A1C_LABELS: Record<string, string> = {
  None: "Không xét nghiệm",
  Norm: "Bình thường",
  ">7": "Trên 7%",
  ">8": "Trên 8%",
};

export const INSULIN_LABELS: Record<string, string> = {
  No: "Không dùng",
  Steady: "Giữ liều ổn định",
  Up: "Tăng liều",
  Down: "Giảm liều",
};

export const CHANGE_LABELS: Record<string, string> = {
  No: "Không thay đổi đơn thuốc",
  Ch: "Có thay đổi đơn thuốc",
};

export const YES_NO_LABELS: Record<string, string> = {
  Yes: "Có",
  No: "Không",
};

export function translate(
  map: Record<string, string>,
  value?: string | null
): string {
  if (value === null || value === undefined || value === "") return "—";
  return map[value] ?? value;
}
