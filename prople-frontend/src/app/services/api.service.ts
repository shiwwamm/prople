import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Person, CreatePersonRequest, UpdatePersonRequest } from '../models/person.model';
import { Program, CreateProgramRequest, UpdateProgramRequest } from '../models/program.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = 'http://localhost:5128/api';

  constructor(private http: HttpClient) {}

  // People endpoints
  getPeople(): Observable<Person[]> {
    return this.http.get<Person[]>(`${this.baseUrl}/people`);
  }

  getPerson(id: string): Observable<Person> {
    return this.http.get<Person>(`${this.baseUrl}/people/${id}`);
  }

  createPerson(person: CreatePersonRequest): Observable<Person> {
    return this.http.post<Person>(`${this.baseUrl}/people`, person);
  }

  updatePerson(id: string, person: UpdatePersonRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/people/${id}`, { ...person, id });
  }

  deletePerson(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/people/${id}`);
  }

  assignPersonToProgram(personId: string, programId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/people/${personId}/programs/${programId}`, {});
  }

  removePersonFromProgram(personId: string, programId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/people/${personId}/programs/${programId}`);
  }

  updatePersonRole(personId: string, role: number): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/people/${personId}/role`, { role });
  }

  // Programs endpoints
  getPrograms(): Observable<Program[]> {
    return this.http.get<Program[]>(`${this.baseUrl}/programs`);
  }

  getProgram(id: string): Observable<Program> {
    return this.http.get<Program>(`${this.baseUrl}/programs/${id}`);
  }

  createProgram(program: CreateProgramRequest): Observable<Program> {
    return this.http.post<Program>(`${this.baseUrl}/programs`, program);
  }

  updateProgram(id: string, program: UpdateProgramRequest): Observable<void> {
    return this.http.put<void>(`${this.baseUrl}/programs/${id}`, { ...program, id });
  }

  deleteProgram(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/programs/${id}`);
  }

  assignProgramToPerson(programId: string, personId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/programs/${programId}/people/${personId}`, {});
  }

  removeProgramFromPerson(programId: string, personId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/programs/${programId}/people/${personId}`);
  }

  assignCoachToProgram(programId: string, coachId: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/programs/${programId}/assign-coach/${coachId}`, {});
  }

  removeCoachFromProgram(programId: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/programs/${programId}/remove-coach`);
  }
}