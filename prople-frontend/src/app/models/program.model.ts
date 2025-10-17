export interface Program {
  id: string;
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  coachId?: string;
  coach?: PersonSummary;
  people: PersonSummary[];
}

export interface CreateProgramRequest {
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
  coachId?: string;
}

export interface UpdateProgramRequest {
  name: string;
  description: string;
  startDate: string;
  endDate?: string;
}

export interface PersonSummary {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: number;
}