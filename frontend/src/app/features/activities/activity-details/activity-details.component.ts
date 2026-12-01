import { Component, DestroyRef, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, of, switchMap } from 'rxjs';
import { ActivitiesService, ActivityDetails } from '../../../shared/services/activities.service';

@Component({
    selector: 'app-activity-details',
    imports: [DatePipe, RouterLink],
    templateUrl: './activity-details.component.html',
    styleUrl: './activity-details.component.css',
})
export class ActivityDetailsPage {
    private readonly service = inject(ActivitiesService);
    private readonly route = inject(ActivatedRoute);
    private readonly destroyRef = inject(DestroyRef);

    protected readonly activity = signal<ActivityDetails | null>(null);
    protected readonly loading = signal(true);
    protected readonly failed = signal(false);

    constructor() {
        this.route.paramMap.pipe(
            // Cancel the previous lookup if the user navigates to another activity.
            switchMap((params) => {
                this.loading.set(true);
                this.failed.set(false);
                this.activity.set(null);
                const rawId = params.get('id') ?? '';
                const id = Number(rawId);
                if (!/^\d+$/.test(rawId) || !Number.isSafeInteger(id) || id < 1) {
                    return of(null);
                }

                return this.service.getActivityById(id).pipe(
                    catchError(() => {
                        this.failed.set(true);
                        return of(null);
                    }),
                );
            }),
            takeUntilDestroyed(this.destroyRef),
        ).subscribe((activity) => {
            this.activity.set(activity);
            this.loading.set(false);
        });
    }
}
