CREATE DATABASE ReadmissionDB
GO

USE ReadmissionDB
GO

CREATE TABLE PredictionHistory
(
    Id INT IDENTITY(1,1) PRIMARY KEY,

    TimeInHospital INT,

    NumLabProcedures INT,

    NumProcedures INT,

    NumMedications INT,

    NumberOutpatient INT,

    NumberEmergency INT,

    NumberInpatient INT,

    Result NVARCHAR(50),

    Probability FLOAT,

    CreatedAt DATETIME DEFAULT GETDATE()
)


ALTER TABLE PredictionHistory ADD NumberDiagnoses INT;
 
ALTER TABLE PredictionHistory ADD Race NVARCHAR(50);
ALTER TABLE PredictionHistory ADD Gender NVARCHAR(20);
ALTER TABLE PredictionHistory ADD Age NVARCHAR(20);
 
ALTER TABLE PredictionHistory ADD AdmissionTypeId NVARCHAR(10);
ALTER TABLE PredictionHistory ADD DischargeDispositionId NVARCHAR(10);
ALTER TABLE PredictionHistory ADD AdmissionSourceId NVARCHAR(10);
 
ALTER TABLE PredictionHistory ADD Diag1Group NVARCHAR(30);
ALTER TABLE PredictionHistory ADD Diag2Group NVARCHAR(30);
ALTER TABLE PredictionHistory ADD Diag3Group NVARCHAR(30);
 
ALTER TABLE PredictionHistory ADD MaxGluSerum NVARCHAR(10);
ALTER TABLE PredictionHistory ADD A1Cresult NVARCHAR(10);
ALTER TABLE PredictionHistory ADD Insulin NVARCHAR(10);
ALTER TABLE PredictionHistory ADD Change NVARCHAR(5);
ALTER TABLE PredictionHistory ADD DiabetesMed NVARCHAR(5);
 
ALTER TABLE PredictionHistory ADD Threshold FLOAT;
GO

DELETE FROM PredictionHistory;

DBCC CHECKIDENT ('PredictionHistory', RESEED, 0);