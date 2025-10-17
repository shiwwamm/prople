import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CreateProgramRequest, UpdateProgramRequest } from '../../models/program.model';

@Component({
  selector: 'app-program-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>{{ isEditMode ? 'Edit Program' : 'Create New Program' }}</h2>
        <button class="btn btn-secondary" (click)="goBack()">Back to Programs</button>
      </div>

      <div class="form-container">
        <form [formGroup]="programForm" (ngSubmit)="onSubmit()">
          <div class="form-group">
            <label for="name">Program Name *</label>
            <input
              id="name"
              type="text"
              formControlName="name"
              class="form-control"
              [class.error]="isFieldInvalid('name')"
              placeholder="Enter program name"
            />
            <div class="error-message" *ngIf="isFieldInvalid('name')">
              Program name is required
            </div>
          </div>

          <div class="form-group">
            <label for="description">Description</label>
            <textarea
              id="description"
              formControlName="description"
              class="form-control textarea"
              rows="4"
              placeholder="Enter program description"
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="startDate">Start Date *</label>
              <input
                id="startDate"
                type="date"
                formControlName="startDate"
                class="form-control"
                [class.error]="isFieldInvalid('startDate')"
              />
              <div class="error-message" *ngIf="isFieldInvalid('startDate')">
                Start date is required
              </div>
            </div>

            <div class="form-group">
              <label for="endDate">End Date</label>
              <input
                id="endDate"
                type="date"
                formControlName="endDate"
                class="form-control"
                [class.error]="isFieldInvalid('endDate')"
              />
              <div class="error-message" *ngIf="isFieldInvalid('endDate')">
                End date must be after start date
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button
              type="submit"
              class="btn btn-primary"
              [disabled]="programForm.invalid || loading"
            >
              {{ loading ? 'Saving...' : (isEditMode ? 'Update Program' : 'Create Program') }}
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
      max-width: 700px;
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

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    @media (max-width: 600px) {
      .form-row {
        grid-template-columns: 1fr;
      }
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
      font-family: inherit;
    }

    .textarea {
      resize: vertical;
      min-height: 100px;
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
export class ProgramFormComponent implements OnInit {
  programForm: FormGroup;
  isEditMode = false;
  programId: string | null = null;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private apiService: ApiService,
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.programForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      startDate: ['', Validators.required],
      endDate: ['']
    }, { validators: this.dateValidator });
  }

  ngOnInit() {
    this.programId = this.route.snapshot.paramMap.get('id');
    this.isEditMode = !!this.programId;

    if (this.isEditMode && this.programId) {
      this.loadProgram(this.programId);
    }
  }

  dateValidator(form: FormGroup) {
    const startDate = form.get('startDate')?.value;
    const endDate = form.get('endDate')?.value;
    
    if (startDate && endDate && new Date(endDate) <= new Date(startDate)) {
      return { dateRange: true };
    }
    return null;
  }

  loadProgram(id: string) {
    this.loading = true;
    this.apiService.getProgram(id).subscribe({
      next: (program) => {
        this.programForm.patchValue({
          name: program.name,
          description: program.description,
          startDate: this.formatDateForInput(program.startDate),
          endDate: program.endDate ? this.formatDateForInput(program.endDate) : ''
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load program data';
        this.loading = false;
        console.error('Error loading program:', err);
      }
    });
  }

  formatDateForInput(dateString: string): string {
    return new Date(dateString).toISOString().split('T')[0];
  }

  onSubmit() {
    if (this.programForm.valid) {
      this.loading = true;
      this.error = null;

      const formValue = this.programForm.value;
      const programData = {
        name: formValue.name,
        description: formValue.description || '',
        startDate: new Date(formValue.startDate).toISOString(),
        endDate: formValue.endDate ? new Date(formValue.endDate).toISOString() : undefined
      };

      if (this.isEditMode && this.programId) {
        this.apiService.updateProgram(this.programId, programData as UpdateProgramRequest).subscribe({
          next: () => {
            this.router.navigate(['/programs']);
          },
          error: (err) => {
            this.error = 'Failed to save program. Please try again.';
            this.loading = false;
            console.error('Error saving program:', err);
          }
        });
      } else {
        this.apiService.createProgram(programData as CreateProgramRequest).subscribe({
          next: () => {
            this.router.navigate(['/programs']);
          },
          error: (err) => {
            this.error = 'Failed to save program. Please try again.';
            this.loading = false;
            console.error('Error saving program:', err);
          }
        });
      }
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.programForm.get(fieldName);
    const formErrors = this.programForm.errors;
    
    if (fieldName === 'endDate' && formErrors?.['dateRange']) {
      return true;
    }
    
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  goBack() {
    this.router.navigate(['/programs']);
  }
}