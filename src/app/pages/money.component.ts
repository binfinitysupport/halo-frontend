// Admin "Deposits" and "Withdrawals" pages. One component serves both: app.component.ts passes
// type="deposit" or type="withdrawal".
// Deposits come from GET {journeyApiUrl}/adminGetDeposits and are read-only (with a "reload status" button).
// Withdrawals come from POST {journeyApiUrl}/adminAvengers {screen: "Withdrawals"}; they can be approved or rejected.
// Both lists are loaded once per page visit; the filter chips and the search box then filter the loaded rows.
import { LoaderComponent } from '../components/loader.component';
import { Component, effect, inject, input, signal, computed } from '@angular/core';
import { NgStyle } from '@angular/common';
import { forkJoin } from 'rxjs';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { AdminDeposit, AdminDepositsData, AdminPayinStatus, AdminWithdrawal, DepositRow, WithdrawalRow } from '../core/models';
import { TX_TAG, fmt, maskedPhoneWithDial, tagStyle } from '../core/format';
import { IconComponent } from '../components/icon.component';

// Which page this component is showing.
type TxType = 'deposit' | 'withdrawal';

// How the deposit API's status words are shown on the page.
const DEPOSIT_STATUS_LABEL: Record<string, string> = { pending: 'Pending', paid: 'Credited' };
// How the withdrawal API's status words are shown on the page.
const WITHDRAWAL_STATUS_LABEL: Record<string, string> = { pending: 'Pending', approved: 'Paid', paid: 'Paid', rejected: 'Rejected' };

// The network's short name after the token, e.g. TRON -> "USDT TRC20", BSC -> "USDT BEP20".
const NETWORK_LABEL: Record<string, string> = { TRON: 'TRC20', BSC: 'BEP20' };
// Withdrawals are always sent on USDT TRC20.
const WITHDRAWAL_NETWORK = 'USDT TRC20';

@Component({
  selector: 'app-money',
  standalone: true,
  imports: [LoaderComponent, NgStyle, IconComponent],
  template: `
    <!-- Deposits only: explanation that deposits need no review -->
    @if (isDeposit()) {
      <div class="notice">
        <app-icon name="shield" [size]="20" stroke="#4C8DFF" />
        <p>Deposits are processed by the payment gateway and credited automatically. No manual review is needed.</p>
      </div>
    }

    <!-- Withdrawals only: status filter chips and "Approve all" -->
    <div class="filters">
      @if (!isDeposit()) {
        @for (statusFilter of filters; track statusFilter) {
          <button class="chip" [class.on]="filter() === statusFilter" (click)="filter.set(statusFilter)">{{ statusFilter === 'Done' ? doneStatus() : statusFilter }}</button>
        }
      }
      <div class="grow"></div>
      @if (!isDeposit() && ui.meta().withdrawalsPending > 0) {
        <button class="btn md approve" (click)="approveAll()">Approve all pending ({{ ui.meta().withdrawalsPending }})</button>
      }
    </div>

    <!-- Error / loading states -->
    @if (error(); as errorText) { <div class="empty">{{ errorText }}</div> }

    @if (!isLoaded() && !error()) { <app-loader [label]="isDeposit() ? 'Loading deposits…' : 'Loading withdrawals…'" /> }

    @if (isDeposit()) {
      <!-- Deposits table -->
      @if (visibleDeposits(); as deposits) {
        <div class="card">
          <div style="min-width:900px">
            <div class="g thead" [style.--cols]="DEPOSIT_TABLE_COLUMNS" style="--gap:14px">
              <div>Deposit ID</div><div>UUID</div><div>User</div><div>Network</div>
              <div>Deposit address</div><div class="right">Amount</div><div class="right">Status</div><div class="right">Action</div>
            </div>
            @for (deposit of deposits; track deposit.id) {
              <div class="g trow" [style.--cols]="DEPOSIT_TABLE_COLUMNS" style="--gap:14px">
                <div>
                  <div class="mono strong" style="font-size:12px">{{ deposit.txId }}</div>
                  <div class="sub">{{ deposit.time }}</div>
                </div>
                <div class="mono" style="font-weight:700;font-size:12px">{{ deposit.userId }}</div>
                <div class="strong">{{ deposit.phone }}</div>
                <div>{{ deposit.network }}</div>
                <div class="addr">{{ deposit.address }}</div>
                <div class="right strong tnum">{{ fmt(deposit.amount) }} USDT</div>
                <div class="flex-end"><span class="tag" [ngStyle]="tagStyle(TX_TAG[deposit.status])">{{ deposit.status }}</span></div>
                <div class="flex-end">
                  <button class="icon-sq" title="Reload status from gateway" (click)="sync(deposit)">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.2"
                         stroke-linecap="round" stroke-linejoin="round"
                         [style.transform]="'rotate(' + (reloadSpins()[deposit.id] || 0) * 360 + 'deg)'" style="transition:transform .6s">
                      <path [attr.d]="reloadIcon"></path>
                    </svg>
                  </button>
                </div>
              </div>
            }
          </div>
        </div>
      }
    } @else {
      <!-- Withdrawals table -->
      @if (visibleWithdrawals(); as list) {
        <div class="card">
          <div style="min-width:980px">
            <div class="g thead" [style.--cols]="WITHDRAWAL_TABLE_COLUMNS" style="--gap:12px">
              <div>Request</div><div>UUID</div><div>User</div><div>Network</div>
              <div>Withdrawal address</div><div>Amount</div><div>Status</div><div></div>
            </div>
            @for (withdrawal of list; track withdrawal.id) {
              <div class="g trow" [style.--cols]="WITHDRAWAL_TABLE_COLUMNS" style="--gap:12px">
                <div class="mono strong" style="font-size:12px">{{ withdrawal.id }}</div>
                <div class="mono" style="font-weight:700;font-size:12px">{{ withdrawal.userId }}</div>
                <div class="strong">{{ withdrawal.phone }}</div>
                <div>{{ withdrawal.network }}</div>
                <div class="addr-row">
                  <div class="addr grow">{{ withdrawal.address }}</div>
                  <button class="copy-btn" title="Copy address" (click)="copy(withdrawal.address)">
                    <app-icon name="copy" [size]="13" stroke="#8DB6FF" [width]="2.2" />
                  </button>
                </div>
                <div>
                  <div class="strong tnum">{{ fmt(withdrawal.amount) }} USDT</div>
                  <div class="sub">GAS {{ fmt(withdrawal.charge) }} · Net {{ fmt(withdrawal.total) }}</div>
                </div>
                <div><span class="tag" [ngStyle]="tagStyle(TX_TAG[withdrawal.status])">{{ withdrawal.status }}</span></div>
                <div class="actions-end">
                  @if (withdrawal.status === 'Pending') {
                    <button class="btn reject" (click)="setStatus(withdrawal, 'rejected', 'rejected')">Reject</button>
                    <button class="btn approve" (click)="setStatus(withdrawal, 'paid', 'approved')">Approve</button>
                  }
                </div>
              </div>
            }
          </div>
        </div>
      }
    }
  `,
})
export class MoneyComponent {
  private api = inject(ApiService);
  ui = inject(UiStore);

