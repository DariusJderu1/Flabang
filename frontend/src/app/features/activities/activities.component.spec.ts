import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { ActivitiesService } from '../../shared/services/activities.service';
import { Activities } from './activities.component';
import { ActivityDetailsPage } from './activity-details/activity-details.component';

describe('Activities page state', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [provideHttpClient(), provideRouter([
                { path: 'activities', component: Activities },
                { path: 'activities/:id', component: ActivityDetailsPage },
            ])],
        });
    });

    it('restores results and unapplied selections without searching again', async () => {
        const service = TestBed.inject(ActivitiesService);
        const search = vi.spyOn(service, 'getActivities');
        const harness = await RouterTestingHarness.create('/activities');
        const page = harness.routeNativeElement!;
        page.querySelector<HTMLFormElement>('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        harness.detectChanges();
        const count = page.querySelectorAll('.activity-card').length;
        expect(count).toBeGreaterThan(0);

        // Change the draft city without applying it: results must still be the old search.
        const city = page.querySelector<HTMLSelectElement>('#activity-city')!;
        city.value = '';
        city.dispatchEvent(new Event('change'));
        await harness.navigateByUrl('/activities/1');
        await harness.navigateByUrl('/activities');

        expect(harness.routeNativeElement!.querySelector<HTMLSelectElement>('#activity-city')!.value).toBe('');
        expect(harness.routeNativeElement!.querySelectorAll('.activity-card').length).toBe(count);
        expect(search).toHaveBeenCalledTimes(1);
        expect(service.getPageState()?.appliedFilters?.city).toBe('Timișoara');
    });

    it('does not restore old results after Reset', async () => {
        const harness = await RouterTestingHarness.create('/activities');
        harness.routeNativeElement!.querySelector<HTMLFormElement>('form')!
            .dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
        harness.detectChanges();
        harness.routeNativeElement!.querySelector<HTMLButtonElement>('.reset-button')!.click();
        await harness.navigateByUrl('/activities/1');
        await harness.navigateByUrl('/activities');

        expect(harness.routeNativeElement!.querySelectorAll('.activity-card').length).toBe(0);
        expect(harness.routeNativeElement!.textContent).toContain('Choose your filters');
        expect(harness.routeNativeElement!.querySelector<HTMLSelectElement>('#activity-city')!.value).toBe('Timișoara');
    });
});
