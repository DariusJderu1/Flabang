import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ActivitiesService, Activity, ActivityFilters } from '../../shared/services/activities.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { City, CityService } from '../../shared/services/city.service';
import { Category, CategoryService } from '../../shared/services/category.service';

@Component({
    selector: 'app-activities',
    imports: [ReactiveFormsModule, DatePipe, RouterLink],
    templateUrl: './activities.component.html',
    styleUrl: './activities.component.css',
})
export class Activities {
    private readonly activitiesService = inject(ActivitiesService);
    private readonly cityService = inject(CityService);
    private readonly categoryService = inject(CategoryService);
    private readonly destroyRef = inject(DestroyRef);
    private appliedFilters: ActivityFilters | null = null;
    private restoreCity = false;

    protected readonly cities = signal<City[]>([]);
    protected readonly categories = signal<Category[]>([]);
    protected readonly citiesLoading = signal(false);
    protected readonly categoriesLoading = signal(false);
    protected readonly citiesFailed = signal(false);
    protected readonly categoriesFailed = signal(false);
    protected readonly activities = signal<Activity[]>([]);
    protected readonly activitiesLoading = signal(false);
    protected readonly activitiesFailed = signal(false);
    protected readonly hasSearched = signal(false);
    protected readonly searchDisabled = computed(() =>
        this.activitiesLoading() || this.citiesLoading() || this.categoriesLoading() ||
        this.citiesFailed() || this.categoriesFailed()
    );

    protected readonly form = new FormGroup({
        city: new FormControl('', { nonNullable: true }),
        categoryId: new FormControl<number | null>(null),
        date: new FormControl(this.today(), { nonNullable: true }),
    });

    constructor() {
        const saved = this.activitiesService.getPageState();

        if(saved) {
            this.form.setValue(saved.form);
            this.appliedFilters = saved.appliedFilters;
            this.activities.set(saved.activities);
            this.hasSearched.set(saved.hasSearched);
            this.activitiesFailed.set(saved.failed);
            this.restoreCity = true;
        }

        this.loadCities();
        this.loadCategories();

        this.destroyRef.onDestroy(() => {
            this.activitiesService.savePageState({
                form: this.form.getRawValue(),
                appliedFilters: this.appliedFilters,
                activities: this.activities(),
                // An interrupted search must not be restored as an empty result.
                hasSearched: this.hasSearched() && !this.activitiesLoading(),
                failed: this.activitiesFailed(),
            });
        });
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
                    const defaultCity = cities.find((city) => city.name === 'Timisoara' || city.name === 'Timișoara');
                    if (!this.restoreCity) {
                        this.form.controls.city.setValue(defaultCity?.name ?? '');
                    }
                    this.restoreCity = true;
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

    protected applyFilters(): void {
        if (this.searchDisabled()) 
            return;

        const values = this.form.getRawValue();
        const filters: ActivityFilters = {};

        if(values.city) 
            filters.city = values.city;
        if(values.categoryId !== null) 
            filters.categoryId = values.categoryId;
        if(values.date) 
            filters.date = values.date;

        this.hasSearched.set(true);
        this.activitiesLoading.set(true);
        this.activitiesFailed.set(false);
        this.activities.set([]);
        this.appliedFilters = { ...filters };

        this.activitiesService.getActivities(filters)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (activities) => {
                    this.activities.set(activities);
                    this.activitiesLoading.set(false);
                },
                error: () => {
                    this.activitiesLoading.set(false);
                    this.activitiesFailed.set(true);
                },
            });
    }

    protected resetFilters(): void {
        // Wait for an active request to finish before clearing its results.
        if(this.activitiesLoading()) 
            return;

        this.form.reset({
            city: this.cities().find((city) => city.name === 'Timisoara' || city.name === 'Timișoara')?.name ?? '',
            categoryId: null,
            date: this.today(),
        });
        this.activities.set([]);
        this.activitiesFailed.set(false);
        this.hasSearched.set(false);
        this.appliedFilters = null;
        this.activitiesService.clearPageState();
    }

    private today(): string {
        // Use the browser's local day, rather than converting it to UTC.
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${now.getFullYear()}-${month}-${day}`;
    }
}
