import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { API_BASE_URL } from './api.config';

export interface City {
    id: number;
    name: string;
}

@Injectable({ providedIn: 'root' })
export class CityService {
    private readonly http = inject(HttpClient);

    getCities(): Observable<City[]> {
        return this.http.get<City[]>(`${API_BASE_URL}/cities`);
    }

    // Keep demo city names consistent with the activity data until that API is integrated.
    getDemoCities(): Observable<City[]> {
        return of([
            { id: 1, name: 'Timișoara' },
            { id: 2, name: 'București' },
            { id: 3, name: 'Cluj-Napoca' },
            { id: 4, name: 'Iași' },
        ]);
    }
}
