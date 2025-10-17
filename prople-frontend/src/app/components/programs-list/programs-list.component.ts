import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Program } from '../../models/program.model';
import { Person } from '../../models/person.model';
import { RoleLabels } from '../../models/auth.model';

@Component({
  selector: 'app-programs-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>{{ getPageTitle() }}</h2>
        <button class="btn btn-primary" routerLink="/programs/create" *ngIf="canManagePrograms()">Add New Program</button>
      </div>

      <div class="loading" *ngIf="loading">Loading...</div>
      <div class="error" *ngIf="error">{{ error }}</div>

      <div class="programs-grid" *ngIf="!loading && !error">
        <div class="program-card" *ngFor="let program of programs">
          <div class="program-info">
            <div class="program-header">
              <h3>{{ program.name }}</h3>
              <div class="program-badges">
                <span class="status-badge" [class]="getProgramStatusClass(program)">
                  {{ getProgramStatus(program) }}
                </span>
                <span class="enrollment-badge" *ngIf="isCurrentUserEnrolled(program)" [class]="getCurrentUserEnrollmentClass(program)">
                  {{ getCurrentUserEnrollmentText(program) }}
                </span>
              </div>
            </div>
            <p class="description">{{ program.description }}</p>
            <div class="dates">
              <span class="date">Start: {{ formatDate(program.startDate) }}</span>
              <span class="date" *ngIf="program.endDate">End: {{ formatDate(program.endDate) }}</span>
            </div>
            <div class="coach-info" *ngIf="program.coach">
              <div class="coach-header">
                <span class="coach-title">Taught by:</span>
              </div>
              <div class="coach-details">
                <span class="coach-name">{{ program.coach.firstName }} {{ program.coach.lastName }}</span>
                <span class="coach-role-badge">Coach</span>
              </div>
            </div>
            <div class="no-coach-info" *ngIf="!program.coach">
              <span class="no-coach-text">No coach assigned</span>
            </div>
          </div>

          <!-- Self-enrollment section for members -->
          <div class="self-enrollment-section" *ngIf="canSelfEnroll()">
            <div class="enrollment-actions">
              <button 
                class="btn btn-success btn-sm" 
                *ngIf="!isCurrentUserEnrolledAsMember(program)"
                (click)="enrollSelf(program.id)"
                [disabled]="assignmentLoading[program.id]"
              >
                {{ assignmentLoading[program.id] ? 'Enrolling...' : 'Enroll in Program' }}
              </button>
              <button 
                class="btn btn-outline-danger btn-sm" 
                *ngIf="isCurrentUserEnrolledAsMember(program)"
                (click)="unenrollSelf(program.id)"
                [disabled]="assignmentLoading[program.id]"
              >
                {{ assignmentLoading[program.id] ? 'Removing...' : 'Leave Program' }}
              </button>
            </div>
          </div>
          
          <div class="participants" *ngIf="program.people.length > 0">
            <h4>Participants ({{ program.people.length }}):</h4>
            <div class="participant-list">
              <span class="participant" *ngFor="let person of program.people">
                {{ person.firstName }} {{ person.lastName }}
                <button 
                  class="remove-btn" 
                  *ngIf="canManagePrograms()"
                  (click)="removePersonFromProgram(program.id, person.id)"
                  [disabled]="assignmentLoading[program.id]"
                  title="Remove person from program"
                >
                  ×
                </button>
              </span>
            </div>
          </div>

          <div class="coach-assignment-section" *ngIf="canManagePrograms()">
            <h4>Assign Coach:</h4>
            <div class="coach-assign">
              <select [(ngModel)]="selectedCoachIds[program.id]" class="form-control-sm">
                <option value="">Select coach...</option>
                <option [value]="person.id" *ngFor="let person of getAvailableCoaches()" [disabled]="person.id === program.coach?.id">
                  {{ person.firstName }} {{ person.lastName }}
                  <span *ngIf="person.id === program.coach?.id">(Current Coach)</span>
                </option>
              </select>
              <button 
                class="btn btn-sm btn-warning" 
                (click)="assignCoach(program.id, selectedCoachIds[program.id])"
                [disabled]="!selectedCoachIds[program.id] || selectedCoachIds[program.id] === program.coach?.id || coachAssignmentLoading[program.id]"
              >
                {{ coachAssignmentLoading[program.id] ? 'Assigning...' : 'Assign Coach' }}
              </button>
              <button 
                class="btn btn-sm btn-outline-danger" 
                *ngIf="program.coach"
                (click)="removeCoach(program.id)"
                [disabled]="coachAssignmentLoading[program.id]"
              >
                Remove Coach
              </button>
            </div>
          </div>

          <div class="assignment-section" *ngIf="availablePeople.length > 0 && canManagePrograms()">
            <h4>Quick Add Person:</h4>
            <div class="quick-assign">
              <select [(ngModel)]="selectedPersonIds[program.id]" class="form-control-sm">
                <option value="">Select person...</option>
                <option [value]="person.id" *ngFor="let person of getAvailablePeople(program)">
                  {{ person.firstName }} {{ person.lastName }} ({{ getRoleLabel(person.role) }})
                </option>
              </select>
              <button 
                class="btn btn-sm btn-primary" 
                (click)="quickAddPerson(program.id, selectedPersonIds[program.id])"
                [disabled]="!selectedPersonIds[program.id] || assignmentLoading[program.id]"
              >
                {{ assignmentLoading[program.id] ? 'Adding...' : 'Add' }}
              </button>
            </div>
          </div>

          <div class="actions" *ngIf="canManagePrograms()">
            <button class="btn btn-secondary" [routerLink]="['/programs', program.id, 'edit']">
              Edit
            </button>
            <button class="btn btn-danger" (click)="deleteProgram(program.id)">
              Delete
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="!loading && !error && programs.length === 0">
        <p>No programs found. <a routerLink="/programs/create">Add the first program</a></p>
      </div>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 30px;
    }

    .programs-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
      gap: 20px;
    }

    .program-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .program-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 10px;
      flex-wrap: wrap;
      gap: 10px;
    }

    .program-info h3 {
      margin: 0;
      color: #333;
      flex: 1;
    }

    .program-badges {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .status-badge, .enrollment-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-upcoming {
      background: #e3f2fd;
      color: #1976d2;
    }

    .status-active {
      background: #e8f5e8;
      color: #388e3c;
    }

    .status-completed {
      background: #f3e5f5;
      color: #7b1fa2;
    }

    .enrollment-coach {
      background: #fff3e0;
      color: #f57c00;
    }

    .enrollment-member {
      background: #e0f2f1;
      color: #00695c;
    }

    .description {
      color: #666;
      margin: 10px 0;
      line-height: 1.4;
    }

    .dates {
      display: flex;
      gap: 15px;
      margin: 10px 0;
    }

    .date {
      font-size: 14px;
      color: #555;
      background: #f8f9fa;
      padding: 4px 8px;
      border-radius: 4px;
    }

    .coach-info {
      margin-top: 15px;
      padding: 12px;
      background: linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%);
      border-radius: 8px;
      border: 1px solid #ffcc02;
      box-shadow: 0 2px 4px rgba(255, 152, 0, 0.1);
    }

    .coach-header {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 8px;
    }

    .coach-icon {
      font-size: 18px;
    }

    .coach-title {
      font-size: 12px;
      color: #bf360c;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .coach-details {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .coach-name {
      font-size: 16px;
      color: #e65100;
      font-weight: 600;
    }

    .coach-role-badge {
      background: #ff9800;
      color: white;
      padding: 3px 8px;
      border-radius: 12px;
      font-size: 10px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .no-coach-info {
      margin-top: 15px;
      padding: 8px 12px;
      background: #f5f5f5;
      border-radius: 6px;
      border: 1px dashed #ccc;
    }

    .no-coach-text {
      font-size: 14px;
      color: #666;
      font-style: italic;
    }

    .self-enrollment-section {
      margin-top: 15px;
      padding: 12px;
      background: linear-gradient(135deg, #e8f5e8 0%, #f1f8e9 100%);
      border-radius: 8px;
      border: 1px solid #4caf50;
      box-shadow: 0 2px 4px rgba(76, 175, 80, 0.1);
    }

    .enrollment-actions {
      display: flex;
      justify-content: center;
    }

    .btn-success {
      background: #28a745;
      color: white;
      border: 1px solid #28a745;
    }

    .btn-success:hover {
      background: #218838;
      border-color: #1e7e34;
    }

    .btn-success:disabled {
      background: #6c757d;
      border-color: #6c757d;
      opacity: 0.65;
    }

    .participants {
      margin: 15px 0;
    }

    .participants h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      color: #555;
    }

    .participant-list {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .participant {
      background: #e3f2fd;
      color: #1976d2;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
    }

    .remove-btn {
      background: #dc3545;
      color: white;
      border: none;
      border-radius: 50%;
      width: 16px;
      height: 16px;
      font-size: 12px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      line-height: 1;
    }

    .remove-btn:hover {
      background: #c82333;
    }

    .remove-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .assignment-section {
      margin: 15px 0;
      padding: 10px;
      background: #f8f9fa;
      border-radius: 4px;
    }

    .assignment-section h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      color: #555;
    }

    .quick-assign {
      display: flex;
      gap: 8px;
      align-items: center;
    }

    .form-control-sm {
      padding: 4px 8px;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 12px;
      flex: 1;
    }

    .btn-sm {
      padding: 4px 8px;
      font-size: 12px;
    }

    .coach-assignment-section {
      margin: 15px 0;
      padding: 12px;
      background: #fff8e1;
      border-radius: 6px;
      border: 1px solid #ffcc02;
    }

    .coach-assignment-section h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      color: #f57c00;
      display: flex;
      align-items: center;
      gap: 5px;
    }



    .coach-assign {
      display: flex;
      gap: 8px;
      align-items: center;
      flex-wrap: wrap;
    }

    .btn-warning {
      background: #ffc107;
      color: #212529;
      border: 1px solid #ffc107;
    }

    .btn-warning:hover {
      background: #e0a800;
      border-color: #d39e00;
    }

    .btn-outline-danger {
      background: transparent;
      color: #dc3545;
      border: 1px solid #dc3545;
    }

    .btn-outline-danger:hover {
      background: #dc3545;
      color: white;
    }

    .actions {
      display: flex;
      gap: 10px;
      margin-top: 15px;
    }

    .btn {
      padding: 8px 16px;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      text-decoration: none;
      display: inline-block;
      font-size: 14px;
    }

    .btn-primary { background: #007bff; color: white; }
    .btn-secondary { background: #6c757d; color: white; }
    .btn-danger { background: #dc3545; color: white; }

    .btn:hover {
      opacity: 0.9;
    }

    .loading, .error, .empty-state {
      text-align: center;
      padding: 40px;
      color: #666;
    }

    .error {
      color: #dc3545;
    }
  `]
})
export class ProgramsListComponent implements OnInit {
  programs: Program[] = [];
  availablePeople: Person[] = [];
  selectedPersonIds: { [programId: string]: string } = {};
  selectedCoachIds: { [programId: string]: string } = {};
  assignmentLoading: { [programId: string]: boolean } = {};
  coachAssignmentLoading: { [programId: string]: boolean } = {};
  loading = false;
  error: string | null = null;

  constructor(private apiService: ApiService, private authService: AuthService) {}

  ngOnInit() {
    this.loadPrograms();
    this.loadPeople();
  }

  loadPrograms() {
    this.loading = true;
    this.error = null;
    
    this.apiService.getPrograms().subscribe({
      next: (programs) => {
        this.programs = programs;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load programs. Please try again.';
        this.loading = false;
        console.error('Error loading programs:', err);
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  loadPeople() {
    this.apiService.getPeople().subscribe({
      next: (people) => {
        this.availablePeople = people;
      },
      error: (err) => {
        console.error('Error loading people:', err);
      }
    });
  }

  getAvailablePeople(program: Program): Person[] {
    const assignedPersonIds = program.people.map(p => p.id);
    return this.availablePeople.filter(person => 
      !assignedPersonIds.includes(person.id)
    );
  }

  quickAddPerson(programId: string, personId: string) {
    if (!personId) return;

    this.assignmentLoading[programId] = true;
    
    this.apiService.assignProgramToPerson(programId, personId).subscribe({
      next: () => {
        this.selectedPersonIds[programId] = '';
        this.assignmentLoading[programId] = false;
        this.loadPrograms(); // Refresh to show updated assignments
      },
      error: (err) => {
        this.assignmentLoading[programId] = false;
        alert('Failed to add person to program. Please try again.');
        console.error('Error adding person:', err);
      }
    });
  }

  removePersonFromProgram(programId: string, personId: string) {
    if (confirm('Are you sure you want to remove this person from the program?')) {
      this.assignmentLoading[programId] = true;
      
      this.apiService.removeProgramFromPerson(programId, personId).subscribe({
        next: () => {
          this.assignmentLoading[programId] = false;
          this.loadPrograms(); // Refresh to show updated assignments
        },
        error: (err) => {
          this.assignmentLoading[programId] = false;
          alert('Failed to remove person from program. Please try again.');
          console.error('Error removing person:', err);
        }
      });
    }
  }

  getProgramStatus(program: Program): string {
    const now = new Date();
    const startDate = new Date(program.startDate);
    const endDate = program.endDate ? new Date(program.endDate) : null;

    if (startDate > now) {
      return 'Upcoming';
    } else if (!endDate || endDate >= now) {
      return 'Active';
    } else {
      return 'Completed';
    }
  }

  getProgramStatusClass(program: Program): string {
    const status = this.getProgramStatus(program);
    return `status-${status.toLowerCase()}`;
  }

  isCurrentUserEnrolled(program: Program): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;
    
    return program.people.some(person => person.id === currentUser.id) || 
           (program.coach && program.coach.id === currentUser.id);
  }

  getCurrentUserEnrollmentText(program: Program): string {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return '';
    
    if (program.coach && program.coach.id === currentUser.id) {
      return 'You are the Coach';
    } else if (program.people.some(person => person.id === currentUser.id)) {
      return 'You are Enrolled';
    }
    return '';
  }

  getCurrentUserEnrollmentClass(program: Program): string {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return '';
    
    if (program.coach && program.coach.id === currentUser.id) {
      return 'enrollment-coach';
    } else if (program.people.some(person => person.id === currentUser.id)) {
      return 'enrollment-member';
    }
    return '';
  }

  canManagePrograms(): boolean {
    return this.authService.canManagePrograms();
  }

  getAvailableCoaches(): Person[] {
    return this.availablePeople.filter(person => person.role === 2);
  }

  assignCoach(programId: string, coachId: string) {
    if (!coachId) return;

    this.coachAssignmentLoading[programId] = true;
    
    this.apiService.assignCoachToProgram(programId, coachId).subscribe({
      next: () => {
        this.selectedCoachIds[programId] = '';
        this.coachAssignmentLoading[programId] = false;
        this.loadPrograms(); // Refresh to show updated coach assignment
      },
      error: (err) => {
        this.coachAssignmentLoading[programId] = false;
        alert('Failed to assign coach to program. Please try again.');
        console.error('Error assigning coach:', err);
      }
    });
  }

  removeCoach(programId: string) {
    if (confirm('Are you sure you want to remove the coach from this program?')) {
      this.coachAssignmentLoading[programId] = true;
      
      this.apiService.removeCoachFromProgram(programId).subscribe({
        next: () => {
          this.coachAssignmentLoading[programId] = false;
          this.loadPrograms(); // Refresh to show updated coach assignment
        },
        error: (err) => {
          this.coachAssignmentLoading[programId] = false;
          alert('Failed to remove coach from program. Please try again.');
          console.error('Error removing coach:', err);
        }
      });
    }
  }

  getRoleLabel(role: number): string {
    return RoleLabels[role] || 'Unknown';
  }

  deleteProgram(id: string) {
    if (confirm('Are you sure you want to delete this program?')) {
      this.apiService.deleteProgram(id).subscribe({
        next: () => {
          this.loadPrograms(); // Reload the list
        },
        error: (err) => {
          alert('Failed to delete program. Please try again.');
          console.error('Error deleting program:', err);
        }
      });
    }
  }

  getPageTitle(): string {
    if (this.authService.isAdmin()) {
      return 'Programs Management';
    } else {
      return 'Available Programs';
    }
  }

  canSelfEnroll(): boolean {
    return this.authService.isMember();
  }

  isCurrentUserEnrolledAsMember(program: Program): boolean {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return false;
    
    // Check if user is enrolled as a participant (not as coach)
    return program.people.some(person => person.id === currentUser.id);
  }

  enrollSelf(programId: string) {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    this.assignmentLoading[programId] = true;
    
    this.apiService.assignProgramToPerson(programId, currentUser.id).subscribe({
      next: () => {
        this.assignmentLoading[programId] = false;
        this.loadPrograms(); // Refresh to show updated enrollment
      },
      error: (err) => {
        this.assignmentLoading[programId] = false;
        alert('Failed to enroll in program. Please try again.');
        console.error('Error enrolling in program:', err);
      }
    });
  }

  unenrollSelf(programId: string) {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return;

    if (confirm('Are you sure you want to leave this program?')) {
      this.assignmentLoading[programId] = true;
      
      this.apiService.removeProgramFromPerson(programId, currentUser.id).subscribe({
        next: () => {
          this.assignmentLoading[programId] = false;
          this.loadPrograms(); // Refresh to show updated enrollment
        },
        error: (err) => {
          this.assignmentLoading[programId] = false;
          alert('Failed to leave program. Please try again.');
          console.error('Error leaving program:', err);
        }
      });
    }
  }
}