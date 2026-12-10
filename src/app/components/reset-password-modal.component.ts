// Pop-up for setting a user's login password (opened by "Reset password" in the user drawer).
// The User ID is the drawer's user and cannot be edited. The password starts as a random 6-character alphanumeric
// value; the admin can type another one or generate a new one. Submit sends
// POST {journeyApiUrl}/adminChangePassword {userId, password}, then shows the result and closes.
import { Component, inject, input, output, signal } from '@angular/core';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { IconComponent } from './icon.component';

const PASSWORD_LENGTH = 6;
const PASSWORD_CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

// A random alphanumeric password, from the browser's secure random generator.
const randomPassword = (): string => {
  const values = crypto.getRandomValues(new Uint32Array(PASSWORD_LENGTH));
  return Array.from(values, (value) => PASSWORD_CHARACTERS[value % PASSWORD_CHARACTERS.length]).join('');
};

@Component({
  selector: 'app-reset-password-modal',
  standalone: true,
  imports: [IconComponent],
  template: `
    <!-- Dark background above the drawer; clicking it closes the pop-up -->
    <div class="overlay" style="z-index:52;background:rgba(0,0,0,.7)" (click)="closed.emit()"></div>
    <div class="modal" style="z-index:53;width:min(420px, calc(100% - 24px))">
      <div class="row gap12">
        <div class="grow" style="font-size:18px;font-weight:800">Reset password</div>
        <button class="x-btn" (click)="closed.emit()" aria-label="Close">
          <app-icon name="close" [size]="15" [width]="2.4" />
        </button>
      </div>

      <div class="field-col">
        <div class="label">User ID</div>
        <input class="field lg mono" [value]="userId()" readonly style="cursor:default;color:rgba(255,255,255,.7)" />
      </div>

      <div class="field-col">
        <div class="label">New password</div>
        <div class="row gap8">
          <input class="field lg big mono grow" autocomplete="off" spellcheck="false" [value]="password()"
                 (input)="password.set($any($event.target).value)" />
          <button class="btn lg outline" style="flex:none;padding:0 14px" (click)="password.set(newPassword())"
                  aria-label="Generate a new password" title="Generate a new password">
            <app-icon name="reload" [size]="16" [width]="2.2" />
          </button>
        </div>
        <div class="hint">A random 6-character password is filled in. You can change it before submitting.</div>
      </div>

      <div class="actions-end">
        <button class="btn lg outline" (click)="closed.emit()">Cancel</button>
        <button class="btn lg approve" [disabled]="submitting()" (click)="submit()">Submit</button>
      </div>
    </div>
  `,
})
export class ResetPasswordModalComponent {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  userId = input.required<string>(); // the user's UUID, e.g. "100001"
  closed = output<void>();

  readonly newPassword = randomPassword;
  password = signal(randomPassword());
  submitting = signal(false);

  submit(): void {
    const password = this.password().trim();
    if (!password) {
      this.ui.toast('Enter a password');
      return;
    }
    this.submitting.set(true);
    this.api.adminPost('/adminChangePassword', { userId: this.userId(), password }).subscribe({
      next: () => {
        this.submitting.set(false);
        this.ui.toast(`Password changed for UUID ${this.userId()}`);
        this.closed.emit();
      },
      error: (error) => {
        this.submitting.set(false);
        this.ui.toast(errorMessage(error));
      },
    });
  }
}
