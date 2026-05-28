import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
  <div class="admin-wrapper">
    <!-- Navbar -->
    <header class="navbar">
      <div class="nav-left">
        <div class="logo-icon">NS</div>
        <span class="brand-name">NSQTech Portal</span>
        <span class="nav-divider">/</span>
        <span class="nav-current">Admin Console</span>
      </div>
      <div class="nav-right">
        <button (click)="goDashboard()" class="btn-nav dashboard-btn">
          Back to Dashboard
        </button>
        <button (click)="logout()" class="btn-nav logout-btn">
          Logout
        </button>
      </div>
    </header>

    <main class="admin-content">
      <div class="content-header">
        <div>
          <h2>User Management</h2>
          <p class="subtitle">Provision system accounts, assign roles, and audit access credentials.</p>
        </div>
      </div>

      <!-- Add User Section -->
      <div class="form-card">
        <h3>Create New Account</h3>
        <form (ngSubmit)="addUser()" class="user-form">
          <div class="form-row">
            <div class="form-group">
              <label>User Name</label>
              <input 
                type="text" 
                placeholder="e.g. John Doe" 
                [(ngModel)]="newUsername" 
                name="username" 
                required
                [disabled]="submitting"
              >
            </div>

            <div class="form-group">
              <label>Password</label>
              <input 
                type="password" 
                placeholder="Enter strong password" 
                [(ngModel)]="newPassword" 
                name="password" 
                required
                [disabled]="submitting"
              >
            </div>

            <div class="form-group">
              <label>Access Role</label>
              <select [(ngModel)]="newRole" name="role" [disabled]="submitting">
                <option>General User</option>
                <option>Admin</option>
              </select>
            </div>

            <div class="form-actions">
              <button type="submit" [disabled]="submitting" class="btn-primary">
                @if (submitting) {
                  Adding...
                } @else {
                  + Add User
                }
              </button>
            </div>
          </div>

          @if (errorMessage) {
            <p class="error-msg">{{ errorMessage }}</p>
          }
          @if (successMessage) {
            <p class="success-msg">{{ successMessage }}</p>
          }
        </form>
      </div>

      <!-- Users List -->
      <div class="table-card">
        <div class="card-header">
          <h3>Registered Users</h3>
          <span class="badge-count">{{ users.length }} Accounts</span>
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>User ID</th>
                <th>Username</th>
                <th>Assigned Role</th>
                <th>Joined Date</th>
              </tr>
            </thead>
            <tbody>
              @if (users.length === 0) {
                <tr>
                  <td colspan="5" class="empty-state">No users registered yet.</td>
                </tr>
              }

              @for (user of users; track user._id; let idx = $index) {
                <tr>
                  <td>{{ idx + 1 }}</td>
                  <td class="mono-text">{{ user._id }}</td>
                  <td>
                    <div class="username-cell">
                      <strong>{{ user.username }}</strong>
                    </div>
                  </td>
                  <td>
                    <span class="role-badge" [class.admin]="user.role === 'Admin'">
                      {{ user.role }}
                    </span>
                  </td>
                  <td>{{ user.createdAt | date:'medium' }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </main>
  </div>
  `,
  styles: [`
    .admin-wrapper {
      min-height: 100vh;
      background-color: #0f172a;
      color: #f8fafc;
      font-family: 'Outfit', sans-serif;
    }

    /* Navbar */
    .navbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 40px;
      background: rgba(30, 41, 59, 0.6);
      backdrop-filter: blur(12px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      position: sticky;
      top: 0;
      z-index: 10;
    }

    .nav-left {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .logo-icon {
      width: 36px;
      height: 36px;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 16px;
      box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);
    }

    .brand-name {
      font-size: 18px;
      font-weight: 600;
      letter-spacing: -0.5px;
    }

    .nav-divider {
      color: #475569;
      font-weight: 300;
    }

    .nav-current {
      font-size: 14px;
      color: #94a3b8;
      font-weight: 500;
    }

    .nav-right {
      display: flex;
      align-items: center;
      gap: 15px;
    }

    .btn-nav {
      padding: 8px 16px;
      font-size: 14px;
      font-weight: 500;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.2s ease;
      border: 1px solid transparent;
      font-family: inherit;
    }

    .dashboard-btn {
      background-color: #3b82f6;
      color: white;
    }

    .dashboard-btn:hover {
      background-color: #2563eb;
      transform: translateY(-1px);
    }

    .logout-btn {
      background: transparent;
      color: #94a3b8;
      border-color: rgba(255, 255, 255, 0.15);
    }

    .logout-btn:hover {
      color: #f8fafc;
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.25);
    }

    /* Content Area */
    .admin-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .content-header {
      margin-bottom: 30px;
    }

    h2 {
      font-size: 28px;
      font-weight: 700;
      margin: 0;
      letter-spacing: -0.5px;
    }

    .subtitle {
      color: #94a3b8;
      font-size: 14px;
      margin: 6px 0 0 0;
    }

    /* Add User Card */
    .form-card {
      background: rgba(30, 41, 59, 0.45);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 24px;
      margin-bottom: 30px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .form-card h3 {
      font-size: 18px;
      font-weight: 600;
      margin: 0 0 20px 0;
    }

    .user-form {
      display: flex;
      flex-direction: column;
      gap: 15px;
    }

    .form-row {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      align-items: flex-end;
    }

    .form-group {
      flex: 1;
      min-width: 200px;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .form-group label {
      color: #cbd5e1;
      font-size: 12px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .form-group input, .form-group select {
      padding: 10px 14px;
      background: rgba(15, 23, 42, 0.6);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 8px;
      color: #f8fafc;
      font-size: 14px;
      font-family: inherit;
      transition: all 0.3s ease;
    }

    .form-group input:focus, .form-group select:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
    }

    .form-actions {
      min-width: 150px;
    }

    .btn-primary {
      width: 100%;
      padding: 11px 20px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;
      font-family: inherit;
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .error-msg {
      color: #f87171;
      font-size: 14px;
      margin: 5px 0 0 0;
    }

    .success-msg {
      color: #34d399;
      font-size: 14px;
      margin: 5px 0 0 0;
    }

    /* Users Table Card */
    .table-card {
      background: rgba(30, 41, 59, 0.45);
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 16px;
      padding: 24px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .card-header h3 {
      font-size: 18px;
      font-weight: 600;
      margin: 0;
    }

    .badge-count {
      padding: 4px 10px;
      background: rgba(255, 255, 255, 0.06);
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 20px;
      font-size: 12px;
      color: #cbd5e1;
    }

    .table-container {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th {
      padding: 14px 18px;
      color: #cbd5e1;
      font-weight: 600;
      font-size: 13px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    td {
      padding: 16px 18px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      font-size: 14px;
      color: #e2e8f0;
      vertical-align: middle;
    }

    tr:last-child td {
      border-bottom: none;
    }

    .mono-text {
      font-family: monospace;
      font-size: 12px;
      color: #94a3b8;
    }

    .username-cell {
      display: flex;
      flex-direction: column;
    }

    .role-badge {
      display: inline-block;
      padding: 4px 10px;
      font-size: 11px;
      font-weight: 600;
      background-color: #3b82f6;
      color: white;
      border-radius: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .role-badge.admin {
      background-color: #ec4899;
    }

    .empty-state {
      text-align: center;
      color: #64748b;
      padding: 40px !important;
      font-style: italic;
    }
  `]
})
export class Admin implements OnInit {
  users: any[] = [];
  newUsername = '';
  newPassword = '';
  newRole = 'General User';
  submitting = false;
  errorMessage = '';
  successMessage = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.apiService.isLoggedIn()) {
      this.router.navigate(['/']);
      return;
    }

    const user = this.apiService.getCurrentUser();
    if (user?.role !== 'Admin') {
      // Redirect non-admins to dashboard
      this.router.navigate(['/dashboard']);
      return;
    }

    this.loadUsers();
  }

  loadUsers(): void {
    this.apiService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
      },
      error: (err) => {
        console.error('Failed to load users', err);
      }
    });
  }

  addUser(): void {
    if (!this.newUsername || !this.newPassword) {
      this.errorMessage = 'Please enter both username and password';
      this.successMessage = '';
      return;
    }

    this.submitting = true;
    this.errorMessage = '';
    this.successMessage = '';

    this.apiService.addUser({
      username: this.newUsername,
      password: this.newPassword,
      role: this.newRole
    }).subscribe({
      next: (res) => {
        this.submitting = false;
        this.successMessage = `User "${res.username}" created successfully.`;
        this.newUsername = '';
        this.newPassword = '';
        this.newRole = 'General User';
        this.loadUsers();
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err.error?.message || 'Failed to create user.';
      }
    });
  }

  goDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  logout(): void {
    this.apiService.logout();
    this.router.navigate(['/']);
  }
}