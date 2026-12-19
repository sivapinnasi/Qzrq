import type {
  CircuitRevision,
  ResearchExperiment,
  ResearchProject,
} from "./research-workspace.ts";

export type ResearchNote = {
  id: string;
  targetId: string;
  author: string;
  content: string;
  createdAt: string;
};

export type ResearchProjectArchive = {
  schemaVersion: "1.0.0";
  exportedAt: string;
  project: ResearchProject;
  revisions: CircuitRevision[];
  experiments: ResearchExperiment[];
  notes: ResearchNote[];
};

export function exportProjectArchive(
  project: ResearchProject,
  revisions: CircuitRevision[],
  experiments: ResearchExperiment[],
  notes: ResearchNote[] = [],
): ResearchProjectArchive {
  return {
    schemaVersion: "1.0.0",
    exportedAt: new Date().toISOString(),
    project: { ...project },
    revisions: revisions.map((r) => ({ ...r })),
    experiments: experiments.map((e) => ({ ...e })),
    notes: notes.map((n) => ({ ...n })),
  };
}

export function validateProjectArchive(archive: unknown): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  if (!archive || typeof archive !== "object") {
    return { valid: false, errors: ["Archive must be a JSON object."] };
  }
  const rec = archive as Partial<ResearchProjectArchive>;
  if (rec.schemaVersion !== "1.0.0") {
    errors.push(`Unsupported archive schemaVersion: ${String(rec.schemaVersion)}`);
  }
  if (!rec.project?.id || !rec.project?.name) {
    errors.push("Missing project.id or project.name.");
  }
  if (!Array.isArray(rec.revisions)) {
    errors.push("Missing revisions array.");
  }
  if (!Array.isArray(rec.experiments)) {
    errors.push("Missing experiments array.");
  }
  return { valid: errors.length === 0, errors };
}

export function previewProjectArchive(archive: unknown): {
  valid: boolean;
  errors: string[];
  projectName: string | null;
  revisionCount: number;
  experimentCount: number;
} {
  const validation = validateProjectArchive(archive);
  if (!validation.valid) {
    return {
      valid: false,
      errors: validation.errors,
      projectName: null,
      revisionCount: 0,
      experimentCount: 0,
    };
  }
  const rec = archive as ResearchProjectArchive;
  return {
    valid: true,
    errors: [],
    projectName: rec.project.name,
    revisionCount: rec.revisions.length,
    experimentCount: rec.experiments.length,
  };
}

export function importProjectArchive(
  archive: unknown,
  existingProjectIds: Set<string>,
): { success: boolean; errors: string[]; archive: ResearchProjectArchive | null } {
  const validation = validateProjectArchive(archive);
  if (!validation.valid) {
    return { success: false, errors: validation.errors, archive: null };
  }
  const rec = archive as ResearchProjectArchive;
  if (existingProjectIds.has(rec.project.id)) {
    return {
      success: false,
      errors: [`Duplicate project ID: ${rec.project.id}`],
      archive: null,
    };
  }
  return { success: true, errors: [], archive: rec };
}
