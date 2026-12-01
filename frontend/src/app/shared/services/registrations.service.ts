import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map } from 'rxjs';
import { API_BASE_URL } from './api.config';

interface ApiRegistration {
    id: number;
    registration_id: number;
    title: string;
    organization: string | null;
    city: string;
    start_at: string;
    end_at: string;
    status: 'DRAFT' | 'PUBLISHED' | 'CANCELLED' | 'COMPLETED' | 'REMOVED';
    registration_status: 'REGISTERED' | 'CANCELLED';
    attendance: 'PENDING' | 'PRESENT' | 'ABSENT';
}

export type RegistrationStatus = 'Registered' | 'Cancelled' | 'Attended' | 'Absent';

export interface Registration {
    id: number;
    eventId: number;
    title: string;
    organizationName: string | null;
    city: string;
    startAt: string;
    endAt: string;
    eventStatus: ApiRegistration['status'];
    status: RegistrationStatus;
}

@Injectable({ providedIn: 'root' })
export class RegistrationsService {
    private readonly http = inject(HttpClient);

    getMyRegistrations() {
        return this.http.get<ApiRegistration[]>(`${API_BASE_URL}/registrations/me`).pipe(
            map((rows): Registration[] => rows.map((row) => ({
                id: row.registration_id,
                eventId: row.id,
                title: row.title,
                organizationName: row.organization,
                city: row.city,
                startAt: row.start_at,
                endAt: row.end_at,
                eventStatus: row.status,
                // Attendance is recorded by the organizer, never inferred from the date.
                status: row.registration_status === 'CANCELLED' ? 'Cancelled'
                    : row.attendance === 'PRESENT' ? 'Attended'
                    : row.attendance === 'ABSENT' ? 'Absent' : 'Registered',
            }))),
        );
    }
}
