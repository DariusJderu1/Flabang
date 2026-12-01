import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ActivitiesService } from './activities.service';
import { CategoryService } from './category.service';
import { CityService } from './city.service';
import { API_BASE_URL } from './api.config';

describe('Activities API integration', () => {
    let http: HttpTestingController;
    let service: ActivitiesService;
    const event = {
        id: 12, title: 'Cleanup', organization: 'Local NGO', category_id: 3,
        category: 'Social', city: 'Iasi', start_at: '2026-12-10T09:00:00',
        end_at: '2026-12-12T12:00:00', capacity: 20, available_spots: 0,
    };

    beforeEach(() => {
        TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
        http = TestBed.inject(HttpTestingController);
        service = TestBed.inject(ActivitiesService);
    });

    afterEach(() => http.verify());

    it('sends backend parameter names and maps multi-day results without filtering them locally', () => {
        let results: unknown;
        service.getActivities({ city: 'Iasi', categoryId: 3, date: '2026-12-11' })
            .subscribe((value) => results = value);
        const request = http.expectOne((req) => req.url === `${API_BASE_URL}/events`);
        expect(request.request.method).toBe('GET');
        expect(request.request.params.keys().sort()).toEqual(['category_id', 'city', 'date']);
        expect(request.request.params.get('category_id')).toBe('3');
        expect(request.request.params.get('city')).toBe('Iasi');
        expect(request.request.params.get('date')).toBe('2026-12-11');
        request.flush([event]);
        expect(results).toEqual([{
            id: 12, title: 'Cleanup', organizationName: 'Local NGO', category: { id: 3, name: 'Social' },
            city: 'Iasi', startAt: event.start_at, endAt: event.end_at, capacity: 20, availableSeats: 0,
        }]);
    });

    it('omits empty filters and accepts an empty list', () => {
        let results: unknown;
        service.getActivities({ city: '', date: '' }).subscribe((value) => results = value);
        const request = http.expectOne(`${API_BASE_URL}/events`);
        expect(request.request.params.keys()).toEqual([]);
        request.flush([]);
        expect(results).toEqual([]);
    });

    it('loads real details and treats only 404 as not found', () => {
        let details: unknown;
        service.getActivityById(12).subscribe((value) => details = value);
        http.expectOne(`${API_BASE_URL}/events/12`).flush({ ...event, description: 'Help out', address: null });
        expect(details).toMatchObject({ id: 12, description: 'Help out', address: null, availableSeats: 0 });
        service.getActivityById(999).subscribe((value) => details = value);
        http.expectOne(`${API_BASE_URL}/events/999`).flush({}, { status: 404, statusText: 'Not Found' });
        expect(details).toBeNull();
        let status: number | undefined;
        service.getActivityById(12).subscribe({ error: (error) => status = error.status });
        http.expectOne(`${API_BASE_URL}/events/12`).flush({}, { status: 500, statusText: 'Error' });
        expect(status).toBe(500);
    });

    it('propagates search failures instead of showing an empty result', () => {
        let failed = false;
        service.getActivities().subscribe({ error: () => failed = true });
        http.expectOne(`${API_BASE_URL}/events`).error(new ProgressEvent('error'));
        expect(failed).toBe(true);
    });

    it('loads filter options from the API with their database IDs', () => {
        let cities: unknown;
        let categories: unknown;
        TestBed.inject(CityService).getCities().subscribe((value) => cities = value);
        TestBed.inject(CategoryService).getCategories().subscribe((value) => categories = value);
        http.expectOne(`${API_BASE_URL}/cities`).flush([{ id: 4, name: 'Timisoara' }]);
        http.expectOne(`${API_BASE_URL}/categories`).flush([{ id: 5, name: 'Animale' }]);
        expect(cities).toEqual([{ id: 4, name: 'Timisoara' }]);
        expect(categories).toEqual([{ id: 5, name: 'Animale' }]);
    });
});
