import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'activities', pathMatch: 'full' },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then((module) => module.Login),
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then((module) => module.Register),
    },
    // Temporary route until the page component is created.
    { path: 'activities', children: [] },
];
