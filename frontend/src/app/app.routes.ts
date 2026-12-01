import { Routes } from '@angular/router';
import { authGuard } from './shared/services/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: 'activities', pathMatch: 'full' },
    {
        path: 'my-registrations',
        canActivate: [authGuard],
        loadComponent: () => import('./features/registrations/registrations.component').then((module) => module.Registrations),
    },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then((module) => module.Login),
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then((module) => module.Register),
    },
    {
        path: 'activities/:id',
        loadComponent: () => import('./features/activities/activity-details/activity-details.component').then((module) => module.ActivityDetailsPage),
    },
    {
        path: 'activities',
        loadComponent: () => import('./features/activities/activities.component').then((module) => module.Activities),
    },
];
