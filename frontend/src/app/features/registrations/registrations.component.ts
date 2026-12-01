import { Component, DestroyRef, computed, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { Registration, RegistrationsService } from '../../shared/services/registrations.service';

@Component({
    selector: 'app-registrations',
    imports: [DatePipe, RouterLink],
    templateUrl: './registrations.component.html',
    styleUrl: './registrations.component.css',
})
export class Registrations {
    protected readonly auth = inject(AuthService);
    private readonly service = inject(RegistrationsService);
    private readonly router = inject(Router);
    private readonly destroyRef = inject(DestroyRef);

    protected readonly registrations = signal<Registration[]>([]);
    protected readonly loading = signal(false);
    protected readonly failed = signal(false);
    protected readonly counts = computed(() => {
        const totals = { Registered: 0, Cancelled: 0, Attended: 0, Absent: 0 };
        for (const registration of this.registrations()) totals[registration.status]++;
        return totals;
    });

    constructor() {
        effect(() => {
            if (!this.auth.user()) {
                this.registrations.set([]);
                void this.router.navigateByUrl('/activities');
            }
        });
        this.load();
    }

    protected load(): void {
        if (this.loading() || !this.auth.getToken()) return;
        this.loading.set(true);
        this.failed.set(false);
        this.registrations.set([]);
        this.service.getMyRegistrations().pipe(
            takeUntilDestroyed(this.destroyRef),
        ).subscribe({
            next: (registrations) => {
                if (this.auth.user()) this.registrations.set(registrations);
                this.loading.set(false);
            },
            error: () => {
                this.loading.set(false);
                this.failed.set(true);
            },
        });
    }
}
