export interface NewVisitor {
  name: string;
  email: string;
  phoneNumber: string;
  gender: string;
  address: string;
  originId?: string | number;
  destinationId: string;
  startDate: string;
  endDate: string;
  visitReason: string;
}

export interface Otp {
  email: string;
  otpCode: string;
}

export interface VisitorResponse {
  message: string;
  status: string;
  company: string;
  data: VisitorData[];
}

export interface VisitorData {
  id: string;
  name: string;
  email: string;
  phoneNumber: string;
  gender: string;
  address: string;
  startDate: string;
  endDate: string;
  visitReason: string;
  visitNumber: string;
  originId: string;
  destinationId: string;
  statusId: number;
  photoPath: string;
  createdAt: string;
  updatedAt: string;
  origin: { companyName: string };
  destination: { companyName: string };
  status: { statusName: string };
}

export interface VisitorStatus {
  id: string;
  statusId: number;
}

export interface StatusId {
  id: number;
  statusName: string;
  statusId: number;
}

export interface VisitorProfile {
  message: string;
  data: VisitorData;
  url: string;
}

export interface TrackingVisit {
  message: string;
  status: string;
  data: {
    id: string;
    name: string;
    email: string;
    phoneNumber: string;
    gender: string;
    address: string;
    startDate: string;
    endDate: string;
    visitReason: string;
    visitNumber: string;
    originId: string;
    destinationId: string;
    statusId: number;
    photoPath: string;
    createdAt: string;
    updatedAt: string;
    origin: { companyName: string };
    destination: { companyName: string };
    status: { statusName: string };
  };
  url: string;
  tracking: TrackingEntry[];
}

export interface TrackingEntry {
  visitorId: string;
  visitNumber: string;
  statusFrom: number;
  statusTo: number;
  updatedAt: string;
  from: { statusName: string };
  to: { statusName: string };
}
