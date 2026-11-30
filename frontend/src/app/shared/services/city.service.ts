import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface City {
    id: number;
    name: string;
}

@Injectable({ providedIn: 'root' })
export class CityService {
    getCities(): Observable<City[]> {
        // will be replaced with HttpClient when the API is available.
        return of([
            { id: 1, name: 'Timișoara' },
            { id: 2, name: 'București' },
            { id: 3, name: 'Cluj-Napoca' },
            { id: 4, name: 'Iași' },
        ]);
    }
}
