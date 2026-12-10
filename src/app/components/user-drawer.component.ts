// Side panel with one user's details, opened from the Users page.
// The user comes in as `user` (a row of the Users list, POST {journeyApiUrl}/adminAvengers {screen: "Users"}).
// Tab "Profile & wallets": account facts, a form to credit/debit a wallet, and Reset password / Freeze buttons
// (Reset password opens a pop-up that calls POST {journeyApiUrl}/adminChangePassword; Freeze calls
// POST {journeyApiUrl}/adminUpdateUserStatus).
// Tab "Team": the team stats, who invited the user, and the team levels.
// After a change it emits `changed` so the Users list reloads (and the drawer gets the new values).
import { Component, OnInit, computed, inject, input, output, signal } from '@angular/core';
import { NgStyle } from '@angular/common';
import { Observable } from 'rxjs';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { TeamLevel, UserRow } from '../core/models';
import { KYC_LABEL, KYC_TAG, dateOnly, dialCodeOf, fmt, initials, tagStyle } from '../core/format';
import { IconComponent } from './icon.component';
import { pointsFromMembers, starLabelOf } from '../core/points';
import { ResetPasswordModalComponent } from './reset-password-modal.component';

type Tab = 'profile' | 'team';
type WalletKey = 'flexible' | 'active';

// The two wallets a user has: display name, which UserRow field holds its balance, and the `screen`
// that adminTransactionAvengers uses for it (Deposit = Active strategy, Withdraw = Flexible).
const WALLETS: Record<WalletKey, { name: string; field: 'flexBalance' | 'activeBalance'; screen: 'Deposit' | 'Withdraw' }> = {
  flexible: { name: 'Flexible wallet', field: 'flexBalance', screen: 'Withdraw' },
  active: { name: 'Active strategy wallet', field: 'activeBalance', screen: 'Deposit' },
};

