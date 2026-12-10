// Admin "Settings" page: deposit/withdrawal minimums, maintenance mode (with a duration) and Telegram links.
// Loads GET {journeyApiUrl}/getAdminData. Every Save (Save settings, or a Telegram row's Save) sends the whole
// settings object to POST {journeyApiUrl}/adminUpdate as {updates: {...}}. The maintenance switch only changes the
// page until a Save click.
import { LoaderComponent } from '../components/loader.component';
import { Component, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { AdminSettings } from '../core/models';
import { ToggleComponent } from '../components/toggle.component';

// Quick-pick buttons for the maintenance duration.
const MAINTENANCE_HOUR_PRESETS = [1, 2, 4, 8, 24];
// Allowed maintenance duration: 1 hour to 1 week (the backend checks the same limits).
const MIN_MAINTENANCE_HOURS = 1;
const MAX_MAINTENANCE_HOURS = 168;
const MAX_HOUR_DIGITS = 3;
const MS_PER_HOUR = 3_600_000;

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [LoaderComponent, ToggleComponent],
  template: `
    <!-- Error / loading states -->
    @if (error(); as errorText) { <div class="empty">{{ errorText }}</div> }
    @if (!data() && !error()) { <app-loader label="Loading settings…" /> }
    @if (data()) {
      <!-- Platform card: minimums and maintenance mode -->
      <div class="card-pad">
        <div class="title">Platform</div>

        <div class="setting-row">
          <div class="grow"><div class="setting-title">Minimum deposit (USDT)</div><div class="hint">Applies to USDT and USDC</div></div>
          <input class="field num" inputmode="decimal" [value]="minDeposit" (input)="minDeposit = $any($event.target).value" />
        </div>

        <div class="setting-row">
          <div class="grow"><div class="setting-title">Minimum withdrawal (USDT)</div><div class="hint">Per request</div></div>
          <input class="field num" inputmode="decimal" [value]="minWithdrawal" (input)="minWithdrawal = $any($event.target).value" />
        </div>

        <div class="setting-row top">
          <div class="grow"><div class="setting-title">Maintenance mode</div><div class="hint">Blocks new orders and deposits in the app</div></div>
          <app-toggle [on]="maintenanceOn" [large]="true" onColor="#EA3943" (changed)="maintenanceOn = !maintenanceOn" />
        </div>

        <!-- Maintenance duration (only while maintenance mode is on) -->
        @if (maintenanceOn) {
          <div class="maint-box">
            <div class="setting-row">
              <div class="grow"><div class="setting-title">Duration (hours)</div><div class="hint">The app shows this countdown on the maintenance page</div></div>
              <div class="stepper">
                <button (click)="stepHours(-1)" aria-label="Decrease">−</button>
                <input inputmode="numeric" [value]="hours" (input)="setHours($event)" />
                <button (click)="stepHours(1)" aria-label="Increase">+</button>
              </div>
            </div>
            <div class="chips">
              @for (presetHours of hourPresets; track presetHours) {
                <button class="chip sm" [class.on]="String(presetHours) === hours" (click)="hours = String(presetHours)">{{ presetHours }} h</button>
              }
            </div>
            <div class="until">{{ untilText() }}</div>
          </div>
        }
      </div>

      <!-- Telegram links card: each link has its own Save button -->
      <div class="card-pad">
        <div class="title">Support Links</div>
        @for (channel of channels; track channel.key) {
          <div class="tg-row">
            <div class="tg-label">{{ channel.label }}</div>
            <input class="field tg" placeholder="https://t.me/your_channel" [value]="links[channel.key]"
                   (input)="links[channel.key] = $any($event.target).value" />
            <button class="btn outline save-sm" (click)="saveLink(channel.key, channel.label)">Save</button>
          </div>
        }
      </div>

      <!-- Saves everything on this page -->
      <button class="btn xl white" style="align-self:flex-start" (click)="save()">Save settings</button>
    }
  `,
})
export class SettingsComponent {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  readonly hourPresets = MAINTENANCE_HOUR_PRESETS;
  readonly String = String; // lets the template call String(...)
  readonly channels = [
    { key: 'official', label: 'WhatsApp Support' },
    { key: 'support', label: 'Telegram Support' },
    { key: 'community', label: 'Telegram Channel' },
    { key: 'forgotPassword', label: 'Forgot Password Channel' },
  ];

