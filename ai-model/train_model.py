"""
=====================================================
DỰ ĐOÁN NGUY CƠ TÁI NHẬP VIỆN < 30 NGÀY
Bệnh nhân đái tháo đường - Bộ dữ liệu Diabetes 130-US hospitals
Phiên bản cải tiến (v3)
=====================================================

Những điểm cải tiến so với bản v2:
1. Thêm CatBoostClassifier vào danh sách model so sánh (RandomForest,
   GradientBoosting, LogisticRegression, CatBoost)
2. Cập nhật bước feature importance để hỗ trợ cả CatBoost
3. (Giữ nguyên toàn bộ pipeline tiền xử lý + SMOTE + tuning ngưỡng của v2)

Các điểm cải tiến kế thừa từ v2:
1. Bổ sung nhiều thuộc tính quan trọng (chẩn đoán, độ tuổi, thuốc,
   xét nghiệm A1C/glucose, insulin, thay đổi đơn thuốc, ...)
2. Gom nhóm mã chẩn đoán ICD-9 (diag_1/2/3) thành các nhóm bệnh lớn
3. Mã hóa biến phân loại (One-Hot Encoding) thông qua ColumnTransformer
4. Xử lý mất cân bằng dữ liệu bằng SMOTE (không kết hợp với
   class_weight="balanced" để tránh "phạt kép" lớp đa số)
5. So sánh nhiều mô hình bằng ROC-AUC, PR-AUC thay vì chỉ accuracy
6. Tinh chỉnh ngưỡng phân loại (threshold tuning) cho TỪNG mô hình,
   chọn mô hình tốt nhất dựa trên F1 ở ngưỡng tối ưu
7. Lưu lại pipeline hoàn chỉnh (tiền xử lý + mô hình) để dùng khi suy luận

LƯU Ý CÀI ĐẶT:
    pip install catboost
"""

import warnings
warnings.filterwarnings("ignore")

import numpy as np
import pandas as pd
import joblib

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import OneHotEncoder
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer

from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.linear_model import LogisticRegression
from catboost import CatBoostClassifier

from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    average_precision_score,
    confusion_matrix,
    classification_report,
    precision_recall_curve
)

from imblearn.over_sampling import SMOTE
from imblearn.pipeline import Pipeline as ImbPipeline


# =====================================================
# 1. ĐỌC DỮ LIỆU
# =====================================================

print("Đang đọc dữ liệu...")

df = pd.read_csv("diabetic_data.csv")

print(f"Số bản ghi: {df.shape[0]}")
print(f"Số thuộc tính: {df.shape[1]}")

# Bộ dữ liệu dùng "?" để biểu diễn giá trị thiếu -> chuyển về NaN
df = df.replace("?", np.nan)


# =====================================================
# 2. LÀM SẠCH DỮ LIỆU CƠ BẢN
# =====================================================

# Loại các bản ghi bệnh nhân tử vong / chuyển hospice (không thể tái nhập viện)
# discharge_disposition_id: 11, 13, 14, 19, 20, 21 = tử vong/hospice
death_codes = [11, 13, 14, 19, 20, 21]
df = df[~df["discharge_disposition_id"].isin(death_codes)]

# Mỗi bệnh nhân chỉ giữ lại 1 lượt khám đầu tiên để tránh rò rỉ dữ liệu
# (nếu cột patient_nbr tồn tại)
if "patient_nbr" in df.columns:
    df = df.sort_values("encounter_id").drop_duplicates(
        subset="patient_nbr", keep="first"
    )

print(f"\nSố bản ghi sau khi làm sạch: {df.shape[0]}")


# =====================================================
# 3. GOM NHÓM MÃ CHẨN ĐOÁN ICD-9 (diag_1, diag_2, diag_3)
# =====================================================

