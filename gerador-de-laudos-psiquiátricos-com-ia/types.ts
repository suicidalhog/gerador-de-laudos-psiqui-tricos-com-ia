
export interface ReportData {
  patientName: string;
  patientDob: string;
  patientCpf: string;
  requester: string;
  history: string;
  examination: string;
  supplementaryExams: string;
  diagnosis: string;
  cid10: string;
  prognosis: string;
  treatment: string;
  conclusion: string;
  doctorName: string;
  crm: string;
  city: string;
  date: string;
}

export interface Attachment {
  file: File;
  previewUrl: string;
}

export enum AppView {
  GENERATOR = 'GENERATOR',
  ANONYMIZER = 'ANONYMIZER',
}
