import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

export interface Category {
    id: number;
    name: string;
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
    getCategories(): Observable<Category[]> {
        // Will be replaced with HttpClient when the API is available
        return of([
            { id: 1, name: 'Environment' },
            { id: 2, name: 'Community' },
            { id: 3, name: 'Education' },
            { id: 4, name: 'Animal welfare' },
        ]);
    }
}
