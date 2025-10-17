import { Role } from './auth.model';

export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
  createdAt: string;
  programs: ProgramSummary[];
  coachedPrograms: ProgramSummary[];
}

export interface CreatePersonRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: Role;
}

export interface UpdatePersonRequest {
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

export interface ProgramSummary {
  id: string;
  name: string;
  startDate: string;
  endDate?: string;
}