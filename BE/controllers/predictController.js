const axios = require("axios");
const { sql, config } = require("../config/db");

// const predict = async (req, res) => {
//   try {
//     const aiResponse = await axios.post(
//       "http://127.0.0.1:5000/predict",
//       req.body
//     );

//     const result = aiResponse.data;

//     const pool = await sql.connect(config);

//     await pool
//       .request()

//       .input("TimeInHospital", sql.Int, req.body.time_in_hospital)
//       .input("NumLabProcedures", sql.Int, req.body.num_lab_procedures)
//       .input("NumProcedures", sql.Int, req.body.num_procedures)
//       .input("NumMedications", sql.Int, req.body.num_medications)
//       .input("NumberOutpatient", sql.Int, req.body.number_outpatient)
//       .input("NumberEmergency", sql.Int, req.body.number_emergency)
//       .input("NumberInpatient", sql.Int, req.body.number_inpatient)
//       .input("NumberDiagnoses", sql.Int, req.body.number_diagnoses)

//       .input("Race", sql.NVarChar, req.body.race)
//       .input("Gender", sql.NVarChar, req.body.gender)
//       .input("Age", sql.NVarChar, req.body.age)

//       .input("AdmissionTypeId", sql.NVarChar, req.body.admission_type_id)
//       .input(
//         "DischargeDispositionId",
//         sql.NVarChar,
//         req.body.discharge_disposition_id
//       )
//       .input("AdmissionSourceId", sql.NVarChar, req.body.admission_source_id)

//       .input("Diag1Group", sql.NVarChar, req.body.diag_1_group)
//       .input("Diag2Group", sql.NVarChar, req.body.diag_2_group)
//       .input("Diag3Group", sql.NVarChar, req.body.diag_3_group)

//       .input("MaxGluSerum", sql.NVarChar, req.body.max_glu_serum)
//       .input("A1Cresult", sql.NVarChar, req.body.A1Cresult)
//       .input("Insulin", sql.NVarChar, req.body.insulin)
//       .input("ChangeMed", sql.NVarChar, req.body.change)
//       .input("DiabetesMed", sql.NVarChar, req.body.diabetesMed)

//       .input(
//         "Result",
//         sql.NVarChar,
//         result.prediction === 1 ? "Có nguy cơ" : "Không nguy cơ"
//       )
//       .input("Probability", sql.Float, result.probability)
//       .input("Threshold", sql.Float, result.threshold).query(`
//         INSERT INTO PredictionHistory
//         (
//             TimeInHospital,
//             NumLabProcedures,
//             NumProcedures,
//             NumMedications,
//             NumberOutpatient,
//             NumberEmergency,
//             NumberInpatient,
//             NumberDiagnoses,
//             Race,
//             Gender,
//             Age,
//             AdmissionTypeId,
//             DischargeDispositionId,
//             AdmissionSourceId,
//             Diag1Group,
//             Diag2Group,
//             Diag3Group,
//             MaxGluSerum,
//             A1Cresult,
//             Insulin,
//             [Change],
//             DiabetesMed,
//             Result,
//             Probability,
//             Threshold
//         )
//         VALUES
//         (
//             @TimeInHospital,
//             @NumLabProcedures,
//             @NumProcedures,
//             @NumMedications,
//             @NumberOutpatient,
//             @NumberEmergency,
//             @NumberInpatient,
//             @NumberDiagnoses,
//             @Race,
//             @Gender,
//             @Age,
//             @AdmissionTypeId,
//             @DischargeDispositionId,
//             @AdmissionSourceId,
//             @Diag1Group,
//             @Diag2Group,
//             @Diag3Group,
//             @MaxGluSerum,
//             @A1Cresult,
//             @Insulin,
//             @ChangeMed,
//             @DiabetesMed,
//             @Result,
//             @Probability,
//             @Threshold
//         )
//       `);

//     res.json(result);
//   } catch (error) {
//     console.error(error);

//     res.status(500).json({
//       message: error.message,
//     });
//   }
// };

