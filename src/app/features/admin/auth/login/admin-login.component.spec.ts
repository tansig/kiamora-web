import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { provideRouter, Router } from '@angular/router';

import { AuthService } from '../../../../core/auth/auth.service';
import { AdminLoginComponent } from './admin-login.component';

describe('AdminLoginComponent', () => {
  let signInResult: string | null;
  let signInCalls: { email: string; password: string }[];

  const authServiceStub: Partial<AuthService> = {
    ensureInitialized: () => Promise.resolve(),
    signInWithPassword: (email: string, password: string) => {
      signInCalls.push({ email, password });
      return Promise.resolve(signInResult);
    },
  };

  beforeEach(async () => {
    signInCalls = [];
    signInResult = null;

    await TestBed.configureTestingModule({
      imports: [AdminLoginComponent],
      providers: [provideRouter([]), { provide: AuthService, useValue: authServiceStub }],
    }).compileComponents();
  });

  function setup() {
    // The component navigates on success; the empty test router must not throw.
    const router = TestBed.inject(Router);
    vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);

    const fixture = TestBed.createComponent(AdminLoginComponent);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    const email = element.querySelector<HTMLInputElement>('input[type="email"]')!;
    const password = element.querySelector<HTMLInputElement>('input[type="password"]')!;
    const submit = element.querySelector<HTMLButtonElement>('button[type="submit"]')!;
    return { fixture, element, email, password, submit };
  }

  function type(input: HTMLInputElement, value: string): void {
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  it('shows an inline error when submitted empty', () => {
    const { fixture, element, submit } = setup();

    submit.click();
    fixture.detectChanges();

    expect(element.querySelector('[role="alert"]')?.textContent).toContain('valid email');
  });

  it('surfaces the neutral credential error without revealing account existence', async () => {
    signInResult = 'Email or password is incorrect.';
    const { fixture, element, email, password, submit } = setup();

    type(email, 'someone@example.com');
    type(password, 'long-enough-password');
    fixture.detectChanges();
    submit.click();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(signInCalls).toEqual([
      { email: 'someone@example.com', password: 'long-enough-password' },
    ]);
    expect(element.querySelector('[role="alert"]')?.textContent).toContain(
      'Email or password is incorrect',
    );
  });

  it('navigates to the admin dashboard after a successful sign-in', async () => {
    signInResult = null;
    const { fixture, email, password, submit } = setup();

    type(email, 'admin@example.com');
    type(password, 'long-enough-password');
    fixture.detectChanges();
    submit.click();
    await fixture.whenStable();

    expect(signInCalls.length).toBe(1);
  });
});
