import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
  <div class="dashboard-wrapper">
    <!-- Navbar -->
    <header class="navbar">
      <div class="nav-left">
        <div class="logo-icon">NS</div>
        <span class="brand-name">NSQTech Portal</span>
      </div>
      <div class="nav-right">
        <span class="user-greeting">
          Welcome, <strong>{{ currentUser?.username }}</strong> 
          <span class="role-badge" [class.admin]="isAdmin">{{ currentUser?.role }}</span>
        </span>
        @if (isAdmin) {
          <button (click)="goAdmin()" class="btn-nav admin-btn">
            Admin Panel
          </button>
        }
        <button (click)="logout()" class="btn-nav logout-btn">
          Logout
        </button>
      </div>
    </header>

    <main class="dashboard-content">
      <!-- Title & Action -->
      <div class="content-header">
        <div>
          <h2>Overview Dashboard</h2>
          <p class="subtitle">Real-time verification metrics and records status.</p>
        </div>

        @if (!isAdmin) {
          <button (click)="openRequestModal()" class="btn-primary">
            + New Verification Request
          </button>
        }
      </div>

      <!-- Stats Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon users-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4.5 6.375a4.125 4.125 0 118.25 0 4.125 4.125 0 01-8.25 0zM14.25 8.625a3.375 3.375 0 116.75 0 3.375 3.375 0 01-6.75 0zM1.5 19.125a7.125 7.125 0 0114.25 0v.003l-.001.119a.75.75 0 01-.363.63 13.067 13.067 0 01-6.761 1.873c-2.472 0-4.786-.684-6.76-1.873a.75.75 0 01-.364-.63l-.001-.122zM17.25 19.128l-.001.144a2.25 2.25 0 01-.233.96 14.437 14.437 0 005.414-1.41.75.75 0 00.417-.678v-.119a6.002 6.002 0 00-5.598-5.997z" />
            </svg>
          </div>
          <div class="stat-info">
            <h3>Total Users</h3>
            <p class="stat-value">{{ stats.totalUsers }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon pending-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="stat-info">
            <h3>Pending Verifications</h3>
            <p class="stat-value">{{ stats.pendingVerifications }}</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon approved-icon">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.736-5.23z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="stat-info">
            <h3>Approved Records</h3>
            <p class="stat-value">{{ stats.approvedRecords }}</p>
          </div>
        </div>
      </div>

      <!-- Main Records Card -->
      <div class="records-card">
        <div class="card-header">
          <h3>Verification Records</h3>
          <span class="badge-count">{{ verifications.length }} Total</span>
        </div>

        <div class="table-container">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                @if (isAdmin) {
                  <th>User</th>
                }
                <th>Verification Type</th>
                <th>Requested Date</th>
                <th>Status</th>
                @if (isAdmin) {
                  <th>Actions</th>
                }
              </tr>
            </thead>
            <tbody>
              @if (verifications.length === 0) {
                <tr>
                  <td [attr.colspan]="isAdmin ? 6 : 4" class="empty-state">
                    No verification records found.
                  </td>
                </tr>
              }

              @for (item of verifications; track item._id; let idx = $index) {
                <tr>
                  <td>{{ idx + 1 }}</td>
                  @if (isAdmin) {
                    <td>
                      <div class="user-cell">
                        <strong>{{ item.user?.username }}</strong>
                        <span class="user-sub">{{ item.user?.role }}</span>
                      </div>
                    </td>
                  }
                  <td>
                    <span class="verification-type">{{ item.type }}</span>
                  </td>
                  <td>{{ item.createdAt | date:'mediumDate' }}</td>
                  <td>
                    <span class="status-badge" [class]="item.status.toLowerCase()">
                      {{ item.status }}
                    </span>
                  </td>
                  @if (isAdmin) {
                    <td>
                      <div class="action-buttons">
                        @if (item.status === 'Pending') {
                          <button (click)="updateStatus(item._id, 'Approved')" class="btn-action approve">
                            Approve
                          </button>
                          <button (click)="updateStatus(item._id, 'Rejected')" class="btn-action reject">
                            Reject
                          </button>
                        } @else {
                          <span class="action-completed">Reviewed</span>
                        }
                      </div>
                    </td>
                  }
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    </main>

    <!-- Request Modal Backdrop & Modal -->
    @if (showRequestModal) {
      <div class="modal-backdrop" (click)="closeRequestModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Request Verification</h3>
            <button (click)="closeRequestModal()" class="close-btn">&times;</button>
          </div>
          <form (ngSubmit)="submitVerificationRequest()">
            <div class="modal-body">
              <div class="form-group">
                <label>Verification Document Type</label>
                <select [(ngModel)]="newRequestType" name="type" required>
                  <option value="" disabled selected>Select verification document...</option>
                  <option>PAN Verification</option>
                  <option>Address Check</option>
                  <option>Aadhaar Verification</option>
                  <option>Drivers License Check</option>
                  <option>Passport Review</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" (click)="closeRequestModal()" class="btn-sec">Cancel</button>
              <button type="submit" class="btn-pri" [disabled]="!newRequestType">Submit Request</button>
            </div>
          </form>
        </div>
      </div>
    }
  </div>
  `,
  styles: [`
    .dashboard-wrapper {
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

    .nav-right {
      display: flex;
      align-items: center;
      gap: 20px;
    }

    .user-greeting {
      font-size: 14px;
      color: #94a3b8;
    }

    .role-badge {
      display: inline-block;
      padding: 2px 8px;
      font-size: 11px;
      font-weight: 600;
      background-color: #3b82f6;
      color: white;
      border-radius: 12px;
      margin-left: 6px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .role-badge.admin {
      background-color: #ec4899;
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

    .admin-btn {
      background-color: #10b981;
      color: white;
    }

    .admin-btn:hover {
      background-color: #059669;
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
    .dashboard-content {
      max-width: 1200px;
      margin: 0 auto;
      padding: 40px 20px;
    }

    .content-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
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

    .btn-primary {
      padding: 12px 20px;
      background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
      color: white;
      border: none;
      border-radius: 10px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s ease;
      font-family: inherit;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
    }

    .btn-primary:hover {
      transform: translateY(-1px);
      box-shadow: 0 6px 16px rgba(37, 99, 235, 0.35);
    }

    /* Stats Grid */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 20px;
      margin-bottom: 40px;
    }

    .stat-card {
      background: rgba(30, 41, 59, 0.4);
      border: 1px solid rgba(255, 255, 255, 0.06);
      border-radius: 16px;
      padding: 24px;
      display: flex;
      align-items: center;
      gap: 20px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .stat-icon {
      width: 54px;
      height: 54px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .stat-icon svg {
      width: 26px;
      height: 26px;
    }

    .users-icon {
      background: rgba(59, 130, 246, 0.15);
      color: #3b82f6;
    }

    .pending-icon {
      background: rgba(245, 158, 11, 0.15);
      color: #f59e0b;
    }

    .approved-icon {
      background: rgba(16, 185, 129, 0.15);
      color: #10b981;
    }

    .stat-info h3 {
      font-size: 14px;
      color: #94a3b8;
      margin: 0 0 6px 0;
      font-weight: 500;
    }

    .stat-value {
      font-size: 26px;
      font-weight: 700;
      margin: 0;
      color: #f8fafc;
    }

    /* Table Component styling */
    .records-card {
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

    .user-cell {
      display: flex;
      flex-direction: column;
    }

    .user-sub {
      font-size: 11px;
      color: #64748b;
      margin-top: 2px;
    }

    .verification-type {
      font-weight: 500;
    }

    .status-badge {
      display: inline-flex;
      padding: 4px 10px;
      border-radius: 6px;
      font-size: 12px;
      font-weight: 600;
    }

    .status-badge.approved {
      background: rgba(16, 185, 129, 0.12);
      color: #34d399;
      border: 1px solid rgba(16, 185, 129, 0.2);
    }

    .status-badge.pending {
      background: rgba(245, 158, 11, 0.12);
      color: #fbbf24;
      border: 1px solid rgba(245, 158, 11, 0.2);
    }

    .status-badge.rejected {
      background: rgba(239, 68, 68, 0.12);
      color: #f87171;
      border: 1px solid rgba(239, 68, 68, 0.2);
    }

    .empty-state {
      text-align: center;
      color: #64748b;
      padding: 40px !important;
      font-style: italic;
    }

    /* Actions buttons for Admin */
    .action-buttons {
      display: flex;
      gap: 10px;
    }

    .btn-action {
      padding: 6px 12px;
      font-size: 12px;
      font-weight: 600;
      border: none;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
    }

    .btn-action.approve {
      background-color: #10b981;
      color: white;
    }

    .btn-action.approve:hover {
      background-color: #059669;
    }

    .btn-action.reject {
      background-color: #ef4444;
      color: white;
    }

    .btn-action.reject:hover {
      background-color: #dc2626;
    }

    .action-completed {
      font-size: 13px;
      color: #64748b;
      font-style: italic;
    }

    /* Modal Backdrop & Modal styling */
    .modal-backdrop {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(15, 23, 42, 0.75);
      backdrop-filter: blur(8px);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 100;
      padding: 20px;
    }

    .modal-content {
      width: 100%;
      max-width: 460px;
      background: #1e293b;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 16px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
      animation: modalSlideUp 0.3s ease-out;
      overflow: hidden;
    }

    @keyframes modalSlideUp {
      from { opacity: 0; transform: translateY(15px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .modal-header {
      padding: 20px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .modal-header h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
    }

    .close-btn {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 24px;
      cursor: pointer;
      transition: color 0.2s;
    }

    .close-btn:hover {
      color: white;
    }

    .modal-body {
      padding: 24px;
    }

    .modal-footer {
      padding: 16px 24px;
      background: rgba(15, 23, 42, 0.3);
      border-top: 1px solid rgba(255, 255, 255, 0.08);
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }

    .btn-pri {
      padding: 10px 18px;
      background-color: #3b82f6;
      color: white;
      border: none;
      border-radius: 8px;
      font-weight: 600;
      cursor: pointer;
      font-size: 14px;
      transition: background-color 0.2s;
      font-family: inherit;
    }

    .btn-pri:hover:not(:disabled) {
      background-color: #2563eb;
    }

    .btn-pri:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .btn-sec {
      padding: 10px 18px;
      background: transparent;
      color: #94a3b8;
      border: 1px solid rgba(255, 255, 255, 0.15);
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      font-size: 14px;
      transition: all 0.2s;
      font-family: inherit;
    }

    .btn-sec:hover {
      color: white;
      border-color: rgba(255, 255, 255, 0.3);
      background: rgba(255, 255, 255, 0.05);
    }
  `]
})
export class DashboardComponent implements OnInit {
  currentUser: any = null;
  isAdmin = false;
  verifications: any[] = [];
  stats = {
    totalUsers: 0,
    pendingVerifications: 0,
    approvedRecords: 0
  };

  showRequestModal = false;
  newRequestType = '';

  constructor(
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.apiService.isLoggedIn()) {
      this.router.navigate(['/']);
      return;
    }

    this.currentUser = this.apiService.getCurrentUser();
    this.isAdmin = this.currentUser?.role === 'Admin';
    
    this.loadStats();
    this.loadVerifications();
  }

  loadStats(): void {
    this.apiService.getStats().subscribe({
      next: (data) => {
        this.stats = data;
      },
      error: (err) => {
        console.error('Failed to load stats', err);
      }
    });
  }

  loadVerifications(): void {
    this.apiService.getVerifications().subscribe({
      next: (data) => {
        this.verifications = data;
      },
      error: (err) => {
        console.error('Failed to load verifications', err);
      }
    });
  }

  logout(): void {
    this.apiService.logout();
    this.router.navigate(['/']);
  }

  goAdmin(): void {
    this.router.navigate(['/admin']);
  }

  openRequestModal(): void {
    this.newRequestType = '';
    this.showRequestModal = true;
  }

  closeRequestModal(): void {
    this.showRequestModal = false;
  }

  submitVerificationRequest(): void {
    if (!this.newRequestType) return;

    this.apiService.createVerification(this.newRequestType).subscribe({
      next: (res) => {
        this.closeRequestModal();
        this.loadVerifications();
        this.loadStats();
      },
      error: (err) => {
        alert(err.error?.message || 'Failed to submit verification request.');
      }
    });
  }

  updateStatus(id: string, status: string): void {
    this.apiService.updateVerificationStatus(id, status).subscribe({
      next: (res) => {
        this.loadVerifications();
        this.loadStats();
      },
      error: (err) => {
        alert(err.error?.message || 'Failed to update verification status.');
      }
    });
  }
}