@Component({
  selector: 'app-user-drawer',
  standalone: true,
  imports: [IconComponent, NgStyle, ResetPasswordModalComponent],
  template: `
    <!-- Dark background; clicking it closes the drawer -->
    <div class="overlay" style="z-index:50" (click)="closed.emit()"></div>
    <aside class="sheet">
      <div class="sheet-body">
        <!-- Header: avatar, email, UUID, close button -->
        <div class="row gap12">
          <div class="avatar lg grad">{{ initials(user().name) }}</div>
          <div class="grow">
            <div class="h-phone">{{ user().email }}</div>
            <div class="uuid-line">UUID {{ user().uuid }}</div>
          </div>
          <button class="x-btn" (click)="closed.emit()" aria-label="Close">
            <app-icon name="close" [size]="15" [width]="2.4" />
          </button>
        </div>

        <!-- Tab buttons -->
        <div class="tabs">
          <button class="tab" [class.on]="tab() === 'profile'" (click)="tab.set('profile')">Profile &amp; wallets</button>
          <button class="tab" [class.on]="tab() === 'team'" (click)="tab.set('team')">Team ({{ user().teamSize }})</button>
        </div>

        <!-- ===== Team tab ===== -->
        @if (tab() === 'team') {
          <!-- Team totals -->
          <div class="stat-grid">
            @for (stat of teamStats(); track stat.label) {
              <div class="stat">
                <div class="stat-k">{{ stat.label }}</div>
                <div class="stat-v" [style.color]="stat.color">{{ stat.value }}</div>
              </div>
            }
          </div>

          <!-- Who invited this user -->
          <div class="panel">
            <div class="stat-k">Invited by</div>
            <div class="strong">{{ invitedByText() }}</div>
          </div>

          <!-- Levels table: click a level to list its members below -->
          @if (user().levels.length === 0) {
            <div class="empty-sm">No team levels yet.</div>
          } @else {
            <div class="card inner">
              <div class="g thead sm" [style.--cols]="TEAM_TABLE_COLUMNS" style="--gap:8px">
                <div>Level</div><div class="right">Members</div><div class="right">Deposits</div><div class="right">Commission</div>
              </div>
              @for (teamLevel of user().levels; track teamLevel.level; let i = $index) {
                <button class="g lvl-row" [style.--cols]="TEAM_TABLE_COLUMNS" style="--gap:8px"
                        [ngStyle]="{ background: i === selectedLevelIndex() ? 'rgba(10,99,241,.16)' : 'transparent' }"
                        (click)="selectedLevelIndex.set(i)">
                  <div class="strong">{{ teamLevel.level }}</div>
                  <div class="right">{{ teamLevel.members }}</div>
                  <div class="right">{{ fmt(teamLevel.deposits, 0) }}</div>
                  <div class="right green">{{ fmt(teamLevel.commission) }}</div>
                </button>
              }
            </div>

            <!-- Members of the selected level -->
            @if (selectedLevel(); as level) {
              <div class="between">
                <div class="strong14">{{ levelName(level.level) }} members · {{ commissionShareOf(level) }}% commission</div>
                <div class="hint">Tap a level above to switch</div>
              </div>

              @if (level.memberList.length === 0) {
                <div class="empty-sm">No members at this level.</div>
              }

              <div class="card inner">
                <div style="min-width:480px">
                  <div class="g thead sm" [style.--cols]="MEMBER_TABLE_COLUMNS" style="--gap:8px">
                    <div>UUID</div><div>Phone</div><div>VIP</div><div class="right">Deposited</div><div>Joined</div><div class="right">Status</div>
                  </div>
                  @for (member of level.memberList; track member.uuid) {
                    <div class="g trow sm" [style.--cols]="MEMBER_TABLE_COLUMNS" style="--gap:8px">
                      <div class="mono" style="font-size:11px;font-weight:700">{{ member.uuid }}</div>
                      <div class="strong">{{ member.phone }}</div>
                      <div>{{ member.vip }}</div>
                      <div class="right strong tnum">{{ fmt(member.deposited, 0) }}</div>
                      <div class="muted">{{ dateOnly(member.joined) }}</div>
                      <div class="flex-end">
                        <span class="tag xs" [ngStyle]="tagStyle(member.active ? 'green' : 'neutral')">{{ member.active ? 'Active' : 'Inactive' }}</span>
                      </div>
                    </div>
                  }
                </div>
              </div>
            }
          }
        }

        <!-- ===== Profile & wallets tab ===== -->
        @if (tab() === 'profile') {
          <!-- Account facts -->
          <div class="stat-grid">
            @for (stat of profileStats(); track stat.label) {
              <div class="stat">
                <div class="stat-k">{{ stat.label }}</div>
                <div class="stat-v">{{ stat.value }}</div>
              </div>
            }
          </div>

          <!-- Credit/debit form -->
          <div class="panel lg">
            <div class="strong14">Adjust balance (USDT)</div>

            <div class="field-col">
              <div class="label">Wallet</div>
              <select class="field lg" [value]="wallet()" (change)="wallet.set($any($event.target).value)">
                <option value="flexible">Flexible wallet</option>
                <option value="active">Active strategy wallet</option>
              </select>
              <div class="hint">Current balance: {{ fmt(walletBalance()) }} USDT</div>
            </div>

            <div class="field-col">
              <div class="label">Amount</div>
              <input class="field lg big" inputmode="decimal" placeholder="0.00" [value]="amount()"
                     (input)="setAmount($event)" />
            </div>

            <div class="field-col">
              <div class="label">Description</div>
              <textarea class="field area" rows="3" placeholder="Reason for this adjustment, shown in the user's billing history"
                        [value]="note()" (input)="note.set($any($event.target).value)"></textarea>
            </div>

            <div class="row gap8">
              <button class="btn lg outline grow" (click)="adjust('debit')">Debit</button>
              <button class="btn lg approve grow" (click)="adjust('credit')">Credit</button>
            </div>

            <!-- Balance changes made by the admin, newest first -->
            @if (user().adjustments.length) {
              <div class="log">
                @for (adjustment of user().adjustments; track $index) {
                  <div class="log-row">
                    <div class="grow">
                      @if (adjustment.wallet) { <div class="strong">{{ adjustment.wallet }}</div> }
                      <div class="muted-line">{{ adjustment.note }} · {{ dateOnly(adjustment.createdAt) }}</div>
                    </div>
                    <div class="strong nowrap" [style.color]="adjustment.amount >= 0 ? '#16C784' : '#EA3943'">
                      {{ adjustment.amount >= 0 ? '+' : '−' }}{{ fmt(Math.abs(adjustment.amount)) }} USDT
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          <!-- Account actions -->
          <div class="row gap8 wrap">
            <button class="btn xl outline grow" style="min-width:140px" (click)="resetPassword()">Reset password</button>
            <button class="btn xl grow" style="min-width:140px"
                    [ngStyle]="{ background: frozen() ? '#16C784' : 'rgba(234,57,67,.15)', color: frozen() ? '#0A0A0A' : '#EA3943' }"
                    (click)="toggleFreeze()">
              {{ frozen() ? 'Unfreeze account' : 'Freeze account' }}
            </button>
          </div>
        }
      </div>
    </aside>

    @if (resetPasswordOpen()) {
      <app-reset-password-modal [userId]="user().uuid" (closed)="resetPasswordOpen.set(false)" />
    }
  `,
})
export class UserDrawerComponent implements OnInit {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  user = input.required<UserRow>(); // the user to show (from the Users list)
  initialTab = input<Tab>('profile'); // tab to open on
  closed = output<void>(); // the drawer should close
  changed = output<void>(); // something was saved; the Users list should reload

