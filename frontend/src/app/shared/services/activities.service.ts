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

// Keep two demonstration activities on today's local date for the default search.
function todayAt(time: string): string {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    return `${now.getFullYear()}-${month}-${day}T${time}:00`;
}

// Demonstration data representing published activities returned by the API.
// Date filtering uses the event's local day. Today's examples use browser-local time.
const MOCK_ACTIVITIES: ActivityDetails[] = [
    {
        id: 1,
        address: 'Central Park, main entrance, Splaiul Nicolae Titulescu 1',
        description: 'Help us plant young trees and care for the green spaces in Central Park. We will work in small groups to prepare the soil, plant saplings and water the new trees.\n\nNo experience is needed. Green Steps NGO provides tools, gloves and a short safety briefing. Wear comfortable clothes and closed-toe shoes, and bring drinking water.\n\nMeet at the main park entrance at 08:50.',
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
        address: 'Community centre, main entrance',
        description: 'Help sort donated food and pack parcels for local families. Volunteers will work together to check supplies and prepare packages.\n\nNo experience is needed. The team will explain the tasks on arrival. Please wear comfortable clothing and closed-toe shoes.',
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
        address: 'Bega riverside, meeting point by the pedestrian bridge',
        description: 'Join a small group to collect litter along the riverside and help protect local green spaces.\n\nGloves and collection bags are provided. Bring drinking water and wear shoes suitable for walking outdoors.',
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
        address: 'Community library, workshop room',
        description: 'Support a reading workshop for children through stories and small group activities.\n\nThe organizer provides the books and guides volunteers throughout the session.',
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
        address: 'Animal shelter, reception area',
        description: 'Help the shelter team prepare supplies and clean shared areas. Tasks involving animals will be supervised by shelter staff.\n\nWear practical clothing and follow the safety instructions provided on arrival.',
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
        address: 'Neighborhood community centre, front entrance',
        description: 'Help clean shared outdoor spaces with local volunteers. We will collect litter and sort recyclable materials.\n\nEquipment is provided. Bring drinking water and clothing suitable for the weather.',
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
    // Kept only in memory: navigating away preserves it, a browser refresh clears it.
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
        // Replace with GET /api/events/{id} when the API is available.
        return of(MOCK_ACTIVITIES.find((activity) => activity.id === id) ?? null);
    }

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
