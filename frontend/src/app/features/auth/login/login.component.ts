import { Component, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
    selector: 'app-login',
    imports: [ReactiveFormsModule, RouterLink],
    templateUrl: './login.component.html',
    styleUrl: './login.component.css',
})
export class Login {
    protected readonly loginFailed = signal(false);

    protected readonly form = new FormGroup({
        email: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required, Validators.email],
        }),
        password: new FormControl('', {
            nonNullable: true,
            validators: [Validators.required],
        }),
    });

    protected clearLoginError(): void {
        this.loginFailed.set(false);
    }

    protected submit(): void {
        this.loginFailed.set(false);
        this.form.markAllAsTouched();

        if(this.form.invalid)
            return;

        // Temporary UI simulation
        this.loginFailed.set(true);
    }
}
