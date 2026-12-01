import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { API_BASE_URL } from './api.config';
import { Observable } from 'rxjs';

export interface Category {
    id: number;
    name: string;
}

@Injectable({ providedIn: 'root' })
export class CategoryService {
    private readonly http = inject(HttpClient);

    getCategories(): Observable<Category[]> {
        return this.http.get<Category[]>(`${API_BASE_URL}/categories`);
    }
}