  // Helpers and constants made available to the template.
  readonly fmt = fmt;
  readonly dateOnly = dateOnly;
  readonly initials = initials;
  readonly tagStyle = tagStyle;
  readonly KYC_TAG = KYC_TAG;
  readonly KYC_LABEL = KYC_LABEL;
  readonly Math = Math;
  // CSS grid column widths for the levels table.
  readonly TEAM_TABLE_COLUMNS = '60px 1fr 1fr 1fr';
  readonly MEMBER_TABLE_COLUMNS = '.9fr 1.3fr .6fr .9fr .8fr .7fr';

  tab = signal<Tab>('profile');
  selectedLevelIndex = signal(0); // team level whose members are listed
  selectedLevel = computed(() => this.user().levels[this.selectedLevelIndex()] ?? null);

  // "L1" -> "Level 1", as the prototype writes team levels.
  levelName = (level: string): string => `Level ${level.replace(/\D/g, '')}`;

  // A level's share of the team commission, in percent: its commission ÷ the commission of all levels (0 when there is none).
  commissionShareOf = (level: TeamLevel): number => {
    const total = this.user().levels.reduce((sum, teamLevel) => sum + teamLevel.commission, 0);
    return total > 0 ? Math.round((level.commission / total) * 10000) / 100 : 0;
  };

  // The adjust-balance form fields.
  wallet = signal<WalletKey>('flexible');
  amount = signal('');
  note = signal('');

  // Values worked out from the signals above (they update automatically).
  frozen = computed(() => this.user().status === 'frozen');
  walletName = computed(() => WALLETS[this.wallet()].name);
  walletBalance = computed(() => this.user()[WALLETS[this.wallet()].field]);

  // Who invited the user, e.g. "+91 ***261 · UUID 100001" (the phone is already masked by the API).
  invitedByText = computed(() => {
    const inviter = this.user().invitedBy;
    if (!inviter) return 'None (direct sign-up)';
    const phone = [dialCodeOf(inviter.countryIso), inviter.phone].filter(Boolean).join(' ');
    return `${phone} · UUID ${inviter.uuid}`;
  });

  // The six boxes at the top of the Team tab.
  teamStats = computed(() => {
    const user = this.user();
    return [
      { label: 'Team size', value: String(user.teamSize), color: '#fff' },
      { label: 'Direct invites (L1)', value: String(user.directInvites), color: '#fff' },
      { label: 'Active members', value: String(user.activeMembers), color: '#fff' },
      { label: 'Inactive members', value: String(user.inactiveMembers), color: 'rgba(255,255,255,.7)' },
      { label: 'Team deposits', value: `${fmt(user.teamDeposits, 0)} USDT`, color: '#fff' },
      { label: 'Commission earned', value: `${fmt(user.commissionEarned)} USDT`, color: '#16C784' },
    ];
  });

