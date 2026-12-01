import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface AuthSession {
    access_token: string;
    token_type: 'bearer';
    role: 'VOLUNTEER' | 'ORGANIZER' | 'ADMIN';
    user: { id: number; full_name: string };
}

const STORAGE_KEY = 'flabang.auth';

export interface RegisterRequest {
    full_name: string;
    email: string;
    password: string;
    phone: string | null;
    city: string | null;
    role: 'Volunteer' | 'Organizer';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly http = inject(HttpClient);
    private readonly session = signal<AuthSession | null>(null);
    private expirationTimer: ReturnType<typeof setTimeout> | undefined;

    readonly user = computed(() => this.session()?.user ?? null);
    readonly role = computed(() => this.session()?.role ?? null);

    constructor() {
        try {
            const stored = sessionStorage.getItem(STORAGE_KEY);

            if(stored) {
                const session = JSON.parse(stored) as AuthSession;

                if(session.token_type !== 'bearer' ||
                    !['VOLUNTEER', 'ORGANIZER', 'ADMIN'].includes(session.role) ||
                    !Number.isInteger(session.user?.id) || typeof session.user?.full_name !== 'string') {
                    throw new Error('Invalid stored session');
                }
                this.setSession(session);
            }

        } catch {
            this.logout();
        }
    }

    login(credentials: { email: string; password: string }) {
        return this.http.post<AuthSession>(`${API_BASE_URL}/auth/login`, credentials).pipe(
            tap((session) => this.setSession(session)),
        );
    }

    register(data: RegisterRequest) {
        return this.http.post<AuthSession>(`${API_BASE_URL}/auth/register`, data).pipe(
            tap((session) => this.setSession(session)),
        );
    }

    getToken(): string | null {
        const token = this.session()?.access_token;
        
        if(!token) 
            return null;

        if(this.expiresAt(token) <= Date.now()) {
            this.logout();
            return null;
        }

        return token;
    }

    logout(): void {
        clearTimeout(this.expirationTimer);
        this.session.set(null);
        try {
            sessionStorage.removeItem(STORAGE_KEY);
        } catch {

        }
    }

    private setSession(session: AuthSession): void {
        const remaining = this.expiresAt(session.access_token) - Date.now();

        if(remaining <= 0) {
            this.logout();
            throw new Error('Invalid or expired session');
        }

        clearTimeout(this.expirationTimer);
        this.session.set(session);
        this.expirationTimer = setTimeout(() => this.logout(), remaining);

        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        } catch {
    
        }
    }

    private expiresAt(token: string): number {
        try {
            const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
            return typeof payload.exp === 'number' && Number.isFinite(payload.exp) ? payload.exp * 1000 : 0;
        } catch {
            return 0;
        }
    }
}
