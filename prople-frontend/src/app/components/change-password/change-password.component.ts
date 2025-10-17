import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ChangePasswordRequest } from '../../models/auth.model';

@Component({
  selector: 'app-change-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="change-password-container">
      <div class="change-password-card">
        <h2>Change Password</h2>
        
        <form [formGroup]="changePasswordForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="currentPassword">Current Password</label>
            <input
              id="currentPassword"
              type="password"
              formControlName="currentPassword"
              class="form-control"
              [class.error]="isFieldInvalid('currentPassword')"
              placeholder="Enter your current password"
            />
            <div class="error-message" *ngIf="isFieldInvalid('currentPassword')">
              Current password is required
            </div>
          </div>

          <div class="form-group">
            <label for="newPassword">New Password</label>
            <input
              id="newPassword"
              type="password"
              formControlName="newPassword"
              class="form-control"
              [class.error]="isFieldInvalid('newPassword')"
              placeholder="Enter your new password"
            />
            <div class="error-message" *ngIf="isFieldInvalid('newPassword')">
              <span *ngIf="changePasswordForm.get('newPassword')?.errors?.['required']">New password is required</span>
              <span *ngIf="changePasswordForm.get('newPassword')?.errors?.['minlength']">Password must be at least 6 characters</span>
            </div>
          </div>

          <div class="form-group">
            <label for="confirmNewPassword">Confirm New Password</label>
            <input
              id="confirmNewPassword"
              type="password"
              formControlName="confirmNewPassword"
              class="form-control"
              [class.error]="isFieldInvalid('confirmNewPassword')"
              placeholder="Confirm your new password"
            />
            <div class="error-message" *ngIf="isFieldInvalid('confirmNewPassword')">
              <span *ngIf="changePasswordForm.get('confirmNewPassword')?.errors?.['required']">Please confirm your new password</span>
              <span *ngIf="changePasswordForm.errors?.['passwordMismatch']">Passwords do not match</span>
            </div>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="changePasswordForm.invalid || loading"
            >
              {{ loading ? 'Updating Password...' : 'Update Password' }}
            </button>
            <button type="button" class="btn btn-secondary" (click)="goBack()">
              Cancel
            </button>
          </div>
        </form>

        <div class="success-alert" *ngIf="successMessage">
          {{ successMessage }}
        </div>

        <div class="error-alert" *ngIf="error">
          {{ error }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .change-password-container {
      min-height: calc(100vh - 80px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .change-password-card {
      background: white;
      padding: 40px;
      border-radius: 12px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
      width: 100%;
      max-width: 500px;
    }

    h2 {
      text-align: center;
      margin-bottom: 30px;
      color: #333;
    }

    .form-group {
      margin-bottom: 20px;
    }

    label {
      display: block;
      margin-bottom: 5px;
      font-weight: 600;
      color: #333;
    }

    .form-control {
      width: 100%;
      padding: 12px;
      border: 1px solid #ddd;
      border-radius: 6px;
      font-size: 14px;
      transition: border-color 0.2s;
    }

    .form-control:focus {
      outline: none;
      border-color: #007bff;
      box-shadow: 0 0 0 2px rgba(0,123,255,0.25);
    }

    .form-control.error {
      border-color: #dc3545;
    }

    .error-message {
      color: #dc3545;
      font-size: 12px;
      margin-top: 5px;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      margin-top: 30px;
    }

    .btn {
      padding: 12px 20px;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.2s;
      text-decoration: none;
      display: inline-block;
      text-align: center;
      flex: 1;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-primary:hover:not(:disabled) {
      background: #0056b3;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn-secondary:hover {
      background: #545b62;
    }

    .success-alert {
      background: #d4edda;
      color: #155724;
      padding: 12px;
      border-radius: 6px;
      margin-top: 20px;
      border: 1px solid #c3e6cb;
      font-size: 14px;
    }

    .error-alert {
      background: #f8d7da;
      color: #721c24;
      padding: 12px;
      border-radius: 6px;
      margin-top: 20px;
      border: 1px solid #f5c6cb;
      font-size: 14px;
    }

    @media (max-width: 600px) {
      .form-actions {
        flex-direction: column;
      }
    }
  `]
})
export class ChangePasswordComponent {
  changePasswordForm: FormGroup;
  loading = false;
  error: string | null = null;
  successMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmNewPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const newPassword = form.get('newPassword')?.value;
    const confirmNewPassword = form.get('confirmNewPassword')?.value;
    
    if (newPassword && confirmNewPassword && newPassword !== confirmNewPassword) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit() {
    if (this.changePasswordForm.valid) {
      this.loading = true;
      this.error = null;
      this.successMessage = null;

      const changePasswordData: ChangePasswordRequest = {
        currentPassword: this.changePasswordForm.value.currentPassword,
        newPassword: this.changePasswordForm.value.newPassword,
        confirmNewPassword: this.changePasswordForm.value.confirmNewPassword
      };

      this.authService.changePassword(changePasswordData).subscribe({
        next: () => {
          this.loading = false;
          this.successMessage = 'Password updated successfully!';
          this.changePasswordForm.reset();
          
          // Redirect to dashboard after 2 seconds
          setTimeout(() => {
            this.router.navigate(['/dashboard']);
          }, 2000);
        },
        error: (err) => {
          this.error = err.error?.message || 'Failed to update password. Please try again.';
          this.loading = false;
        }
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.changePasswordForm.get(fieldName);
    const formErrors = this.changePasswordForm.errors;
    
    if (fieldName === 'confirmNewPassword' && formErrors?.['passwordMismatch']) {
      return true;
    }
    
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  goBack() {
    this.router.navigate(['/dashboard']);
  }
}