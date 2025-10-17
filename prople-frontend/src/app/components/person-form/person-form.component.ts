import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CreatePersonRequest, UpdatePersonRequest } from '../../models/person.model';
import { Role, RoleLabels } from '../../models/auth.model';

@Component({
  selector: 'app-person-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>{{ isEditMode ? 'Edit Person' : 'Create New Person' }}</h2>
        <button class="btn btn-secondary" (click)="goBack()">Back to People</button>
      </div>

      <div class="form-container">
        <form [formGroup]="personForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="firstName">First Name *</label>
            <input
              id="firstName"
              type="text"
              formControlName="firstName"
              class="form-control"
              [class.error]="isFieldInvalid('firstName')"
            />
            <div class="error-message" *ngIf="isFieldInvalid('firstName')">
              First name is required
            </div>
          </div>

          <div class="form-group">
            <label for="lastName">Last Name *</label>
            <input
              id="lastName"
              type="text"
              formControlName="lastName"
              class="form-control"
              [class.error]="isFieldInvalid('lastName')"
            />
            <div class="error-message" *ngIf="isFieldInvalid('lastName')">
              Last name is required
            </div>
          </div>

          <div class="form-group">
            <label for="email">Email *</label>
            <input
              id="email"
              type="email"
              formControlName="email"
              class="form-control"
              [class.error]="isFieldInvalid('email')"
            />
            <div class="error-message" *ngIf="isFieldInvalid('email')">
              <span *ngIf="personForm.get('email')?.errors?.['required']">Email is required</span>
              <span *ngIf="personForm.get('email')?.errors?.['email']">Please enter a valid email</span>
            </div>
          </div>

          <div class="form-group" *ngIf="!isEditMode">
            <label for="password">Password *</label>
            <input
              id="password"
              type="password"
              formControlName="password"
              class="form-control"
              [class.error]="isFieldInvalid('password')"
              placeholder="Enter password"
            />
            <div class="error-message" *ngIf="isFieldInvalid('password')">
              <span *ngIf="personForm.get('password')?.errors?.['required']">Password is required</span>
              <span *ngIf="personForm.get('password')?.errors?.['minlength']">Password must be at least 6 characters</span>
            </div>
          </div>

          <div class="form-group">
            <label for="role">Role *</label>
            <select
              id="role"
              formControlName="role"
              class="form-control"
              [class.error]="isFieldInvalid('role')"
            >
              <option value="">Select a role</option>
              <option [value]="roleKey" *ngFor="let roleKey of roleKeys">
                {{ getRoleLabel(+roleKey) }}
              </option>
            </select>
            <div class="error-message" *ngIf="isFieldInvalid('role')">
              Role is required
            </div>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="personForm.invalid || loading"
            >
              {{ loading ? 'Saving...' : (isEditMode ? 'Update Person' : 'Create Person') }}
            </button>
            <button type="button" class="btn btn-secondary" (click)="goBack()">
              Cancel
            </button>
          </div>
        </form>

        <div class="error-alert" *ngIf="error">
          {{ error }}
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 600px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .form-container {
      background: white;
      padding: 30px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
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
      padding: 10px;
      border: 1px solid #ddd;
      border-radius: 4px;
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
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: opacity 0.2s;
    }

    .btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn:hover:not(:disabled) {
      opacity: 0.9;
    }

    .error-alert {
      background: #f8d7da;
      color: #721c24;
      padding: 15px;
      border-radius: 4px;
      margin-top: 20px;
      border: 1px solid #f5c6cb;
    }
  `]
})
export class PersonFormComponent implements OnInit {
  personForm: FormGroup;
  isEditMode = false;
  personId: string | null = null;
  loading = false;
  error: string | null = null;
  roleKeys = Object.keys(Role).filter(key => !isNaN(Number(key)));

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.personForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', this.isEditMode ? [] : [Validators.required, Validators.minLength(6)]],
      role: ['', Validators.required]
    });
  }

  ngOnInit() {
    this.personId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.personId;

    if (this.isEditMode && this.personId) {
      this.loadPerson(this.personId);
    }
  }

  loadPerson(id: string) {
    this.loading = true;
    this.apiService.getPerson(id).subscribe({
      next: (person) => {
        this.personForm.patchValue({
          firstName: person.firstName,
          lastName: person.lastName,
          email: person.email,
          role: person.role.toString()
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load person data';
        this.loading = false;
        console.error('Error loading person:', err);
      }
    });
  }

  onSubmit() {
    if (this.personForm.valid) {
      this.loading = true;
      this.error = null;

      const formValue = this.personForm.value;
      const personData = this.isEditMode ? {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        role: +formValue.role
      } : {
        firstName: formValue.firstName,
        lastName: formValue.lastName,
        email: formValue.email,
        password: formValue.password,
        role: +formValue.role
      };

      if (this.isEditMode && this.personId) {
        this.apiService.updatePerson(this.personId, personData as UpdatePersonRequest).subscribe({
          next: () => {
            this.router.navigate(['/people']);
          },
          error: (err) => {
            this.error = 'Failed to save person. Please try again.';
            this.loading = false;
            console.error('Error saving person:', err);
          }
        });
      } else {
        this.apiService.createPerson(personData as CreatePersonRequest).subscribe({
          next: () => {
            this.router.navigate(['/people']);
          },
          error: (err) => {
            this.error = 'Failed to save person. Please try again.';
            this.loading = false;
            console.error('Error saving person:', err);
          }
        });
      }
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.personForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getRoleLabel(role: number): string {
    return RoleLabels[role] || 'Unknown';
  }

  goBack() {
    this.router.navigate(['/people']);
  }
}