import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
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

}
