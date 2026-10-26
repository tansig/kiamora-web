import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth.service';

/** Request a password reset email. Response is neutral by design. */
@Component({
  selector: 'km-forgot-password',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  template: `
    <section class="reset-wrap">
      <mat-card class="reset-card">
        <mat-card-content>
          <h1 class="reset-title">Reset your password</h1>
          <p class="reset-subtitle">
            Enter the email address of your Kiamora administrator account.
          </p>

          <form class="reset-form" [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input matInput type="email" formControlName="email" autocomplete="email" required />
              @if (form.controls.email.hasError('required')) {
                <mat-error>Email is required.</mat-error>
              } @else if (form.controls.email.hasError('email')) {
                <mat-error>Enter a valid email address.</mat-error>
              }
            </mat-form-field>

            <button matButton="filled" type="submit" class="submit" [disabled]="submitting()">
              {{ submitting() ? 'Sending…' : 'Send reset link' }}
            </button>
          </form>

          @if (confirmation(); as message) {
            <p class="confirmation" role="status">{{ message }}</p>
          }

          <p class="links">
            <a routerLink="/admin/login">Back to sign in</a>
          </p>
        </mat-card-content>
      </mat-card>
    </section>
  `,
  styles: `
    .reset-wrap {
      display: flex;
      justify-content: center;
      padding: 48px 16px;
    }

    .reset-card {
      width: 100%;
      max-width: 420px;
      border-radius: var(--km-radius-admin-card);
      box-shadow: var(--km-shadow-admin);
      padding: 8px;
    }

    .reset-title {
      font-size: 28px;
      color: var(--km-forest-950);
      margin: 8px 0 0;
    }

    .reset-subtitle {
      margin: 0 0 8px;
      font-size: 14px;
      color: var(--km-ink-600);
    }

    .reset-form {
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

    .confirmation {
      margin: 16px 0 0;
      padding: 12px 16px;
      border-radius: var(--km-radius-admin-button);
      background: rgba(35, 132, 95, 0.12);
      color: var(--km-success);
      font-size: 14px;
    }

    .links {
      margin: 16px 0 0;
      font-size: 14px;

      a {
        color: var(--km-forest-700);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  protected readonly submitting = signal(false);
  protected readonly confirmation = signal<string | null>(null);

  protected readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
  });

  protected async onSubmit(): Promise<void> {
    if (this.submitting() || this.form.invalid) {
      this.form.controls.email.markAsTouched();
      return;
    }

    this.submitting.set(true);
    const redirectTo = `${location.origin}/auth/callback?next=/admin/update-password`;
    const confirmation = await this.auth.requestPasswordReset(
      this.form.getRawValue().email.trim(),
      redirectTo,
    );

    this.confirmation.set(confirmation);
    this.submitting.set(false);
    void this.router.navigate(['/admin/login'], {
      queryParams: { notice: confirmation },
    });
  }
}