def map_diagnosis(code):
    """Gom mã ICD-9 thành các nhóm bệnh lý chính."""
    if pd.isna(code):
        return "Missing"

    code = str(code)

    # Mã chẩn đoán dạng V hoặc E (chấn thương, yếu tố ngoại cảnh)
    if code.startswith("V") or code.startswith("E"):
        return "Other"

    try:
        value = float(code)
    except ValueError:
        return "Other"

    if 390 <= value <= 459 or value == 785:
        return "Circulatory"        # Bệnh tim mạch
    elif 460 <= value <= 519 or value == 786:
        return "Respiratory"        # Bệnh hô hấp
    elif 520 <= value <= 579 or value == 787:
        return "Digestive"          # Bệnh tiêu hóa
    elif int(value) == 250:
        return "Diabetes"           # Đái tháo đường
    elif 800 <= value <= 999:
        return "Injury"             # Chấn thương
    elif 710 <= value <= 739:
        return "Musculoskeletal"    # Cơ xương khớp
    elif 580 <= value <= 629 or value == 788:
        return "Genitourinary"      # Tiết niệu - sinh dục
    elif 140 <= value <= 239:
        return "Neoplasms"          # Khối u
    else:
        return "Other"


for col in ["diag_1", "diag_2", "diag_3"]:
    df[col + "_group"] = df[col].apply(map_diagnosis)


# =====================================================
# 4. CHỌN THUỘC TÍNH
# =====================================================

# Thuộc tính số (numeric)
numeric_features = [
    "time_in_hospital",
    "num_lab_procedures",
    "num_procedures",
    "num_medications",
    "number_outpatient",
    "number_emergency",
    "number_inpatient",
    "number_diagnoses",
]

# Thuộc tính phân loại (categorical)
categorical_features = [
    "race",
    "gender",
    "age",
    "admission_type_id",
    "discharge_disposition_id",
    "admission_source_id",
    "diag_1_group",
    "diag_2_group",
    "diag_3_group",
    "max_glu_serum",
    "A1Cresult",
    "insulin",
    "change",
    "diabetesMed",
]

features = numeric_features + categorical_features
X = df[features].copy()

# admission_type_id, discharge_disposition_id, admission_source_id thực chất
# là mã phân loại -> ép kiểu chuỗi để OneHotEncoder xử lý đúng
for col in ["admission_type_id", "discharge_disposition_id", "admission_source_id"]:
    X[col] = X[col].astype(str)


# =====================================================
# 5. KIỂM TRA DỮ LIỆU THIẾU
# =====================================================

print("\n===== TỶ LỆ DỮ LIỆU THIẾU (%) =====")
print((X.isnull().mean() * 100).round(2).sort_values(ascending=False))


# =====================================================
# 6. TIỀN XỬ LÝ BIẾN MỤC TIÊU
# =====================================================

df["readmitted"] = df["readmitted"].apply(lambda x: 1 if x == "<30" else 0)
y = df["readmitted"]

print("\n===== PHÂN BỐ NHÃN =====")
print(y.value_counts())
print(y.value_counts(normalize=True).round(4))


# =====================================================
# 7. CHIA DỮ LIỆU
# =====================================================

X_train, X_test, y_train, y_test = train_test_split(
    X, y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

print("\n===== CHIA DỮ LIỆU =====")
print("Train:", len(X_train))
print("Test :", len(X_test))


# =====================================================
# 8. PIPELINE TIỀN XỬ LÝ
# =====================================================

# Với numeric: chỉ cần điền giá trị thiếu (nếu có) - dùng median
numeric_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="median"))
])

categorical_transformer = Pipeline(steps=[
    ("imputer", SimpleImputer(strategy="most_frequent")),
    ("onehot", OneHotEncoder(handle_unknown="ignore", sparse_output=False))
])

preprocessor = ColumnTransformer(transformers=[
    ("num", numeric_transformer, numeric_features),
    ("cat", categorical_transformer, categorical_features),
])


# =====================================================
# 9. ĐỊNH NGHĨA CÁC MÔ HÌNH ĐỂ SO SÁNH
# =====================================================