  type = input.required<TxType>();

  // CSS grid column widths for each table (header and rows share them).
  readonly DEPOSIT_TABLE_COLUMNS = '1fr .8fr 1.1fr .9fr minmax(0,1.6fr) .8fr 100px 70px';
  readonly WITHDRAWAL_TABLE_COLUMNS = '1.1fr .8fr 1.1fr .9fr 1.5fr .9fr .9fr 170px';
  // Withdrawal filter chips. "Done" is shown as "Paid" (see doneStatus).
  readonly filters = ['Pending', 'Done', 'Rejected', 'All'];

  // Helpers made available to the template.
  readonly TX_TAG = TX_TAG;
  readonly fmt = fmt;
  readonly tagStyle = tagStyle;
  readonly reloadIcon = 'M21 12a9 9 0 1 1-2.6-6.4M21 4v5h-5';

  filter = signal('Pending'); // selected withdrawal filter chip
  rows = signal<WithdrawalRow[] | null>(null); // withdrawals: null until the first load finishes
  depositRows = signal<DepositRow[] | null>(null); // deposits: null until the first load finishes
  error = signal<string | null>(null);
  // Times each deposit's reload icon was clicked; each click rotates the icon one more full turn.
  reloadSpins = signal<Record<string, number>>({});

  isDeposit = computed(() => this.type() === 'deposit');
  isLoaded = computed(() => (this.isDeposit() ? this.depositRows() !== null : this.rows() !== null));
  // The deposit API has no search, so the global search box filters the loaded deposits here.
  visibleDeposits = computed(() => {
    const deposits = this.depositRows();
    if (!deposits) return null;
    const query = this.ui.searchText().trim().toLowerCase();
    if (!query) return deposits;
    return deposits.filter((deposit) =>
      [deposit.txId, deposit.userId, deposit.rawPhone, deposit.address].some((value) => value.toLowerCase().includes(query))
    );
  });
  // Withdrawals: the status chip and the search box filter the loaded rows.
  visibleWithdrawals = computed(() => {
    const withdrawals = this.rows();
    if (!withdrawals) return null;
    const wantedStatus = this.filter() === 'Done' ? this.doneStatus() : this.filter();
    const query = this.ui.searchText().trim().toLowerCase();
    return withdrawals.filter((withdrawal) =>
      (wantedStatus === 'All' || withdrawal.status === wantedStatus) &&
      (!query || [withdrawal.id, withdrawal.userId, withdrawal.rawPhone, withdrawal.address].some((value) => value.toLowerCase().includes(query)))
    );
  });
  // The status a finished transaction has: deposits are "Credited", withdrawals are "Paid".
  doneStatus = computed(() => (this.isDeposit() ? 'Credited' : 'Paid'));

  constructor() {
    // Loads the list again only when the page type changes (filters and search work on the loaded rows).
    effect(() => {
      this.type();
      this.reload();
    });
  }

