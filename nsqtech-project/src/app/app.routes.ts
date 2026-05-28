import { Routes } from '@angular/router';

import { Login } from './pages/login/login';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { Admin } from './pages/admin/admin';

export const routes: Routes = [

  {
    path: '',
    component: Login
  },

  {
    path: 'dashboard',
    component: DashboardComponent
  },

  {
    path: 'admin',
    component: Admin
  }

];