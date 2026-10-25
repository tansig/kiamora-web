import { TestBed } from '@angular/core/testing';

import { AdminLoginComponent } from './admin-login.component';

describe('AdminLoginComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminLoginComponent],
    }).compileComponents();
  });

  function setup() {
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

    const alert = element.querySelector('[role="alert"]');
    expect(alert?.textContent).toContain('valid email');
    expect(element.querySelector('[role="status"]')).toBeNull();
  });

  it('shows the milestone notice for a valid submission without transmitting credentials', () => {
    const { fixture, element, email, password, submit } = setup();

    type(email, 'admin@example.com');
    type(password, 'long-enough-password');
    fixture.detectChanges();
    submit.click();
    fixture.detectChanges();

    expect(element.querySelector('[role="alert"]')).toBeNull();
    const status = element.querySelector('[role="status"]');
    expect(status?.textContent).toContain('Milestone 2');
  });
});
