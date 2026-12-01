import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

@Component({
    imports: [RouterLink, RouterLinkActive],
    selector: 'app-header',
    styleUrl: './header.component.css',
    templateUrl: './header.component.html',
})
export class Header {
    protected readonly auth = inject(AuthService);
}
