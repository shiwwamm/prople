import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse, RegisterRequest, AuthState, UserInfo, Role, ChangePasswordRequest } from '../models/auth.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly baseUrl = 'http://localhost:5128/api/auth';
  private readonly TOKEN_KEY = 'prople_token';
  private readonly USER_KEY = 'prople_user';

  private authStateSubject = new BehaviorSubject<AuthState>({
    isAuthenticated: false,
    user: null,
    token: null
  });

  public authState$ = this.authStateSubject.asObservable();

  constructor(private http: HttpClient) {
    this.loadAuthState();
  }

  private loadAuthState(): void {
    const token = localStorage.getItem(this.TOKEN_KEY);
    const userStr = localStorage.getItem(this.USER_KEY);
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.authStateSubject.next({
          isAuthenticated: true,
          user,
          token
        });
      } catch (error) {
        this.clearAuthState();
      }
    }
  }

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/login`, request)
      .pipe(
        tap(response => this.setAuthState(response))
      );
  }

  register(request: RegisterRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.baseUrl}/register`, request)
      .pipe(
        tap(response => this.setAuthState(response))
      );
  }

  logout(): void {
    this.clearAuthState();
  }

  private setAuthState(response: LoginResponse): void {
    localStorage.setItem(this.TOKEN_KEY, response.token);
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    
    this.authStateSubject.next({
      isAuthenticated: true,
      user: response.user,
      token: response.token
    });
  }

  private clearAuthState(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    
    this.authStateSubject.next({
      isAuthenticated: false,
      user: null,
      token: null
    });
  }

  getToken(): string | null {
    return this.authStateSubject.value.token;
  }

  getCurrentUser(): UserInfo | null {
    return this.authStateSubject.value.user;
  }

  isAuthenticated(): boolean {
    return this.authStateSubject.value.isAuthenticated;
  }

  hasRole(role: Role): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  isAdmin(): boolean {
    return this.hasRole(Role.Admin);
  }

  isCoach(): boolean {
    return this.hasRole(Role.Coach);
  }

  isMember(): boolean {
    return this.hasRole(Role.Member);
  }

  canManagePrograms(): boolean {
    return this.isAdmin();
  }

  canManagePeople(): boolean {
    return this.isAdmin();
  }

  changePassword(request: ChangePasswordRequest): Observable<any> {
    return this.http.put(`${this.baseUrl}/change-password`, request);
  }
}