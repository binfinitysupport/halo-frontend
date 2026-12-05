// Admin "KYC review" page: identity checks waiting for a decision.
// The list comes from POST {journeyApiUrl}/adminAvengers with {screen: "getKycReview"}.
// Approve/Reject on a row (or in the review modal) sends {screen: "updateKycStatus", userId, status}, then reloads
// the list and the sidebar badge count.
import { LoaderComponent } from '../components/loader.component';
import { Component, inject, signal } from '@angular/core';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { KycItem, KycReviewRow } from '../core/models';
import { initials, timeAgo } from '../core/format';
import { KycModalComponent } from '../components/kyc-modal.component';

@Component({
  selector: 'app-kyc',
  standalone: true,
  imports: [LoaderComponent, KycModalComponent],
  template: `
    <!-- Error / loading states -->
    @if (error(); as errorText) { <div class="empty">{{ errorText }}</div> }
    @if (!rows() && !error()) { <app-loader label="Loading KYC requests…" /> }
    @if (rows(); as list) {
      <!-- Nothing to review -->
      @if (list.length === 0) {
        <div class="empty">No KYC requests waiting.</div>
      }
      <!-- Requests table: click a row to open the review modal -->
      <div class="card">
        <div style="min-width:860px">
          <div class="g thead" [style.--cols]="TABLE_COLUMNS">
            <div>Name</div><div>Phone</div><div>Country</div><div>Document</div><div>Number</div><div>Submitted</div><div></div>
          </div>
          @for (item of list; track item.id) {
            <div class="g trow clickable" [style.--cols]="TABLE_COLUMNS" (click)="openedRequest.set(item)">
              <div class="row gap12 minw0">
                <div class="avatar sm">{{ initials(item.name) }}</div>
                <div class="strong">{{ item.name }}</div>
              </div>
              <div>{{ item.phone }}</div>
              <div>{{ item.country }}</div>
              <div>{{ item.doc }}</div>
              <div class="mono" style="font-weight:700;font-size:12px">{{ item.num }}</div>
              <div class="muted">{{ ago(item.submittedAt) }}</div>
              <div class="actions-end">
                <button class="btn reject" (click)="$event.stopPropagation(); decide(item, false)">Reject</button>
                <button class="btn approve" (click)="$event.stopPropagation(); decide(item, true)">Approve</button>
              </div>
            </div>
          }
        </div>
      </div>
    }

    <!-- Review modal with the document details -->
    @if (openedRequest(); as request) {
      <app-kyc-modal [item]="request" (closed)="openedRequest.set(null)" (decided)="decide(request, $event)" />
    }
  `,
})
export class KycComponent {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  // CSS grid column widths for the table (header and rows share them).
  readonly TABLE_COLUMNS = '1.4fr 1.2fr 1fr .9fr 1.1fr .8fr 170px';

  // Helpers made available to the template.
  readonly initials = initials;
  readonly ago = timeAgo;

  rows = signal<KycItem[] | null>(null); // null until the first load finishes
  openedRequest = signal<KycItem | null>(null); // request shown in the review modal
  error = signal<string | null>(null);

  constructor() {
    this.reload();
  }

  // Fetches the pending requests.
  reload(): void {
    this.api.adminAvengers<KycReviewRow[]>('getKycReview').subscribe({
      next: (requests) => this.rows.set(requests.map((row) => this.toKycItem(row))),
      error: (error) => this.error.set(errorMessage(error)),
    });
  }

  // Maps one API row to the names the page and the review modal use.
  private toKycItem(row: KycReviewRow): KycItem {
    return {
      id: row.id,
      userId: row.userId,
      name: row.name,
      phone: row.phone,
      country: row.country,
      doc: row.document,
      num: row.number,
      submittedAt: row.submitted,
    };
  }

  // Approves or rejects one request, then refreshes the list and the sidebar badge.
  decide(item: KycItem, approve: boolean): void {
    const status = approve ? 'approved' : 'rejected';
    this.api.adminAvengers('updateKycStatus', { userId: item.userId, status }).subscribe({
      next: () => {
        this.ui.toast(`${item.name} ${approve ? 'verified' : 'rejected'}`);
        this.openedRequest.set(null);
        this.reload();
        this.ui.refreshMeta();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }
}
