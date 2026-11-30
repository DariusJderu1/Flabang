import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then((module) => module.Login),
    },
    // Temporary routes until the page components are created.
    { path: 'register', children: [] },
    { path: 'activities', children: [] },
];
