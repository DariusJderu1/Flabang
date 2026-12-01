import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { Login } from './login.component';
import { AuthService } from '../../../shared/services/auth.service';
import { API_BASE_URL } from '../../../shared/services/api.config';

describe('Login form', () => {
    beforeEach(() => {
        sessionStorage.clear();
        TestBed.configureTestingModule({
            imports: [Login],
            providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
        });
    });

    afterEach(() => {
        TestBed.inject(HttpTestingController).verify();
        TestBed.inject(AuthService).logout();
    });

    function setup() {
        const fixture = TestBed.createComponent(Login);
        fixture.detectChanges();
        const page = fixture.nativeElement as HTMLElement;
        for (const [id, value] of [['email', 'ioana@example.com'], ['password', 'example-password']]) {
            const input = page.querySelector<HTMLInputElement>(`#${id}`)!;
            input.value = value;
            input.dispatchEvent(new Event('input'));
        }
        const submit = () => {
            page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
            fixture.detectChanges();
        };
        return { fixture, page, submit };
    }

    it('prevents duplicate submissions and navigates after success', () => {
        const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
        const { fixture, page, submit } = setup();
        submit();
        expect(page.querySelector('button')!.disabled).toBe(true);
        submit();
        const request = TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/auth/login`);
        request.flush({
            access_token: `header.${btoa(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + 60 }))}.signature`,
            token_type: 'bearer', role: 'VOLUNTEER', user: { id: 4, full_name: 'Ioana' },
        });
        fixture.detectChanges();
        expect(navigate).toHaveBeenCalledWith('/activities');
        expect(page.querySelector<HTMLInputElement>('#password')!.value).toBe('');
    });

    it.each([
        [401, 'Email or password is incorrect.'],
        [500, 'Unable to log in right now.'],
        [0, 'Could not reach the server.'],
    ])('shows the appropriate message for status %s', (status, message) => {
        const { fixture, page, submit } = setup();
        submit();
        const request = TestBed.inject(HttpTestingController).expectOne(`${API_BASE_URL}/auth/login`);
        if (status === 0) request.error(new ProgressEvent('error'));
        else request.flush({}, { status, statusText: 'Error' });
        fixture.detectChanges();
        expect(page.querySelector('[role="alert"]')!.textContent).toContain(message);
        expect(page.querySelector('button')!.disabled).toBe(false);
        expect(TestBed.inject(AuthService).user()).toBeNull();
    });
});