models = {
    "RandomForest": RandomForestClassifier(
        n_estimators=300,
        max_depth=12,
        min_samples_leaf=5,
        random_state=42,
        n_jobs=-1
    ),
    "GradientBoosting": GradientBoostingClassifier(
        n_estimators=200,
        max_depth=3,
        learning_rate=0.05,
        random_state=42
    ),
    "LogisticRegression": LogisticRegression(
        max_iter=2000,
        random_state=42
    ),
    "CatBoost": CatBoostClassifier(
        iterations=300,
        depth=6,
        learning_rate=0.05,
        random_seed=42,
        verbose=False
    ),
}

# LƯU Ý: KHÔNG dùng class_weight="balanced" cùng với SMOTE.
# SMOTE đã cân bằng tập train (oversample lớp 1) bằng cách sinh thêm
# mẫu tổng hợp. Nếu cộng thêm class_weight="balanced", mô hình bị
# "phạt kép" lớp 0 -> với các mô hình dạng cây, điều này có thể khiến
# hầu hết xác suất dự đoán lớp 1 bị đẩy xuống dưới 0.5, làm recall = 0
# ở ngưỡng mặc định dù ROC-AUC vẫn ổn. Chỉ nên chọn MỘT trong hai
# cơ chế cân bằng (ở đây ta chọn SMOTE).
#
# LƯU Ý VỀ CATBOOST: vì pipeline đã OneHotEncode toàn bộ biến categorical
# trước khi vào model, CatBoost ở đây chạy trên dữ liệu dạng số (dense)
# giống các model khác, KHÔNG khai báo cat_features riêng. Điều này giúp
# so sánh công bằng giữa 4 model trên cùng một pipeline tiền xử lý.


# =====================================================
# 10. HUẤN LUYỆN & SO SÁNH CÁC MÔ HÌNH (KÈM SMOTE)
# =====================================================

results = []
fitted_pipelines = {}
proba_store = {}
threshold_store = {}

for name, model in models.items():
    print(f"\n===== Đang huấn luyện: {name} =====")

    pipeline = ImbPipeline(steps=[
        ("preprocessor", preprocessor),
        ("smote", SMOTE(random_state=42)),
        ("model", model),
    ])

    pipeline.fit(X_train, y_train)
    fitted_pipelines[name] = pipeline

    y_proba = pipeline.predict_proba(X_test)[:, 1]
    proba_store[name] = y_proba

    # ----- Đánh giá ở ngưỡng mặc định 0.5 -----
    y_pred = (y_proba >= 0.5).astype(int)

    acc = accuracy_score(y_test, y_pred)
    prec = precision_score(y_test, y_pred, zero_division=0)
    rec = recall_score(y_test, y_pred, zero_division=0)
    f1 = f1_score(y_test, y_pred, zero_division=0)
    roc_auc = roc_auc_score(y_test, y_proba)
    pr_auc = average_precision_score(y_test, y_proba)

    # ----- Tìm ngưỡng tối ưu theo F1 -----
    precisions, recalls, thresholds = precision_recall_curve(y_test, y_proba)
    f1_curve = 2 * (precisions * recalls) / (precisions + recalls + 1e-9)
    best_idx = np.argmax(f1_curve)
    best_thr = thresholds[best_idx] if best_idx < len(thresholds) else 0.5
    threshold_store[name] = best_thr

    y_pred_tuned = (y_proba >= best_thr).astype(int)
    prec_t = precision_score(y_test, y_pred_tuned, zero_division=0)
    rec_t = recall_score(y_test, y_pred_tuned, zero_division=0)
    f1_t = f1_score(y_test, y_pred_tuned, zero_division=0)
    acc_t = accuracy_score(y_test, y_pred_tuned)

    results.append({
        "Model": name,
        "ROC_AUC": roc_auc,
        "PR_AUC": pr_auc,
        "Acc@0.5": acc,
        "Prec@0.5": prec,
        "Recall@0.5": rec,
        "F1@0.5": f1,
        "Threshold*": best_thr,
        "Acc*": acc_t,
        "Prec*": prec_t,
        "Recall*": rec_t,
        "F1*": f1_t,
    })

    print(f"ROC-AUC      : {roc_auc:.4f}")
    print(f"PR-AUC       : {pr_auc:.4f}")
    print(f"-- Ngưỡng 0.5 --   Acc: {acc:.4f}  Prec: {prec:.4f}  Recall: {rec:.4f}  F1: {f1:.4f}")
    print(f"-- Ngưỡng {best_thr:.3f} --  Acc: {acc_t:.4f}  Prec: {prec_t:.4f}  Recall: {rec_t:.4f}  F1: {f1_t:.4f}")


