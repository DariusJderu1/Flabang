import { Component, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { finalize } from 'rxjs';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../shared/services/auth.service';

@Component({
    selector: 'app-login',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrl: './login.component.css',
})
export class Login {
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);
    protected readonly errorMessage = signal<string | null>(null);
    protected readonly loading = signal(false);

    protected readonly form = new FormGroup({
        email: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.email],
        }),
        password: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required],
        }),
    });

    protected clearLoginError(): void {
        this.errorMessage.set(null);
    }

    protected submit(): void {
        if (this.loading()) return;
        this.errorMessage.set(null);
        this.form.markAllAsTouched();

        if(this.form.invalid)
            return;

        this.loading.set(true);
        const { email, password } = this.form.getRawValue();
        this.auth.login({ email: email.trim(), password }).pipe(
            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.loading.set(false)),
        ).subscribe({
            next: () => {
                this.form.controls.password.reset();
                void this.router.navigateByUrl('/activities');
            },
            error: (error: unknown) => {
                const status = error instanceof HttpErrorResponse ? error.status : null;
                this.errorMessage.set(status === 401
                    ? 'Email or password is incorrect.'
                    : status === 0
                        ? 'Could not reach the server. Check your connection and try again.'
                        : 'Unable to log in right now. Please try again later.');
            },
        });
    }
}
