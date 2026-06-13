from flask import Flask, request, jsonify
import joblib
import pandas as pd
import numpy as np

app = Flask(__name__)

# Pipeline đầy đủ: ColumnTransformer (impute + one-hot) -> SMOTE (bị bỏ qua khi predict) -> model
model = joblib.load("model.pkl")

# Ngưỡng phân loại tối ưu đã tìm được khi train (vd: 0.183)
best_threshold = joblib.load("best_threshold.pkl")

# PHẢI khớp chính xác với danh sách dùng khi train (train_model_v2.py)
NUMERIC_FEATURES = [
    "time_in_hospital",
    "num_lab_procedures",
    "num_procedures",
    "num_medications",
    "number_outpatient",
    "number_emergency",
    "number_inpatient",
    "number_diagnoses",
]

CATEGORICAL_FEATURES = [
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

ALL_FEATURES = NUMERIC_FEATURES + CATEGORICAL_FEATURES


@app.route("/predict", methods=["POST"])
def predict():
    data = request.json or {}

    row = {}

    # Cột số: ép kiểu float, thiếu thì để NaN (SimpleImputer median sẽ xử lý)
    for f in NUMERIC_FEATURES:
        value = data.get(f, None)
        row[f] = float(value) if value not in (None, "") else np.nan

    # Cột phân loại: ép về string, thiếu/rỗng -> NaN (SimpleImputer most_frequent sẽ xử lý)
    for f in CATEGORICAL_FEATURES:
        value = data.get(f, None)
        row[f] = str(value) if value not in (None, "") else np.nan

    X = pd.DataFrame([row], columns=ALL_FEATURES)

    proba = float(model.predict_proba(X)[0][1])
    prediction = int(proba >= best_threshold)

    return jsonify({
        "prediction": prediction,
        "probability": round(proba * 100, 2),
        "threshold": round(float(best_threshold) * 100, 2),
    })


if __name__ == "__main__":
    app.run(port=5000)