# =====================================================
# 11. BẢNG SO SÁNH KẾT QUẢ
# =====================================================

results_df = pd.DataFrame(results).sort_values(by="F1*", ascending=False)

print("\n===== BẢNG SO SÁNH CÁC MÔ HÌNH =====")
print("(Cột có dấu * là kết quả đã áp dụng ngưỡng tối ưu theo F1)")
print(results_df.round(4).to_string(index=False))

best_model_name = results_df.iloc[0]["Model"]
best_pipeline = fitted_pipelines[best_model_name]
best_threshold = threshold_store[best_model_name]
y_proba_best = proba_store[best_model_name]

print(f"\n>>> Mô hình tốt nhất theo F1 (ở ngưỡng tối ưu): {best_model_name}")


# =====================================================
# 12. CHI TIẾT MÔ HÌNH TỐT NHẤT: NGƯỠNG MẶC ĐỊNH vs NGƯỠNG TỐI ƯU
# =====================================================

print("\n===== CHI TIẾT MÔ HÌNH TỐT NHẤT =====")
print(f"Ngưỡng tối ưu (theo F1): {best_threshold:.3f}")

y_pred_default = (y_proba_best >= 0.5).astype(int)
y_pred_tuned = (y_proba_best >= best_threshold).astype(int)

print("\n----- Kết quả với ngưỡng mặc định 0.5 -----")
print(classification_report(y_test, y_pred_default, zero_division=0))

print(f"\n----- Kết quả với ngưỡng tối ưu {best_threshold:.3f} -----")
print(classification_report(y_test, y_pred_tuned, zero_division=0))

print("\n----- Confusion Matrix (ngưỡng tối ưu) -----")
print(confusion_matrix(y_test, y_pred_tuned))


# =====================================================
# 13. ĐỘ QUAN TRỌNG THUỘC TÍNH (chỉ áp dụng với mô hình dạng cây/boosting)
# =====================================================

if best_model_name in ["RandomForest", "GradientBoosting", "CatBoost"]:
    print("\n===== TOP 15 FEATURE IMPORTANCE =====")

    ohe = best_pipeline.named_steps["preprocessor"].named_transformers_["cat"].named_steps["onehot"]
    cat_feature_names = ohe.get_feature_names_out(categorical_features)
    all_feature_names = np.concatenate([numeric_features, cat_feature_names])

    importances = best_pipeline.named_steps["model"].feature_importances_

    importance_df = pd.DataFrame({
        "Feature": all_feature_names,
        "Importance": importances
    }).sort_values(by="Importance", ascending=False)

    print(importance_df.head(15).to_string(index=False))


# =====================================================
# 14. LƯU MÔ HÌNH (PIPELINE HOÀN CHỈNH)
# =====================================================

joblib.dump(best_pipeline, "model.pkl")
joblib.dump(best_threshold, "best_threshold.pkl")

print(f"\nĐã lưu mô hình tốt nhất ({best_model_name}) vào model.pkl")
print(f"Đã lưu ngưỡng phân loại tối ưu vào best_threshold.pkl")