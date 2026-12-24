import type {Catalog} from './catalog.mjs';
import type {ZodType} from 'zod';
export interface SubmissionInput {creator:string;email:string;work:string;url:string;description:string;website:string}
export const submissionSchema:ZodType<SubmissionInput>;
export const catalogSchema:ZodType<Catalog>;
export function validateCatalog(input:unknown):Catalog;
export function publicCatalog(input:Catalog):Catalog;
