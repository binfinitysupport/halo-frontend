// Admin "Users" page: a table of all users with a VIP-level filter and the global search box.
// Data: POST {journeyApiUrl}/adminAvengers {screen: "Users"}, loaded once. The VIP chips and the search box
// filter the loaded rows (no new request). "View" (or the team count) opens UserDrawerComponent for that user.
import { LoaderComponent } from '../components/loader.component';
import { Component, computed, inject, signal } from '@angular/core';
import { NgStyle } from '@angular/common';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { AdminBonus, AdminTeamMember, AdminUser, Adjustment, KycStatus, TeamMember, UserRow } from '../core/models';
import { KYC_LABEL, KYC_TAG, dateOnly, fmt, initials, maskPhone, tagStyle } from '../core/format';
import { UserDrawerComponent } from '../components/user-drawer.component';

// Which tab the user drawer opens on.
type Tab = 'profile' | 'team';

// The API's KYC words -> the page's KYC status. Anything else (e.g. "not_submitted") counts as not started.
const KYC_FROM_API: Record<string, KycStatus> = { approved: 'verified', pending: 'pending' };

// The VIP number of a level: "Level3" -> 3; "N/A" and "free" (no number) -> 0.
const vipOf = (level: string): number => Number(/(\d+)/.exec(level)?.[1] ?? 0);

// One API admin balance change -> the drawer's log row. Deposit is the Active strategy wallet, Withdraw the Flexible wallet.
const WALLET_OF_ADJUSTMENT: Record<string, string> = { Deposit: 'Active strategy wallet', Withdraw: 'Flexible wallet' };
const toAdjustment = (bonus: AdminBonus): Adjustment => ({
  wallet: (bonus.adjustMentWallet && WALLET_OF_ADJUSTMENT[bonus.adjustMentWallet]) || '',
  note: bonus.discription,
  amount: Number(bonus.commission),
  createdAt: bonus.createdAt,
});

// One API team member -> the member the drawer shows (the phone is masked as in the rest of the admin).
const toTeamMember = (member: AdminTeamMember): TeamMember => ({
  uuid: member.UUID,
  phone: maskPhone(member.Phone.replace(/\D/g, '')),
  vip: member.VIP,
  deposited: member.Deposited,
  joined: member.Joined,
  active: member.Status,
  // The API's isDeposited. Until the backend sends it, a member with a deposit above 0 counts as valid.
  valid: member.isDeposited ?? member.Deposited > 0,
});

