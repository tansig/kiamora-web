import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth.service';

/**
 * Administrator sign-in. Supabase email/password authentication through the
 * SSR-safe browser client; sessions live in HTTP-only cookies. No public
 * sign-up exists anywhere in the system.
 */
@Component({
  selector: 'km-admin-login',
  imports: [
    ReactiveFormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
  ],
  templateUrl: './admin-login.component.html',
  styleUrl: './admin-login.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdminLoginComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly auth = inject(AuthService);

  protected readonly submitting = signal(false);
  protected readonly errorMessage = signal<string | null>(
    (this.route.snapshot.queryParamMap.get('error') ?? null),
  );
  protected readonly infoMessage = signal<string | null>(
    (this.route.snapshot.queryParamMap.get('notice') ?? null),
  );

  protected readonly form = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected async onSubmit(): Promise<void> {
    if (this.submitting()) {
      return;
    }

    this.errorMessage.set(null);
    this.infoMessage.set(null);

    if (this.form.invalid) {
      this.errorMessage.set(
        'Enter a valid email address and a password of at least 8 characters.',
      );
      return;
    }

    this.submitting.set(true);
    const { email, password } = this.form.getRawValue();
    const error = await this.auth.signInWithPassword(email.trim(), password);
    this.submitting.set(false);

    if (error) {
      this.errorMessage.set(error);
      return;
    }

    const requestedPath = this.route.snapshot.queryParamMap.get('next');
    const safeNext =
      requestedPath && requestedPath.startsWith('/') && !requestedPath.startsWith('//')
        ? requestedPath
        : '/admin';
    void this.router.navigateByUrl(safeNext);
  }
}
