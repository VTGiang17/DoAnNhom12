export interface PredictionRequest {

  time_in_hospital: number;
  num_lab_procedures: number;
  num_procedures: number;
  num_medications: number;
  number_outpatient: number;
  number_emergency: number;
  number_inpatient: number;
  number_diagnoses: number;


  race: string;
  gender: string;
  age: string;                
  admission_type_id: string;   
  discharge_disposition_id: string; 
  admission_source_id: string; 
  diag_1_group: string;
  diag_2_group: string;
  diag_3_group: string;
  max_glu_serum: string;      
  A1Cresult: string;          
  insulin: string;             
  change: string;              
  diabetesMed: string;         
}

export interface PredictionResponse {
  prediction: number;
  probability: number;
  threshold: number;
}