import { VisitorData } from './visitor.model';
import { EmployeeData } from './employee.model';

export interface RecognizedData {
  name: string;
  gender: string;
  type: string;
  id: string;
  origin?: string;
  destination?: string;
  date: string;
  duration: string;
  url?: string;
  color: string;
  status: string;
  icon: string;
}

export interface VisitorRecognizeResponse {
  message: string;
  status: string;
  type: string;
  data: VisitorData;
  url: string;
}

export interface EmployeeRecognizeResponse {
  message: string;
  status: string;
  type: string;
  data: EmployeeData;
  url: string;
}

export interface UnknownResponse {
  message: string;
  error: string;
}
