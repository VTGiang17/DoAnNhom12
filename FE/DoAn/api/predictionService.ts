import axios from "axios";
import type {
  PredictionRequest,
  PredictionResponse,
} from "../types/prediction";

// const API_URL = "http://localhost:3000/api/predict";

export const predictReadmission = async (
  data: PredictionRequest
): Promise<PredictionResponse> => {
  const response = await axios.post("http://localhost:3000/api/predict", data);

  return response.data;
};

export const getHistory = async () => {
  const response = await axios.get("http://localhost:3000/api/predict/history");

  return response.data;
};
