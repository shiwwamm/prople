export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: UserInfo;
}

export interface UserInfo {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  role: Role;
}

export enum Role {
  Admin = 0,
  Member = 1,
  Coach = 2
}

export const RoleLabels = {
  [Role.Admin]: 'Admin',
  [Role.Member]: 'Member',
  [Role.Coach]: 'Coach'
};

export interface AuthState {
  isAuthenticated: boolean;
  user: UserInfo | null;
  token: string | null;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}