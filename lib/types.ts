export type ValidationStatus = "pending" | "validated" | "rejected";

export type Study = {
  id: string;
  title: string;
  authors: string;
  institution: string;
  locality: string;
  basin: string;
  startYear: number;
  endYear: number;
  matrix: string;
  species: string;
  result: string;
  unit: string;
  methodology: string;
  sourceUrl: string;
  latitude: number | null;
  longitude: number | null;
  status: ValidationStatus;
  createdAt: string;
};

export type StudyDraft = Omit<Study, "id" | "status" | "createdAt">;
