import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { API_BASE_URL } from './api.config';
import { Observable, of, map, catchError, throwError } from 'rxjs';
import { Category } from './category.service';

export interface Activity {
    id: number;
    title: string;
    organizationName: string;
    category: Category;
    city: string;
    startAt: string;
    endAt: string;
    capacity: number;
    availableSeats: number;
}

export interface ActivityFilters {
    city?: string;
    categoryId?: number;
    // YYYY-MM-DD: a calendar day during the activity (including multi-day events).
    date?: string;
}

export interface ActivityDetails extends Activity {
    description: string | null;
    address: string | null;
}

export interface ActivitiesPageState {
    form: { city: string; categoryId: number | null; date: string };
    appliedFilters: ActivityFilters | null;
    activities: Activity[];
    hasSearched: boolean;
    failed: boolean;
}

interface ApiActivity {
    id: number;
    title: string;
    organization: string;
    category_id: number;
    category: string;
    city: string;
    start_at: string;
    end_at: string;
    capacity: number;
    available_spots: number;
}

interface ApiActivityDetails extends ApiActivity {
    description: string | null;
    address: string | null;
}

function toActivity(event: ApiActivity): Activity {
    return {
        id: event.id,
        title: event.title,
        organizationName: event.organization,
        category: { id: event.category_id, name: event.category },
        city: event.city,
        startAt: event.start_at,
        endAt: event.end_at,
        capacity: event.capacity,
        availableSeats: event.available_spots,
    };
}

@Injectable({ providedIn: 'root' })
export class ActivitiesService {
    private readonly http = inject(HttpClient);
    private pageState: ActivitiesPageState | null = null;

    getPageState(): ActivitiesPageState | null {
        return this.pageState;
    }

    savePageState(state: ActivitiesPageState): void {
        this.pageState = state;
    }

    clearPageState(): void {
        this.pageState = null;
    }

    getActivityById(id: number): Observable<ActivityDetails | null> {
        return this.http.get<ApiActivityDetails>(`${API_BASE_URL}/events/${id}`).pipe(
            map((event) => ({
                ...toActivity(event),
                description: event.description,
                address: event.address,
            })),
            catchError((error: unknown) => error instanceof HttpErrorResponse && error.status === 404
                ? of(null)
                : throwError(() => error)),
        );
    }

    getActivities(filters: ActivityFilters = {}): Observable<Activity[]> {
        let params = new HttpParams();
        if (filters.city) params = params.set('city', filters.city);
        if (filters.categoryId != null) params = params.set('category_id', filters.categoryId);
        if (filters.date) params = params.set('date', filters.date);

        // The backend filters published events and orders them by start_at.
        return this.http.get<ApiActivity[]>(`${API_BASE_URL}/events`, { params }).pipe(
            map((events) => events.map(toActivity)),
        );
    }
}
