import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';
import { AuthService } from '../../../shared/services/auth.service';
import { City, CityService } from '../../../shared/services/city.service';

@Component({
    selector: 'app-register',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './register.component.html',
    styleUrl: './register.component.css',
})
export class Register {
    private readonly cityService = inject(CityService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly auth = inject(AuthService);
    private readonly router = inject(Router);

    protected readonly errorMessage = signal<string | null>(null);
    protected readonly loading = signal(false);
    protected readonly cities = signal<City[]>([]);
    protected readonly citiesLoading = signal(false);
    protected readonly citiesFailed = signal(false);

    protected readonly form = new FormGroup({
        fullName: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.pattern(/\S/), Validators.maxLength(100)],
        }),
        email: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.email, Validators.minLength(3), Validators.maxLength(255)],
        }),
        password: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.minLength(6)],
        }),
        phone: new FormControl('', {
            nonNullable: true,
            validators: [Validators.maxLength(20)],
        }),
        city: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(100)] }),
        role: new FormControl<'Volunteer' | 'Organizer'>('Volunteer', {
            nonNullable: true,
            validators: [Validators.required, Validators.pattern(/^(Volunteer|Organizer)$/)],
        }),
    });

    constructor() {
        this.loadCities();
    }

    protected loadCities(): void {
        if(this.citiesLoading()) 
            return;

        this.citiesLoading.set(true);
        this.citiesFailed.set(false);
        this.form.controls.city.disable();

        this.cityService.getCities()
            // stop the subscription when the user leaves the page or the component is destroyed
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({ // You receive the message, do the following when it comes
                next: (cities) => { // When the service provides the list (cities param represents the list received)
                    this.cities.set(cities);
                    this.citiesLoading.set(false);
                    this.form.controls.city.enable();
                },
                error: () => {
                    this.citiesLoading.set(false);
                    this.citiesFailed.set(true);
                },
            });
    }

    protected clearError(): void {
        this.errorMessage.set(null);
    }

    protected submit(): void {
        if (this.loading()) return;
        this.errorMessage.set(null);
        this.form.markAllAsTouched();

        if(this.form.invalid)
            return;

        const values = this.form.getRawValue();
        this.loading.set(true);
        this.auth.register({
            full_name: values.fullName.trim(),
            email: values.email.trim(),
            password: values.password,
            phone: values.phone.trim() || null,
            city: this.form.controls.city.disabled ? null : values.city || null,
            role: values.role,
        }).pipe(
            takeUntilDestroyed(this.destroyRef),
            finalize(() => this.loading.set(false)),
        ).subscribe({
            next: () => {
                this.form.controls.password.reset();
                void this.router.navigateByUrl('/activities');
            },
            error: (error: unknown) => {
                const status = error instanceof HttpErrorResponse ? error.status : null;
                this.errorMessage.set(status === 409
                    ? 'An account with this email already exists. Log in or use another email.'
                    : status === 422
                        ? 'Some account details were rejected. Check your entries and try again.'
                        : status === 0
                            ? 'Could not reach the server. Check your connection and try again.'
                            : 'Unable to create your account right now. Please try again later.');
            },
        });
    }
}
