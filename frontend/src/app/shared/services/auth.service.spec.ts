import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { API_BASE_URL } from './api.config';
import { AuthService, AuthSession } from './auth.service';
import { authInterceptor } from './auth.interceptor';

describe('Authentication', () => {
    let http: HttpTestingController;
    const session = (): AuthSession => ({
        access_token: `header.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 60 }))}.signature`,
        token_type: 'bearer', role: 'VOLUNTEER', user: { id: 4, full_name: 'Ioana' },
    });

    beforeEach(() => {
        sessionStorage.clear();
        TestBed.configureTestingModule({ providers: [
            provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting(),
        ] });
        http = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        http.verify();
        TestBed.inject(AuthService).logout();
        vi.useRealTimers();
    });

    function login(): AuthSession {
        const result = session();
        TestBed.inject(AuthService).login({ email: 'ioana@example.com', password: 'test-password' }).subscribe();
        const request = http.expectOne(`${API_BASE_URL}/auth/login`);
        expect(request.request.method).toBe('POST');
        expect(request.request.headers.has('Authorization')).toBe(false);
        expect(request.request.body).toEqual({ email: 'ioana@example.com', password: 'test-password' });
        request.flush(result);
        return result;
    }

    it('stores the returned session without storing the password and clears it on logout', () => {
        login();
        const auth = TestBed.inject(AuthService);
        expect(auth.user()?.full_name).toBe('Ioana');
        expect(sessionStorage.getItem('flabang.auth')).not.toContain('test-password');
        auth.logout();
        expect(auth.user()).toBeNull();
        expect(auth.getToken()).toBeNull();
        expect(sessionStorage.getItem('flabang.auth')).toBeNull();
    });

    it('restores a valid session after reload', () => {
        const saved = session();
        sessionStorage.setItem('flabang.auth', JSON.stringify(saved));
        expect(TestBed.inject(AuthService).getToken()).toBe(saved.access_token);
    });

    it('discards malformed stored sessions', () => {
        sessionStorage.setItem('flabang.auth', '{broken');
        expect(TestBed.inject(AuthService).user()).toBeNull();
        expect(sessionStorage.getItem('flabang.auth')).toBeNull();
    });

    it('logs out when the token expires', () => {
        vi.useFakeTimers();
        login();
        vi.advanceTimersByTime(60_000);
        expect(TestBed.inject(AuthService).user()).toBeNull();
        expect(sessionStorage.getItem('flabang.auth')).toBeNull();
    });

    it('sends the token only to our API and clears the session on authenticated 401', () => {
        const saved = login();
        const client = TestBed.inject(HttpClient);
        for (const url of ['https://example.com/api/events', 'http://localhost:8000/api-other']) {
            client.get(url).subscribe();
            const request = http.expectOne(url);
            expect(request.request.headers.has('Authorization')).toBe(false);
            request.flush({});
        }
        client.get(`${API_BASE_URL}/registrations/me`).subscribe({ error: () => {} });
        const request = http.expectOne(`${API_BASE_URL}/registrations/me`);
        expect(request.request.headers.get('Authorization')).toBe(`Bearer ${saved.access_token}`);
        request.flush({}, { status: 401, statusText: 'Unauthorized' });
        expect(TestBed.inject(AuthService).user()).toBeNull();
    });

    it('keeps the session on forbidden access', () => {
        login();
        TestBed.inject(HttpClient).get(`${API_BASE_URL}/registrations/me`).subscribe({ error: () => {} });
        http.expectOne(`${API_BASE_URL}/registrations/me`).flush({}, { status: 403, statusText: 'Forbidden' });
        expect(TestBed.inject(AuthService).user()).not.toBeNull();
    });
});