  // Fetches the list for the current page.
  reload(): void {
    if (this.isDeposit()) {
      this.reloadDeposits();
    } else {
      this.reloadWithdrawals();
    }
  }

  // Deposits: GET {journeyApiUrl}/adminGetDeposits, mapped to the page's rows.
  private reloadDeposits(): void {
    this.api.adminGet<AdminDepositsData>('/adminGetDeposits').subscribe({
      next: (data) => {
        this.depositRows.set(data.deposits.map((deposit) => this.toDepositRow(deposit)));
        this.error.set(null);
      },
      error: (error) => this.error.set(errorMessage(error)),
    });
  }

  // Withdrawals: POST {journeyApiUrl}/adminAvengers {screen: "Withdrawals"}, mapped to the page's rows.
  private reloadWithdrawals(): void {
    this.api.adminAvengers<AdminWithdrawal[]>('Withdrawals').subscribe({
      next: (withdrawals) => {
        this.rows.set(withdrawals.map((withdrawal) => this.toWithdrawalRow(withdrawal)));
        this.error.set(null);
      },
      error: (error) => this.error.set(errorMessage(error)),
    });
  }

  // Maps one deposit from the API to the names the table uses.
  private toDepositRow(deposit: AdminDeposit): DepositRow {
    const { name, accountId } = deposit.transactionAccount;
    return {
      id: deposit.transactionId,
      txId: deposit.transactionId,
      trackId: String(deposit.track_id ?? ''),
      userId: deposit.userId,
      phone: maskedPhoneWithDial(deposit.countryCode, deposit.phone),
      rawPhone: deposit.phone.replace(/\D/g, ''),
      network: `${name} ${NETWORK_LABEL[accountId] ?? accountId}`,
      address: deposit.depositAddress,
      amount: deposit.amount,
      status: DEPOSIT_STATUS_LABEL[deposit.status] ?? deposit.status,
      time: deposit.time,
    };
  }

  // Maps one withdrawal from the API to the names the table uses.
  private toWithdrawalRow(withdrawal: AdminWithdrawal): WithdrawalRow {
    return {
      id: withdrawal.withdrawId,
      userId: withdrawal.userId,
      phone: maskedPhoneWithDial(withdrawal.countryCode, withdrawal.phone),
      rawPhone: withdrawal.phone.replace(/\D/g, ''),
      network: WITHDRAWAL_NETWORK,
      address: withdrawal.withdrawAddress,
      amount: withdrawal.amount,
      charge: withdrawal.charge,
      total: withdrawal.total,
      status: WITHDRAWAL_STATUS_LABEL[withdrawal.status] ?? withdrawal.status,
    };
  }

  // Deposits, Retry: asks the payment gateway for the deposit's status with GET {journeyApiUrl}/payin-status/{track_id}
  // (the same call the user app makes), spins the icon, then reloads the list so a credited deposit shows "Credited".
  sync(deposit: DepositRow): void {
    this.reloadSpins.update((spins) => ({ ...spins, [deposit.id]: (spins[deposit.id] || 0) + 1 }));
    if (!deposit.trackId) {
      this.ui.toast(`${deposit.txId} has no track ID`);
      return;
    }
    this.api.adminGet<AdminPayinStatus>(`/payin-status/${encodeURIComponent(deposit.trackId)}`).subscribe({
      next: (payin) => {
        const confirmed = (payin?.txs ?? []).some((tx) => tx.status === 'confirmed');
        this.ui.toast(`${deposit.txId} · ${confirmed ? 'payment confirmed' : `status: ${payin?.status || 'unknown'}`}`);
        this.changed();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }

  // Withdrawals: approves ("paid") or rejects ("rejected") one pending request. `verb` is only used in the toast text.
  setStatus(withdrawal: WithdrawalRow, status: 'paid' | 'rejected', verb: string): void {
    this.api.adminPost('/withdraw-approval', { status, withdrawId: withdrawal.id }).subscribe({
      next: () => {
        this.ui.toast(`${withdrawal.id} ${verb}`);
        this.changed();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }

  // Withdrawals: approves every pending request in the loaded list, one withdraw-approval call per request.
  approveAll(): void {
    const pending = (this.rows() ?? []).filter((withdrawal) => withdrawal.status === 'Pending');
    if (pending.length === 0) return;
    const calls = pending.map((withdrawal) => this.api.adminPost('/withdraw-approval', { status: 'paid', withdrawId: withdrawal.id }));
    forkJoin(calls).subscribe({
      next: () => {
        this.ui.toast(`${pending.length} requests approved`);
        this.changed();
      },
      error: (error) => {
        this.ui.toast(errorMessage(error));
        this.changed(); // some requests may have gone through; show the current state
      },
    });
  }

  // Copies a wallet address to the clipboard.
  copy(address: string): void {
    navigator.clipboard?.writeText(address).catch(() => undefined);
    this.ui.toast('Address copied');
  }

  // After any change: reload the list and the sidebar badge counts.
  private changed(): void {
    this.reload();
    this.ui.refreshMeta();
  }
}