// One API user -> the row the page shows.
const toUserRow = (user: AdminUser): UserRow => ({
  id: String(user.id),
  uuid: user.UUID,
  name: user.user,
  email: user.email,
  level: user.level,
  vip: vipOf(user.level),
  balance: user.balance,
  activeBalance: user.activeStrategy,
  flexBalance: user.flexibleWallet,
  teamSize: user.team,
  directInvites: user.directInvites,
  activeMembers: user.activeMembers,
  inactiveMembers: user.inactiveMembers,
  teamDeposits: user.teamDeposits,
  commissionEarned: user.commissionEarned,
  kycStatus: KYC_FROM_API[user.kyc] ?? 'none',
  status: user.status ? 'active' : 'frozen',
  joined: user.joined,
  invitedBy: user.invitedBy ? { phone: user.invitedBy.phone, countryIso: user.invitedBy.countryIso, uuid: user.invitedBy.UUID } : null,
  adjustments: user.adminBonus.map(toAdjustment).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  fundCode: user.passcode ?? '',
  // Each level's totals, plus the members of that level from genData (matched by level name).
  levels: user.levels.map((level) => ({
    level: level.level,
    members: level.members,
    deposits: level.deposits,
    commission: level.commission,
    memberList: (user.genData.find((generation) => generation.level === level.level)?.users ?? []).map(toTeamMember),
  })),
});

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [LoaderComponent, NgStyle, UserDrawerComponent],
  template: `
    <!-- Error / loading states -->
    @if (error(); as errorText) { <div class="empty">{{ errorText }}</div> }
    @if (!rows() && !error()) { <app-loader label="Loading users…" /> }
    @if (rows(); as list) {
      <!-- VIP filter chips and the user count -->
      <div class="filters">
        @for (vipFilter of vipFilters; track vipFilter) {
          <button class="chip" [class.on]="vip() === vipFilter" (click)="vip.set(vipFilter)">{{ vipFilter }}</button>
        }
        <div class="grow"></div>
        <div class="count">{{ list.length }} users</div>
      </div>

      <!-- Users table (scrolls sideways on small screens) -->
      <div class="card">
        <div style="min-width:980px">
          <div class="g thead" [style.--cols]="TABLE_COLUMNS">
            <div>UUID</div><div>User</div><div>Level</div><div>Balance</div><div>Team</div>
            <div>KYC</div><div>Status</div><div>Joined</div><div></div>
          </div>
          @for (user of list; track user.id) {
            <div class="g trow" [style.--cols]="TABLE_COLUMNS">
              <div class="mono" style="font-weight:700;font-size:12px">{{ user.uuid }}</div>
              <div class="row gap12 minw0">
                <div class="avatar">{{ initials(user.name) }}</div>
                <div class="minw0">
                  <div class="strong">{{ user.name }}</div>
                  <div class="sub">{{ user.email }}</div>
                </div>
              </div>
              <div><span class="tag" [ngStyle]="tagStyle('blue')">{{ user.level }}</span></div>
              <div class="strong tnum">{{ fmt(user.balance) }} USDT</div>
              <div><button class="team-link" (click)="openedUser.set({ id: user.id, tab: 'team' })">{{ user.teamSize }}</button></div>
              <div><span class="tag" [ngStyle]="tagStyle(KYC_TAG[user.kycStatus])">{{ KYC_LABEL[user.kycStatus] }}</span></div>
              <div>
                <span class="tag" [ngStyle]="tagStyle(user.status === 'active' ? 'green' : 'red')">
                  {{ user.status === 'active' ? 'Active' : 'Frozen' }}
                </span>
              </div>
              <div class="muted">{{ dateOnly(user.joined) }}</div>
              <div><button class="btn outline full" (click)="openedUser.set({ id: user.id, tab: 'profile' })">View</button></div>
            </div>
          }
        </div>
      </div>
    }

    <!-- Side drawer with one user's profile, wallets and team (the user as it is in the latest list) -->
    @if (openedUser(); as opened) {
      @if (userById(opened.id); as user) {
        <app-user-drawer [user]="user" [initialTab]="opened.tab" (closed)="openedUser.set(null)" (changed)="reload()" />
      }
    }
  `,
})
export class UsersComponent {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  readonly vipFilters = ['All', 'VIP 0', 'VIP 1', 'VIP 2', 'VIP 3', 'VIP 4'];
  // CSS grid column widths for the table (header and rows share them).
  readonly TABLE_COLUMNS = '.9fr 1.4fr .7fr 1fr .6fr .9fr .8fr .9fr 90px';

  // Helpers made available to the template.
  readonly fmt = fmt;
  readonly dateOnly = dateOnly;
  readonly initials = initials;
  readonly tagStyle = tagStyle;
  readonly KYC_TAG = KYC_TAG;
  readonly KYC_LABEL = KYC_LABEL;

  vip = signal('All'); // selected VIP filter chip
  users = signal<UserRow[] | null>(null); // every user from the API; null until the first load finishes
  error = signal<string | null>(null);
  openedUser = signal<{ id: string; tab: Tab } | null>(null); // user shown in the side drawer

  // The table rows: the loaded users filtered by the VIP chip and the global search box (UUID, name or email).
  rows = computed<UserRow[] | null>(() => {
    const all = this.users();
    if (!all) return null;
    const vip = this.vip();
    const query = this.ui.searchText().trim().toLowerCase();
    return all.filter(
      (user) =>
        (vip === 'All' || `VIP ${user.vip}` === vip) &&
        (!query || [user.uuid, user.name, user.email].some((text) => text.toLowerCase().includes(query)))
    );
  });

  constructor() {
    this.reload();
  }

  // Loads every user from POST {journeyApiUrl}/adminAvengers {screen: "Users"}. Also called after the drawer changes a user.
  reload(): void {
    this.api.adminAvengers<AdminUser[]>('Users').subscribe({
      next: (users) => {
        this.users.set(users.map(toUserRow));
        this.error.set(null);
      },
      error: (error) => this.error.set(errorMessage(error)),
    });
  }

  // The loaded user with this id (the drawer reads it from here, so it shows the latest values after a reload).
  userById(id: string): UserRow | null {
    return this.users()?.find((user) => user.id === id) ?? null;
  }
}
