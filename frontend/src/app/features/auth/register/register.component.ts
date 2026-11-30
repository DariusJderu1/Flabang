import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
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

    protected readonly registrationSimulated = signal(false);
    protected readonly cities = signal<City[]>([]);
    protected readonly citiesLoading = signal(false);
    protected readonly citiesFailed = signal(false);

    protected readonly form = new FormGroup({
        fullName: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.pattern(/\S/)],
        }),
        email: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.email],
        }),
        password: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.minLength(8)],
        }),
        phone: new FormControl('', {
            nonNullable: true,
            validators: [Validators.maxLength(20)],
        }),
        city: new FormControl('', { nonNullable: true }),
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

    protected clearConfirmation(): void {
        this.registrationSimulated.set(false);
    }

    protected submit(): void {
        this.registrationSimulated.set(false);
        this.form.markAllAsTouched();

        if(this.form.invalid)
            return;

        // UI simulation, will be replaced with the registration API call later
        this.form.controls.password.reset();
        this.registrationSimulated.set(true);
    }
}
