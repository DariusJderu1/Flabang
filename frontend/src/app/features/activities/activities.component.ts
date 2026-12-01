import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { City, CityService } from '../../shared/services/city.service';
import { Category, CategoryService } from '../../shared/services/category.service';

@Component({
    selector: 'app-activities',
    imports: [ReactiveFormsModule],
    templateUrl: './activities.component.html',
    styleUrl: './activities.component.css',
})
export class Activities {
    private readonly cityService = inject(CityService);
    private readonly categoryService = inject(CategoryService);
    private readonly destroyRef = inject(DestroyRef);

    protected readonly cities = signal<City[]>([]);
    protected readonly categories = signal<Category[]>([]);
    protected readonly citiesLoading = signal(false);
    protected readonly categoriesLoading = signal(false);
    protected readonly citiesFailed = signal(false);
    protected readonly categoriesFailed = signal(false);

    protected readonly form = new FormGroup({
        city: new FormControl('', { nonNullable: true }),
        categoryId: new FormControl<number | null>(null),
        date: new FormControl(this.today(), { nonNullable: true }),
    });

    constructor() {
        this.loadCities();
        this.loadCategories();
    }

    protected loadCities(): void {
        if(this.citiesLoading()) 
            return;

        this.citiesLoading.set(true);
        this.citiesFailed.set(false);
        this.form.controls.city.disable();

        this.cityService.getCities()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (cities) => {
                    this.cities.set(cities);
                    const defaultCity = cities.find((city) => city.name === 'Timișoara');
                    this.form.controls.city.setValue(defaultCity?.name ?? '');
                    this.form.controls.city.enable();
                    this.citiesLoading.set(false);
                },
                error: () => {
                    this.citiesLoading.set(false);
                    this.citiesFailed.set(true);
                },
            });
    }

    protected loadCategories(): void {
        if(this.categoriesLoading()) 
            return;

        this.categoriesLoading.set(true);
        this.categoriesFailed.set(false);
        this.form.controls.categoryId.disable();

        this.categoryService.getCategories()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (categories) => {
                    this.categories.set(categories);
                    this.form.controls.categoryId.enable();
                    this.categoriesLoading.set(false);
                },
                error: () => {
                    this.categoriesLoading.set(false);
                    this.categoriesFailed.set(true);
                },
            });
    }

    private today(): string {
        // Use the browser's local day, rather than converting it to UTC.
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${now.getFullYear()}-${month}-${day}`;
    }
}
