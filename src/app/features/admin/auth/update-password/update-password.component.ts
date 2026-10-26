import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth.service';

/** Set a new password after the recovery/invitation email link. */
@Component({
  selector: 'km-update-password',
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <section class="update-wrap">
      <mat-card class="update-card">
        <mat-card-content>
          <h1 class="update-title">Choose a new password</h1>
          <p class="update-subtitle">Use at least 8 characters.</p>

          <form class="update-form" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <mat-form-field appearance="outline">
              <mat-label>New password</mat-label>
              <input
                matInput
                type="password"
                formControlName="password"
                autocomplete="new-password"
                required
              />
              @if (form.controls.password.hasError('required')) {
                <mat-error>Password is required.</mat-error>
              } @else if (form.controls.password.hasError('minlength')) {
                <mat-error>Password must be at least 8 characters.</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Confirm new password</mat-label>
              <input
                matInput
                type="password"
                formControlName="confirm"
                autocomplete="new-password"
                required
              />
              @if (form.hasError('passwordMismatch')) {
                <mat-error>Passwords do not match.</mat-error>
              }
            </mat-form-field>

            @if (errorMessage(); as message) {
              <p class="form-error" role="alert">{{ message }}</p>
            }

            <button matButton="filled" type="submit" class="submit" [disabled]="submitting()">
              {{ submitting() ? 'Saving…' : 'Save new password' }}
            </button>
          </form>
        </mat-card-content>
      </mat-card>
    </section>
  `,
  styles: `
    .update-wrap {
      display: flex;
      justify-content: center;
      padding: 48px 16px;
    }

    .update-card {
      width: 100%;
      max-width: 420px;
      border-radius: var(--km-radius-admin-card);
      box-shadow: var(--km-shadow-admin);
      padding: 8px;
    }

    .update-title {
      font-size: 28px;
      color: var(--km-forest-950);
      margin: 8px 0 0;
    }

    .update-subtitle {
      margin: 0 0 8px;
      font-size: 14px;
      color: var(--km-ink-600);
    }

    .update-form {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding-top: 8px;
    }

    .submit {
      align-self: flex-start;
      min-height: var(--km-tap-target);
      margin-top: 8px;
      background: var(--km-forest-900);
      color: var(--km-ivory-50);
    }

    .form-error {
      margin: 4px 0 0;
      color: var(--km-danger);
      font-size: 14px;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UpdatePasswordComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(null);

  protected readonly form = this.formBuilder.nonNullable.group(
    {
      password: ['', [Validators.required, Validators.minLength(8)]],
      confirm: ['', [Validators.required]],
    },
    {
      validators: (group): { passwordMismatch: true } | null =>
        group.get('password')?.value === group.get('confirm')?.value
          ? null
          : { passwordMismatch: true },
    },
  );

  protected async onSubmit(): Promise<void> {
    if (this.submitting() || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.errorMessage.set(null);
    this.submitting.set(true);

    const error = await this.auth.updatePassword(this.form.getRawValue().password);
    this.submitting.set(false);

    if (error) {
      this.errorMessage.set(error);
      return;
    }

    void this.router.navigate(['/admin']);
  }
}
