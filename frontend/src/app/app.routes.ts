import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'login', pathMatch: 'full' },
    // Temporary routes until the page components are created.
    { path: 'login', children: [] },
    { path: 'register', children: [] },
    { path: 'activities', children: [] },
];
