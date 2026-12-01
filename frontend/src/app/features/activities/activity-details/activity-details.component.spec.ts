import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { throwError } from 'rxjs';
import { ActivitiesService } from '../../../shared/services/activities.service';
import { ActivityDetailsPage } from './activity-details.component';

describe('Activity details navigation', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideRouter([
                { path: 'activities/:id', component: ActivityDetailsPage },
            ])],
        });
    });

    it('loads details directly from the URL and follows ID changes', async () => {
        const harness = await RouterTestingHarness.create('/activities/1');
        expect(harness.routeNativeElement?.querySelector('h1')?.textContent)
            .toContain('Tree planting in Central Park');
        expect(harness.routeNativeElement?.querySelector<HTMLButtonElement>('button')?.disabled).toBe(true);

        await harness.navigateByUrl('/activities/2');
        expect(harness.routeNativeElement?.querySelector('h1')?.textContent)
            .toContain('Community food packing');
    });

    it('shows not found for missing and malformed IDs', async () => {
        const harness = await RouterTestingHarness.create('/activities/999');
        expect(harness.routeNativeElement?.textContent).toContain('Activity not found');

        await harness.navigateByUrl('/activities/invalid');
        expect(harness.routeNativeElement?.textContent).toContain('Activity not found');
        expect(harness.routeNativeElement?.querySelector('button')).toBeNull();
    });

    it('shows a loading failure separately from a missing activity', async () => {
        TestBed.overrideProvider(ActivitiesService, {
            useValue: { getActivityById: () => throwError(() => new Error('Unavailable')) },
        });
        const harness = await RouterTestingHarness.create('/activities/1');
        expect(harness.routeNativeElement?.textContent).toContain('Unable to load activity');
        expect(harness.routeNativeElement?.textContent).not.toContain('Activity not found');
    });
});
