export interface ImportTarget {
  /** Stable field key used in imported records. */
  key: string;
  /** Label shown in the mapping select and review table. */
  label: string;
  /** Required fields block review until mapped and must be present per row. */
  required?: boolean;
  /** Header names that match this field with full confidence. */
  exact?: string[];
  /** Weaker header names, strongest first; confidence drops down the list. */
  synonyms?: string[];
  /** Return an error message for a bad value, or null when valid. */
  validate?: (value: string) => string | null;
  /** Return a safe cleaned value when one exists, else null. Powers auto fix. */
  fix?: (value: string) => string | null;
  /** Score 0-100 for how much the column values look like this field. */
  sniff?: (values: string[]) => number;
}

export type ImportRecord = Record<string, string>;

export interface ImportResult {
  created: number;
  updated: number;
  skipped: number;
}

export interface ImportWizardProps {
  /** Fields to map to. Defaults to the contact fields. */
  targets?: ImportTarget[];
  /** Emails that already exist; matching rows count as updates. */
  existingEmails?: Set<string>;
  /** Imports one batch. Defaults to a simulation. */
  onImportBatch?: (records: ImportRecord[]) => void | Promise<void>;
  /** Called once every batch is done. */
  onComplete?: (result: ImportResult) => void;
  /** Rows per batch. */
  batchSize?: number;
  /** Singular and plural names used in copy. */
  noun?: [string, string];
  className?: string;
}

export interface ParsedFile {
  name: string;
  size: number;
  headers: string[];
  rows: string[][];
}

/** Per source column: target key (null = do not import) and confidence. */
export interface ColumnMapping {
  targetKey: string | null;
  confidence: number;
  resolved: boolean;
}