  // The user's Points mall total, as the user app counts it: only valid members (isDeposited from the API) of team
  // levels L1 … L6, × 3, 2, 2, 2, 1, 1 PM (see core/points.ts).
  points = computed(() => {
    const validMembersPerGeneration = [0, 0, 0, 0, 0, 0];
    for (const teamLevel of this.user().levels) {
      const generation = Number(teamLevel.level.replace(/\D/g, '')); // "L2" -> 2
      if (generation >= 1 && generation <= 6) {
        validMembersPerGeneration[generation - 1] += teamLevel.memberList.filter((member) => member.valid).length;
      }
    }
    return pointsFromMembers(validMembersPerGeneration);
  });

  // The boxes at the top of the Profile tab.
  profileStats = computed(() => {
    const user = this.user();
    return [
      { label: 'Name', value: user.name },
      { label: 'Flexible wallet', value: `${fmt(user.flexBalance)} USDT` },
      { label: 'Active strategy', value: `${fmt(user.activeBalance)} USDT` },
      { label: 'Team size', value: String(user.teamSize) },
      { label: 'KYC', value: KYC_LABEL[user.kycStatus] },
      { label: 'Joined', value: dateOnly(user.joined) },
      { label: 'Status', value: user.status === 'frozen' ? 'Frozen' : 'Active' },
      { label: 'Points mall', value: `${fmt(this.points(), 0)} PM` },
      { label: 'Star level', value: starLabelOf(this.points()) },
      { label: 'Fund code', value: user.fundCode || '—' },
    ];
  });

  // Runs once when the drawer opens: pick the starting tab.
  ngOnInit(): void {
    this.tab.set(this.initialTab());
  }

  // Runs an admin action, then shows its message and tells the Users page to reload.
  private runAction(action: Observable<unknown>, successMessage: string): void {
    action.subscribe({
      next: () => {
        this.ui.toast(successMessage);
        this.changed.emit();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }

  // Typing in the amount box: keep only digits and the decimal point.
  setAmount(event: Event): void {
    const typed = (event.target as HTMLInputElement).value;
    this.amount.set(typed.replace(/[^\d.]/g, ''));
  }

  // Credit or Debit button: adds or removes the amount on the chosen wallet, then clears the form.
  // Sends POST {journeyApiUrl}/adminTransactionAvengers with the wallet's screen (Deposit or Withdraw) and the action.
  adjust(direction: 'credit' | 'debit'): void {
    const amount = this.amount();
    if (!(Number(amount) > 0)) {
      this.ui.toast('Enter an amount greater than 0');
      return;
    }
    const verb = direction === 'credit' ? 'Credited' : 'Debited';
    this.runAction(
      this.api.adminPost('/adminTransactionAvengers', {
        screen: WALLETS[this.wallet()].screen,
        action: direction === 'credit' ? 'Credit' : 'Debit',
        email: this.user().email,
        amount,
        discription: this.note(),
      }),
      `${verb} ${fmt(Number(amount))} USDT · ${this.walletName()}`
    );
    this.amount.set('');
    this.note.set('');
  }

  // Freeze / Unfreeze button: POST {journeyApiUrl}/adminUpdateUserStatus with the user's UUID and the new status
  // (status false = freeze, true = make active again). The popup shows the prototype's text: "Account frozen" or
  // "Account unfrozen" (the server's own message, e.g. "inActive the user Successfully", is not shown).
  toggleFreeze(): void {
    const activate = this.frozen();
    this.api.adminPost('/adminUpdateUserStatus', { userId: this.user().uuid, status: activate }).subscribe({
      next: () => {
        this.ui.toast(activate ? 'Account unfrozen' : 'Account frozen');
        this.changed.emit();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }

  // Reset password button: opens the pop-up where the admin sets the new password (see ResetPasswordModalComponent).
  resetPasswordOpen = signal(false);
  resetPassword(): void {
    this.resetPasswordOpen.set(true);
  }
}
