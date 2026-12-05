import { Routes } from '@angular/router';
import { authGuard, guestGuard, supervisorGuard } from './core/auth/auth.guards';
import { Shell } from './layout/shell/shell';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    title: 'Sign in · Copilot',
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'ask' },
      {
        path: 'ask',
        title: 'Ask · Copilot',
        loadComponent: () => import('./features/copilot/ask/ask').then((m) => m.Ask),
      },
      {
        path: 'requests',
        title: 'My requests · Copilot',
        loadComponent: () =>
          import('./features/requests/request-list/request-list').then((m) => m.RequestList),
      },
      {
        path: 'requests/new',
        title: 'New request · Copilot',
        loadComponent: () =>
          import('./features/requests/request-form/request-form').then((m) => m.RequestForm),
      },
      {
        path: 'requests/:id',
        title: 'Request · Copilot',
        loadComponent: () =>
          import('./features/requests/request-detail/request-detail').then((m) => m.RequestDetail),
      },
      {
        path: 'approvals',
        canActivate: [supervisorGuard],
        title: 'Approvals · Copilot',
        loadComponent: () =>
          import('./features/approvals/approval-queue/approval-queue').then((m) => m.ApprovalQueue),
      },
      {
        path: 'approvals/:id',
        canActivate: [supervisorGuard],
        title: 'Review · Copilot',
        loadComponent: () =>
          import('./features/approvals/approval-review/approval-review').then(
            (m) => m.ApprovalReview,
          ),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
