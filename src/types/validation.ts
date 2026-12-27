export type EntityType = 'Company' | 'LLP' | 'Unrecognized';

export interface ValidationResult {
  id: number;
  input: string;
  normalized: string;
  valid: boolean;
  entityType: EntityType;
  listingStatus: 'Listed' | 'Unlisted' | 'Not encoded';
  state: string | null;
  year: number | null;
  companyType: string;
  industryCode: string | null;
  registrationNumber: string | null;
  errors: string[];
}

export type ResultFilter = 'all' | 'valid' | 'invalid';