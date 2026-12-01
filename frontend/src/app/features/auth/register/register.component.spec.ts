import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { Register } from './register.component';
import { AuthService } from '../../../shared/services/auth.service';
import { API_BASE_URL } from '../../../shared/services/api.config';
import { authInterceptor } from '../../../shared/services/auth.interceptor';

describe('Create account', () => {
    beforeEach(() => {
        sessionStorage.clear();
        TestBed.configureTestingModule({
            imports: [Register],
            providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()],
        });
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
        TestBed.inject(AuthService).logout();
    });

    function setup(citiesFail = false) {
        const fixture = TestBed.createComponent(Register);
        fixture.detectChanges();
        const http = TestBed.inject(HttpTestingController);
        const cities = http.expectOne(`${API_BASE_URL}/cities`);
        if (citiesFail) cities.error(new ProgressEvent('error'));
        else cities.flush([{ id: 1, name: 'Timisoara' }]);
        fixture.detectChanges();
        const page = fixture.nativeElement as HTMLElement;
        function input(id: string, value: string) {
            const element = page.querySelector<HTMLInputElement>(`#${id}`)!;
            element.value = value;
            element.dispatchEvent(new Event('input'));
        }
        input('full-name', 'Test User');
        input('register-email', 'test@example.com');
        input('register-password', '123456');
        function submit() {
            page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
            fixture.detectChanges();
        }
        return { fixture, http, page, input, submit };
    }

    it.each(['Volunteer', 'Organizer'])('registers a %s with API fields and logs them in', (role) => {
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
        const { fixture, http, page, input, submit } = setup();
        input('phone', '0712345678');
        const city = page.querySelector<HTMLSelectElement>('#city')!;
        city.value = 'Timisoara';
        city.dispatchEvent(new Event('change'));
        page.querySelector<HTMLInputElement>(`input[value="${role}"]`)!.click();
        submit();
        expect(page.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(true);
        submit();
        const request = http.expectOne(`${API_BASE_URL}/auth/register`);
        expect(request.request.method).toBe('POST');
        expect(request.request.headers.has('Authorization')).toBe(false);
        expect(request.request.body).toEqual({
            full_name: 'Test User', email: 'test@example.com', password: '123456',
            phone: '0712345678', city: 'Timisoara', role,
        });
        request.flush({
            access_token: `header.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 60 }))}.signature`,
            token_type: 'bearer', role: role.toUpperCase(), user: { id: 10, full_name: 'Test User' },
        }, { status: 201, statusText: 'Created' });
        fixture.detectChanges();
        expect(TestBed.inject(AuthService).user()?.id).toBe(10);
        expect(sessionStorage.getItem('flabang.auth')).not.toContain('123456');
        expect(navigate).toHaveBeenCalledWith('/activities');
        expect(page.querySelector<HTMLInputElement>('#register-password')!.value).toBe('');
    });

    it.each([
        [409, 'An account with this email already exists.'],
        [422, 'Some account details were rejected.'],
        [500, 'Unable to create your account right now.'],
        [0, 'Could not reach the server.'],
    ])('handles status %s without losing entered data', (status, message) => {
        const { fixture, http, page, submit } = setup();
        submit();
        const request = http.expectOne(`${API_BASE_URL}/auth/register`);
        if (status === 0) request.error(new ProgressEvent('error'));
        else request.flush({}, { status, statusText: 'Error' });
        fixture.detectChanges();
        expect(page.textContent).toContain(message);
        expect(page.querySelector<HTMLInputElement>('#register-email')!.value).toBe('test@example.com');
        expect(page.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled).toBe(false);
        expect(TestBed.inject(AuthService).user()).toBeNull();
    });

    it('can submit without optional fields when cities cannot be loaded', () => {
        const { http, submit } = setup(true);
        submit();
        const request = http.expectOne(`${API_BASE_URL}/auth/register`);
        expect(request.request.body.phone).toBeNull();
        expect(request.request.body.city).toBeNull();
        request.flush({}, { status: 409, statusText: 'Conflict' });
    });

    it('rejects short passwords and names beyond the backend limit', () => {
        const { http, input, submit } = setup();
        input('register-password', '12345');
        submit();
        http.expectNone(`${API_BASE_URL}/auth/register`);
        input('register-password', '123456');
        input('full-name', 'x'.repeat(101));
        submit();
        http.expectNone(`${API_BASE_URL}/auth/register`);
    });
});
