import type { Study, StudyDraft, ValidationStatus } from "./types";

const KEY = "hermes-studies-v1";
const LEGACY_KEY = "mercurio360-studies-v1";

export function loadStudies(): Study[] {
  if (typeof window === "undefined") return [];
  try {
    const value = JSON.parse(localStorage.getItem(KEY) ?? localStorage.getItem(LEGACY_KEY) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function createStudy(draft: StudyDraft): Study {
  return {
    ...draft,
    id: crypto.randomUUID(),
    status: "pending",
    createdAt: new Date().toISOString(),
  };
}

export function saveStudies(studies: Study[]) {
  localStorage.setItem(KEY, JSON.stringify(studies));
}

export function updateStatus(studies: Study[], id: string, status: ValidationStatus) {
  return studies.map((study) => (study.id === id ? { ...study, status } : study));
}
