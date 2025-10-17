import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Person } from '../../models/person.model';
import { Role, RoleLabels } from '../../models/auth.model';
import { Program } from '../../models/program.model';

@Component({
  selector: 'app-people-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="container">
      <div class="header">
        <h2>{{ getPageTitle() }}</h2>
        <button class="btn btn-primary" routerLink="/people/create" *ngIf="canManageRoles()">Add New Person</button>
      </div>

      <div class="loading" *ngIf="loading">Loading...</div>
      <div class="error" *ngIf="error">{{ error }}</div>

      <div class="people-grid" *ngIf="!loading && !error">
        <div class="person-card" *ngFor="let person of people">
          <div class="person-info">
            <h3>{{ person.firstName }} {{ person.lastName }}</h3>
            <p class="email">{{ person.email }}</p>
            <span class="role-badge" [class]="'role-' + person.role">
              {{ getRoleLabel(person.role) }}
            </span>
          </div>
          
          <div class="programs" *ngIf="person.programs.length > 0">
            <h4>Enrolled Programs:</h4>
            <div class="program-tags">
              <span class="program-tag enrolled" *ngFor="let program of person.programs">
                {{ program.name }}
                <button 
                  class="remove-btn" 
                  *ngIf="canManageRoles()"
                  (click)="removeFromProgram(person.id, program.id)"
                  [disabled]="assignmentLoading[person.id]"
                  title="Remove from program"
                >
                  ×
                </button>
              </span>
            </div>
          </div>

          <div class="coached-programs" *ngIf="person.coachedPrograms && person.coachedPrograms.length > 0">
            <h4>Teaching Programs:</h4>
            <div class="program-tags">
              <span class="program-tag coaching" *ngFor="let program of person.coachedPrograms">
                {{ program.name }}
                <span class="coach-indicator">Coach</span>
              </span>
            </div>
          </div>

          <div class="assignment-section" *ngIf="availablePrograms.length > 0 && canManageRoles()">
            <h4>Quick Assign to Program:</h4>
            <div class="quick-assign">
              <select [(ngModel)]="selectedProgramIds[person.id]" class="form-control-sm">
                <option value="">Select program...</option>
                <option [value]="program.id" *ngFor="let program of getAvailablePrograms(person)">
                  {{ program.name }}
                </option>
              </select>
              <button 
                class="btn btn-sm btn-primary" 
                (click)="quickAssignToProgram(person.id, selectedProgramIds[person.id])"
                [disabled]="!selectedProgramIds[person.id] || assignmentLoading[person.id]"
              >
                {{ assignmentLoading[person.id] ? 'Adding...' : 'Add' }}
              </button>
            </div>
          </div>

          <div class="role-management" *ngIf="canManageRoles()">
            <h4>Change Role:</h4>
            <div class="role-change">
              <select [(ngModel)]="selectedRoles[person.id]" class="form-control-sm">
                <option [value]="roleKey" *ngFor="let roleKey of roleKeys" [selected]="person.role == +roleKey">
                  {{ getRoleLabel(+roleKey) }}
                </option>
              </select>
              <button 
                class="btn btn-sm btn-primary" 
                (click)="updatePersonRole(person.id, selectedRoles[person.id])"
                [disabled]="!selectedRoles[person.id] || selectedRoles[person.id] == person.role || roleUpdateLoading[person.id]"
              >
                {{ roleUpdateLoading[person.id] ? 'Updating...' : 'Update Role' }}
              </button>
            </div>
          </div>

          <div class="actions" *ngIf="canManageRoles()">
            <button class="btn btn-secondary" [routerLink]="['/people', person.id, 'edit']">
              Edit
            </button>
            <button class="btn btn-danger" (click)="deletePerson(person.id)">
              Delete
            </button>
          </div>
        </div>
      </div>

      <div class="empty-state" *ngIf="!loading && !error && people.length === 0">
        <p *ngIf="canManageRoles()">No people found. <a routerLink="/people/create">Add the first person</a></p>
        <p *ngIf="!canManageRoles()">No people found.</p>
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

    .people-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 20px;
    }

    .person-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      background: white;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .person-info h3 {
      margin: 0 0 10px 0;
      color: #333;
    }

    .email {
      color: #666;
      margin: 5px 0;
    }

    .role-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .role-0 { background: #e3f2fd; color: #1976d2; }
    .role-1 { background: #f3e5f5; color: #7b1fa2; }
    .role-2 { background: #e8f5e8; color: #388e3c; }

    .programs {
      margin: 15px 0;
    }

    .programs h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      color: #555;
    }

    .program-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
    }

    .program-tag {
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 12px;
      display: inline-flex;
      align-items: center;
      gap: 5px;
      position: relative;
    }

    .program-tag.enrolled {
      background: #f5f5f5;
      color: #666;
    }

    .program-tag.coaching {
      background: #fff3e0;
      color: #e65100;
      border: 1px solid #ffcc02;
      font-weight: 500;
    }

    .coach-indicator {
      background: #ff9800;
      color: white;
      padding: 2px 6px;
      border-radius: 10px;
      font-size: 10px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .coached-programs {
      margin: 15px 0;
    }

    .coached-programs h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      color: #e65100;
      display: flex;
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

    .role-management {
      margin: 15px 0;
      padding: 10px;
      background: #fff3cd;
      border-radius: 4px;
      border: 1px solid #ffeaa7;
    }

    .role-management h4 {
      margin: 0 0 10px 0;
      font-size: 14px;
      color: #856404;
    }

    .role-change {
      display: flex;
      gap: 8px;
      align-items: center;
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
export class PeopleListComponent implements OnInit {
  people: Person[] = [];
  availablePrograms: Program[] = [];
  selectedProgramIds: { [personId: string]: string } = {};
  selectedRoles: { [personId: string]: number } = {};
  assignmentLoading: { [personId: string]: boolean } = {};
  roleUpdateLoading: { [personId: string]: boolean } = {};
  roleKeys = Object.keys(Role).filter(key => !isNaN(Number(key)));
  loading = false;
  error: string | null = null;

  constructor(private apiService: ApiService, private authService: AuthService) {}

  ngOnInit() {
    this.loadPeople();
    this.loadPrograms();
  }

  loadPeople() {
    this.loading = true;
    this.error = null;
    
    this.apiService.getPeople().subscribe({
      next: (people) => {
        this.people = people;
        // Initialize selected roles with current roles
        people.forEach(person => {
          this.selectedRoles[person.id] = person.role;
        });
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load people. Please try again.';
        this.loading = false;
        console.error('Error loading people:', err);
      }
    });
  }

  getRoleLabel(role: number): string {
    return RoleLabels[role] || 'Unknown';
  }

  loadPrograms() {
    this.apiService.getPrograms().subscribe({
      next: (programs) => {
        this.availablePrograms = programs;
      },
      error: (err) => {
        console.error('Error loading programs:', err);
      }
    });
  }

  getAvailablePrograms(person: Person): Program[] {
    const assignedProgramIds = person.programs.map(p => p.id);
    return this.availablePrograms.filter(program => 
      !assignedProgramIds.includes(program.id)
    );
  }

  quickAssignToProgram(personId: string, programId: string) {
    if (!programId) return;

    this.assignmentLoading[personId] = true;
    
    this.apiService.assignPersonToProgram(personId, programId).subscribe({
      next: () => {
        this.selectedProgramIds[personId] = '';
        this.assignmentLoading[personId] = false;
        this.loadPeople(); // Refresh to show updated assignments
      },
      error: (err) => {
        this.assignmentLoading[personId] = false;
        alert('Failed to assign person to program. Please try again.');
        console.error('Error assigning person:', err);
      }
    });
  }

  removeFromProgram(personId: string, programId: string) {
    if (confirm('Are you sure you want to remove this person from the program?')) {
      this.assignmentLoading[personId] = true;
      
      this.apiService.removePersonFromProgram(personId, programId).subscribe({
        next: () => {
          this.assignmentLoading[personId] = false;
          this.loadPeople(); // Refresh to show updated assignments
        },
        error: (err) => {
          this.assignmentLoading[personId] = false;
          alert('Failed to remove person from program. Please try again.');
          console.error('Error removing person:', err);
        }
      });
    }
  }

  updatePersonRole(personId: string, newRole: number) {
    if (confirm('Are you sure you want to change this person\'s role?')) {
      this.roleUpdateLoading[personId] = true;
      
      this.apiService.updatePersonRole(personId, newRole).subscribe({
        next: () => {
          this.roleUpdateLoading[personId] = false;
          this.loadPeople(); // Refresh to show updated role
        },
        error: (err) => {
          this.roleUpdateLoading[personId] = false;
          alert('Failed to update role. Please try again.');
          console.error('Error updating role:', err);
        }
      });
    }
  }

  getPageTitle(): string {
    if (this.authService.isAdmin()) {
      return 'People Management';
    } else {
      return 'People Directory';
    }
  }

  canManageRoles(): boolean {
    return this.authService.isAdmin();
  }

  deletePerson(id: string) {
    if (confirm('Are you sure you want to delete this person?')) {
      this.apiService.deletePerson(id).subscribe({
        next: () => {
          this.loadPeople(); // Reload the list
        },
        error: (err) => {
          alert('Failed to delete person. Please try again.');
          console.error('Error deleting person:', err);
        }
      });
    }
  }
}