  data = signal<AdminSettings | null>(null); // the saved settings; null until loaded
  error = signal<string | null>(null);

  // Values being edited in the form (as typed). They are sent to the backend only on Save.
  maintenanceOn = false;
  minDeposit = '';
  minWithdrawal = '';
  hours = '2'; // maintenance duration being edited, as typed
  links: Record<string, string> = { official: '', support: '', community: '', forgotPassword: '' };

  constructor() {
    this.reload();
  }

  // Loads the saved settings and copies them into the form fields.
  reload(): void {
    this.api.adminGet<AdminSettings[]>('/getAdminData').subscribe({
      next: (rows) => {
        const settings = rows[0];
        if (!settings) {
          this.error.set('No settings found');
          return;
        }
        this.data.set(settings);
        this.maintenanceOn = settings.isUnderMaintainance;
        this.minDeposit = String(settings.minimumDeposit);
        this.minWithdrawal = String(settings.minimumWithdrawal);
        this.hours = String(settings.maintenanceDuration);
        this.links = {
          official: settings.telegramLinkOne,
          support: settings.telegramLinkTwo,
          community: settings.telegramLinkThree,
          forgotPassword: settings.telegramLinkFour ?? '',
        };
      },
      error: (error) => this.error.set(errorMessage(error)),
    });
  }

  // The typed duration as a number (0 when the box is empty).
  private hoursAsNumber(): number {
    return parseInt(this.hours, 10) || 0;
  }

  // Typing in the duration box: keep digits only, at most 3.
  setHours(event: Event): void {
    const typed = (event.target as HTMLInputElement).value;
    this.hours = typed.replace(/\D/g, '').slice(0, MAX_HOUR_DIGITS);
  }

  // The − and + buttons: change the duration by one hour, staying within the allowed range.
  stepHours(delta: number): void {
    const next = this.hoursAsNumber() + delta;
    const clamped = Math.min(MAX_MAINTENANCE_HOURS, Math.max(MIN_MAINTENANCE_HOURS, next));
    this.hours = String(clamped);
  }

  // The line under the duration, e.g. "App returns automatically at Nov 20, 09:00 PM" (counted from now).
  untilText(): string {
    const hours = this.hoursAsNumber();
    if (!hours) return 'Set at least 1 hour';
    const endsAt = new Date(Date.now() + hours * MS_PER_HOUR).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    return `App returns automatically at ${endsAt}`;
  }

  // "Save settings": sends the whole settings object.
  save(): void {
    this.saveSettings('Settings saved');
  }

  // A Telegram row's Save button: also sends the whole settings object, with that link as typed.
  saveLink(key: string, label: string): void {
    this.saveSettings(`${label} link saved`);
  }

  // Sends every field of the settings page to adminUpdate, in the same shape the settings API returns.
  private saveSettings(message: string): void {
    const updates = {
      isUnderMaintainance: this.maintenanceOn,
      telegramLinkOne: (this.links['official'] ?? '').trim(),
      telegramLinkTwo: (this.links['support'] ?? '').trim(),
      telegramLinkThree: (this.links['community'] ?? '').trim(),
      telegramLinkFour: (this.links['forgotPassword'] ?? '').trim(),
      minimumDeposit: this.minDeposit.trim(),
      minimumWithdrawal: this.minWithdrawal.trim(),
      maintenanceDuration: this.hoursAsNumber(),
    };
    this.api.adminPost('/adminUpdate', { updates }).subscribe({
      next: () => {
        this.ui.toast(message);
        this.reload();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }
}
