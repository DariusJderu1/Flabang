import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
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
    // YYYY-MM-DD: the calendar day on which the activity starts.
    date?: string;
}

// Keep two demonstration activities on today's local date for the default search.
function todayAt(time: string): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}T${time}:00`;
}

// Demonstration data representing published activities returned by the API.
// Date filtering uses the event's local day. Today's examples use browser-local time.
const MOCK_ACTIVITIES: Activity[] = [
    {
        id: 1,
        title: 'Tree planting in Central Park',
        organizationName: 'Green Steps NGO',
        category: { id: 1, name: 'Environment' },
        city: 'Timișoara',
        startAt: todayAt('09:00'),
        endAt: todayAt('12:00'),
        capacity: 20,
        availableSeats: 2,
    },
    {
        id: 2,
        title: 'Community food packing',
        organizationName: 'Helping Hands NGO',
        category: { id: 2, name: 'Community' },
        city: 'Timișoara',
        startAt: todayAt('10:00'),
        endAt: todayAt('13:00'),
        capacity: 15,
        availableSeats: 6,
    },
    {
        id: 3,
        title: 'Riverside litter pick',
        organizationName: 'Green Steps NGO',
        category: { id: 1, name: 'Environment' },
        city: 'Timișoara',
        startAt: '2027-04-17T09:00:00+03:00',
        endAt: '2027-04-17T11:00:00+03:00',
        capacity: 12,
        availableSeats: 8,
    },
    {
        id: 4,
        title: 'Reading workshop for children',
        organizationName: 'Learning Together NGO',
        category: { id: 3, name: 'Education' },
        city: 'București',
        startAt: '2027-04-12T14:00:00+03:00',
        endAt: '2027-04-12T16:00:00+03:00',
        capacity: 10,
        availableSeats: 0,
    },
    {
        id: 5,
        title: 'Animal shelter support',
        organizationName: 'Animal Friends NGO',
        category: { id: 4, name: 'Animal welfare' },
        city: 'Cluj-Napoca',
        startAt: '2027-04-15T10:00:00+03:00',
        endAt: '2027-04-15T13:00:00+03:00',
        capacity: 8,
        availableSeats: 3,
    },
    {
        id: 6,
        title: 'Neighborhood cleanup',
        organizationName: 'Green Steps NGO',
        category: { id: 1, name: 'Environment' },
        city: 'Iași',
        startAt: '2027-04-12T08:00:00+03:00',
        endAt: '2027-04-12T10:00:00+03:00',
        capacity: 25,
        availableSeats: 12,
    },
];

@Injectable({ providedIn: 'root' })
export class ActivitiesService {
    getActivities(filters: ActivityFilters = {}): Observable<Activity[]> {
        // Replace local filtering with GET /api/events query params when the API is available.
        const activities = MOCK_ACTIVITIES.filter((activity) =>
            (!filters.city || activity.city === filters.city) &&
            (filters.categoryId === undefined || activity.category.id === filters.categoryId) &&
            (!filters.date || activity.startAt.slice(0, 10) === filters.date)
        );

        activities.sort((first, second) =>
            Date.parse(first.startAt) - Date.parse(second.startAt)
        );

        return of(activities);
    }
}
