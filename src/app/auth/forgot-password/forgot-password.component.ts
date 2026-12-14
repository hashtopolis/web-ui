import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  OnInit,
  inject
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { SERV } from '@services/main.config';
import { GlobalService } from '@services/main.service';
import { AlertService } from '@services/shared/alert.service';
import { ThemeService } from '@services/shared/theme.service';

import { emailValidator } from '@src/app/core/_validators/email.validator';
import { HeaderConfig } from '@src/config/default/app/config.model';
import { environment } from '@src/environments/environment';

export interface ForgotPasswordForm {
  username: FormControl<string | null>;
  email: FormControl<string | null>;
}

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false
})
export class ForgotPasswordComponent implements OnInit, AfterViewInit {
  private destroyRef = inject(DestroyRef);
  private gs = inject(GlobalService);
  private alert = inject(AlertService);
  private router = inject(Router);
  private host = inject(ElementRef);
  private themeService = inject(ThemeService);

  forgotForm: FormGroup<ForgotPasswordForm>;

  headerConfig: HeaderConfig;
  isDarkMode = false;

  /** Shows a spinner on the submit button while the request is in flight. */
  isLoading = false;

  constructor() {
    this.headerConfig = environment.config.header;
    this.buildForm();
  }

  ngOnInit(): void {
    this.themeService.isDarkMode$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((isDark) => {
      this.isDarkMode = isDark;
    });
  }

  /**
   * Focus the username field once the view is ready, mirroring the login page.
   */
  ngAfterViewInit(): void {
    setTimeout(() => {
      const input = this.host.nativeElement.querySelector(
        'input-text[formControlName="username"] input'
      ) as HTMLInputElement | null;
      input?.focus();
    });
  }

  /**
   * Builds the reactive form. Email is validated as an email address; both fields are required.
   */
  buildForm(): void {
    this.forgotForm = new FormGroup<ForgotPasswordForm>({
      username: new FormControl<string | null>('', [Validators.required]),
      email: new FormControl<string | null>('', [Validators.required, emailValidator])
    });
  }

  /**
   * Submits the password reset request. HTTP errors surface via the global
   * response interceptor, so we only manage the loading state here.
   */
  onSubmit(): void {
    if (this.forgotForm.invalid) {
      this.forgotForm.markAllAsTouched();
      this.forgotForm.updateValueAndValidity();
      return;
    }

    const username = this.forgotForm.value.username ?? '';
    const email = this.forgotForm.value.email ?? '';

    this.isLoading = true;

    this.gs
      .chelper(SERV.HELPER, 'resetUserPassword', { username, email })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.alert.showSuccessMessage('Password reset requested.');
          this.router.navigate(['/auth']);
        },
        error: () => {
          this.isLoading = false;
        },
        complete: () => {
          this.isLoading = false;
        }
      });
  }
}