const predict = async (req, res) => {
  let result;

  try {
    const aiResponse = await axios.post(
      "http://127.0.0.1:5000/predict",
      req.body
    );
    result = aiResponse.data;
  } catch (error) {
    console.error("Lỗi khi gọi AI model:", error.message);
    return res.status(500).json({
      message: "Lỗi khi gọi AI model: " + error.message,
    });
  }

  res.json(result);

  try {
    const pool = await sql.connect(config);

    await pool
      .request()

      .input("TimeInHospital", sql.Int, req.body.time_in_hospital)
      .input("NumLabProcedures", sql.Int, req.body.num_lab_procedures)
      .input("NumProcedures", sql.Int, req.body.num_procedures)
      .input("NumMedications", sql.Int, req.body.num_medications)
      .input("NumberOutpatient", sql.Int, req.body.number_outpatient)
      .input("NumberEmergency", sql.Int, req.body.number_emergency)
      .input("NumberInpatient", sql.Int, req.body.number_inpatient)
      .input("NumberDiagnoses", sql.Int, req.body.number_diagnoses)

      .input("Race", sql.NVarChar, req.body.race)
      .input("Gender", sql.NVarChar, req.body.gender)
      .input("Age", sql.NVarChar, req.body.age)

      .input("AdmissionTypeId", sql.NVarChar, req.body.admission_type_id)
      .input(
        "DischargeDispositionId",
        sql.NVarChar,
        req.body.discharge_disposition_id
      )
      .input("AdmissionSourceId", sql.NVarChar, req.body.admission_source_id)

      .input("Diag1Group", sql.NVarChar, req.body.diag_1_group)
      .input("Diag2Group", sql.NVarChar, req.body.diag_2_group)
      .input("Diag3Group", sql.NVarChar, req.body.diag_3_group)

      .input("MaxGluSerum", sql.NVarChar, req.body.max_glu_serum)
      .input("A1Cresult", sql.NVarChar, req.body.A1Cresult)
      .input("Insulin", sql.NVarChar, req.body.insulin)
      .input("ChangeMed", sql.NVarChar, req.body.change)
      .input("DiabetesMed", sql.NVarChar, req.body.diabetesMed)

      .input(
        "Result",
        sql.NVarChar,
        result.prediction === 1 ? "Có nguy cơ" : "Không nguy cơ"
      )
      .input("Probability", sql.Float, result.probability)
      .input("Threshold", sql.Float, result.threshold).query(`
        INSERT INTO PredictionHistory
        (
            TimeInHospital,
            NumLabProcedures,
            NumProcedures,
            NumMedications,
            NumberOutpatient,
            NumberEmergency,
            NumberInpatient,
            NumberDiagnoses,
            Race,
            Gender,
            Age,
            AdmissionTypeId,
            DischargeDispositionId,
            AdmissionSourceId,
            Diag1Group,
            Diag2Group,
            Diag3Group,
            MaxGluSerum,
            A1Cresult,
            Insulin,
            [Change],
            DiabetesMed,
            Result,
            Probability,
            Threshold
        )
        VALUES
        (
            @TimeInHospital,
            @NumLabProcedures,
            @NumProcedures,
            @NumMedications,
            @NumberOutpatient,
            @NumberEmergency,
            @NumberInpatient,
            @NumberDiagnoses,
            @Race,
            @Gender,
            @Age,
            @AdmissionTypeId,
            @DischargeDispositionId,
            @AdmissionSourceId,
            @Diag1Group,
            @Diag2Group,
            @Diag3Group,
            @MaxGluSerum,
            @A1Cresult,
            @Insulin,
            @ChangeMed,
            @DiabetesMed,
            @Result,
            @Probability,
            @Threshold
        )
      `);

    console.log("Đã lưu kết quả prediction vào database.");
  } catch (dbError) {
    console.error("Không thể lưu vào database (bỏ qua):", dbError.message);
  }
};

const getHistory = async (req, res) => {
  try {
    const pool = await sql.connect(config);

    const result = await pool.request().query(`
      SELECT *
      FROM PredictionHistory
      ORDER BY Id DESC
    `);

    res.json(result.recordset);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: error.message,
    });
  }
};

module.exports = {
  predict,
  getHistory,
};
