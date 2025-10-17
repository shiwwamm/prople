import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Person } from '../../models/person.model';
import { RoleLabels } from '../../models/auth.model';
import { Program } from '../../models/program.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="container">
      <h2>Dashboard</h2>
      
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-number">{{ people.length }}</div>
          <div class="stat-label">Total People</div>
          <div class="stat-breakdown">
            <div *ngFor="let role of roleStats" class="role-stat">
              <span class="role-badge" [class]="'role-' + role.roleId">
                {{ role.label }}
              </span>
              <span class="count">{{ role.count }}</span>
            </div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-number">{{ programs.length }}</div>
          <div class="stat-label">Total Programs</div>
          <div class="stat-detail">
            {{ activePrograms }} active programs
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-number">{{ totalAssignments }}</div>
          <div class="stat-label">Total Assignments</div>
          <div class="stat-detail">
            {{ averageAssignments.toFixed(1) }} avg per person
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-number">{{ unassignedPeople }}</div>
          <div class="stat-label">Unassigned People</div>
          <div class="stat-detail">
            {{ ((unassignedPeople / people.length) * 100).toFixed(0) }}% of total
          </div>
        </div>
      </div>

      <div class="recent-section">
        <div class="recent-people">
          <h3>Recent People</h3>
          <div class="recent-list">
            <div class="recent-item" *ngFor="let person of recentPeople">
              <div class="item-info">
                <strong>{{ person.firstName }} {{ person.lastName }}</strong>
                <span class="role-badge" [class]="'role-' + person.role">
                  {{ getRoleLabel(person.role) }}
                </span>
              </div>
              <div class="item-meta">
                {{ person.programs.length }} programs
              </div>
            </div>
          </div>
          <a routerLink="/people" class="view-all-link">View All People →</a>
        </div>

        <div class="recent-programs">
          <h3>Programs Overview</h3>
          <div class="recent-list">
            <div class="recent-item" *ngFor="let program of recentPrograms">
              <div class="item-info">
                <strong>{{ program.name }}</strong>
                <div class="program-dates">
                  {{ formatDate(program.startDate) }}
                  <span *ngIf="program.endDate"> - {{ formatDate(program.endDate) }}</span>
                </div>
              </div>
              <div class="item-meta">
                {{ program.people.length }} participants
              </div>
            </div>
          </div>
          <a routerLink="/programs" class="view-all-link">View All Programs →</a>
        </div>
      </div>

      <div class="quick-actions" *ngIf="canShowQuickActions()">
        <h3>Quick Actions</h3>
        <div class="action-buttons">
          <a routerLink="/people/create" class="btn btn-primary">Add New Person</a>
          <a routerLink="/programs/create" class="btn btn-primary">Create Program</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      text-align: center;
    }

    .stat-number {
      font-size: 2.5rem;
      font-weight: bold;
      color: #007bff;
      margin-bottom: 5px;
    }

    .stat-label {
      font-size: 1rem;
      color: #666;
      margin-bottom: 10px;
    }

    .stat-detail {
      font-size: 0.9rem;
      color: #888;
    }

    .stat-breakdown {
      display: flex;
      flex-direction: column;
      gap: 5px;
      margin-top: 10px;
    }

    .role-stat {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .role-badge {
      display: inline-block;
      padding: 2px 6px;
      border-radius: 3px;
      font-size: 11px;
      font-weight: bold;
      text-transform: uppercase;
    }

    .role-0 { background: #e3f2fd; color: #1976d2; }
    .role-1 { background: #f3e5f5; color: #7b1fa2; }
    .role-2 { background: #e8f5e8; color: #388e3c; }

    .count {
      font-weight: bold;
      color: #333;
    }

    .recent-section {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 40px;
    }

    @media (max-width: 768px) {
      .recent-section {
        grid-template-columns: 1fr;
      }
    }

    .recent-people, .recent-programs {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .recent-list {
      margin: 15px 0;
    }

    .recent-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }

    .recent-item:last-child {
      border-bottom: none;
    }

    .item-info strong {
      display: block;
      margin-bottom: 5px;
    }

    .program-dates {
      font-size: 0.9rem;
      color: #666;
    }

    .item-meta {
      font-size: 0.9rem;
      color: #888;
    }

    .view-all-link {
      color: #007bff;
      text-decoration: none;
      font-weight: 500;
    }

    .view-all-link:hover {
      text-decoration: underline;
    }

    .quick-actions {
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .action-buttons {
      display: flex;
      gap: 15px;
      margin-top: 15px;
    }

    @media (max-width: 600px) {
      .action-buttons {
        flex-direction: column;
      }
    }

    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 4px;
      text-decoration: none;
      font-weight: 500;
      text-align: center;
      transition: opacity 0.2s;
    }

    .btn-primary {
      background: #007bff;
      color: white;
    }

    .btn-secondary {
      background: #6c757d;
      color: white;
    }

    .btn:hover {
      opacity: 0.9;
    }
  `]
})
export class DashboardComponent implements OnInit {
  people: Person[] = [];
  programs: Program[] = [];
  loading = false;

  constructor(private apiService: ApiService, private authService: AuthService) {}

  ngOnInit() {
    this.loadData();
  }

  loadData() {
    this.loading = true;
    
    Promise.all([
      this.apiService.getPeople().toPromise().catch(() => []),
      this.apiService.getPrograms().toPromise().catch(() => [])
    ]).then(([people, programs]) => {
      this.people = people || [];
      this.programs = programs || [];
      this.loading = false;
    }).catch(err => {
      console.error('Error loading dashboard data:', err);
      this.loading = false;
    });
  }

  get roleStats() {
    const stats = [
      { roleId: 0, label: 'Admin', count: 0 },
      { roleId: 1, label: 'Member', count: 0 },
      { roleId: 2, label: 'Coach', count: 0 }
    ];

    this.people.forEach(person => {
      const stat = stats.find(s => s.roleId === person.role);
      if (stat) stat.count++;
    });

    return stats.filter(s => s.count > 0);
  }

  get activePrograms(): number {
    const now = new Date();
    return this.programs.filter(program => {
      const startDate = new Date(program.startDate);
      const endDate = program.endDate ? new Date(program.endDate) : null;
      return startDate <= now && (!endDate || endDate >= now);
    }).length;
  }

  get totalAssignments(): number {
    return this.people.reduce((total, person) => total + person.programs.length, 0);
  }

  get averageAssignments(): number {
    return this.people.length > 0 ? this.totalAssignments / this.people.length : 0;
  }

  get unassignedPeople(): number {
    return this.people.filter(person => person.programs.length === 0).length;
  }

  get recentPeople(): Person[] {
    return this.people
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5);
  }

  get recentPrograms(): Program[] {
    return this.programs
      .sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime())
      .slice(0, 5);
  }

  getRoleLabel(role: number): string {
    return RoleLabels[role] || 'Unknown';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString();
  }

  canShowQuickActions(): boolean {
    return this.authService.isAdmin();
  }
}