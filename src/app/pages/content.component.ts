// Admin "Banners & announcements" page: edit the banners and the scrolling announcement shown in the user app.
// The banners come from POST {journeyApiUrl}/adminAvengers {screen: "getAdminBanners"} (grouped by kind: home / popup),
// and each banner is saved with {screen: "updateAdminBanner"}.
// The announcement has no API yet: it is the prototype's dummy text, and Save and the toggle only change the page.
import { LoaderComponent } from '../components/loader.component';
import { Component, OnChanges, SimpleChanges, inject, input, output, signal } from '@angular/core';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { AdminBanner, Announcement, Banner } from '../core/models';
import { ToggleComponent } from '../components/toggle.component';

// The two banner groups the page shows.
interface BannerGroups {
  home: Banner[];
  popup: Banner[];
}

// The announcement as the prototype shows it (dummy until its API is connected).
const PROTOTYPE_ANNOUNCEMENT: Announcement = {
  text: 'VIP 4 is now live with QS-2 servers. Scheduled maintenance on Nov 10, 02:00 UTC.',
  isLive: true,
};

// One editable banner row: title, subtitle, Live/Hidden toggle and Save button.
// Tells the parent page to reload (the `changed` output) after a successful save or toggle.
@Component({
  selector: 'app-banner-row',
  standalone: true,
  imports: [ToggleComponent],
  template: `
    <div class="g bannerrow" style="--cols:60px minmax(0,1.2fr) minmax(0,1.6fr) 110px 80px;--gap:12px">
      <div style="font-size:13px;font-weight:700;color:rgba(255,255,255,.6)">{{ index() + 1 }}</div>
      <input class="field" style="height:36px;font-weight:700" [value]="title" (input)="title = $any($event.target).value" />
      <input class="field" style="height:36px;font-weight:600" [value]="subtitle" (input)="subtitle = $any($event.target).value" />
      <div class="row gap8">
        <app-toggle [on]="live" (changed)="live = !live" />
        <div class="toggle-label">{{ live ? 'Live' : 'Hidden' }}</div>
      </div>
      <button class="btn outline full" (click)="save()">Save</button>
    </div>
  `,
})
export class BannerRowComponent implements OnChanges {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  item = input.required<Banner>(); // the banner to edit
  index = input.required<number>(); // its position, shown as "1, 2, 3…"
  label = input.required<string>(); // "Popup" or "Home", used in the toast text
  changed = output<void>();

  // Edited values; reset from the banner whenever it reloads. Nothing is sent until Save is clicked.
  title = '';
  subtitle = '';
  live = false; // the Live/Hidden toggle as shown on the row

  // Runs when the parent passes a new banner (e.g. after a reload): copy its values into the row.
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item']) {
      this.title = this.item().title;
      this.subtitle = this.item().subtitle;
      this.live = this.item().isLive;
    }
  }

  // Saves the title, subtitle and Live/Hidden state shown on the row.
  save(): void {
    this.update({ title: this.title, subtitle: this.subtitle, isLive: this.live }, `${this.label()} banner ${this.index() + 1} saved`);
  }

  // Sends the whole banner to adminAvengers {screen: "updateAdminBanner"}, then tells the page to reload.
  private update(values: { title: string; subtitle: string; isLive: boolean }, message: string): void {
    const banner = this.item();
    this.api.adminAvengers('updateAdminBanner', {
      id: banner.id,
      kind: banner.kind,
      title: values.title,
      subtitle: values.subtitle,
      is_live: values.isLive,
      sort_order: banner.sortOrder,
    }).subscribe({
      next: () => {
        this.ui.toast(message);
        this.changed.emit();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }
}

// The page itself: one card per banner group, plus the announcement card.
@Component({
  selector: 'app-content',
  standalone: true,
  imports: [LoaderComponent, BannerRowComponent, ToggleComponent],
  template: `
    <!-- Banner loading / error states -->
    @if (error(); as errorText) { <div class="empty">{{ errorText }}</div> }
    @if (!groups() && !error()) { <app-loader label="Loading banners…" /> }
    <!-- Banner groups: popup banners and home page banners -->
    @if (groups(); as bannerGroups) {
      @for (section of sections(bannerGroups); track section.title) {
        <div class="card sm">
          <div class="card-title">{{ section.title }}</div>
          <div class="g thead bannerhead" style="--cols:60px minmax(0,1.2fr) minmax(0,1.6fr) 110px 80px;--gap:12px">
            <div>#</div><div>Title</div><div>Subtitle</div><div>Live</div><div></div>
          </div>
          @for (banner of section.items; track banner.id; let i = $index) {
            <app-banner-row [item]="banner" [index]="i" [label]="section.label" (changed)="reload()" />
          }
        </div>
      }
    }

    <!-- Announcement (scrolling text on the user app's home screen) -->
    <div class="card sm">
      <div class="card-title">Announcement (running ticker)</div>
      @if (announcement(); as content) {
        <div class="g thead bannerhead" style="--cols:minmax(0,1fr) 110px 80px;--gap:12px">
          <div>Text</div><div>Live</div><div></div>
        </div>
        <div class="g annrow" style="--cols:minmax(0,1fr) 110px 80px;--gap:12px;padding:10px 16px">
          <input class="field" style="height:36px;font-weight:600" placeholder="Announcement text"
                 [value]="announcementText" (input)="announcementText = $any($event.target).value" />
          <div class="row gap8">
            <app-toggle [on]="content.isLive" (changed)="saveAnnouncement(!content.isLive, false)" />
            <div class="toggle-label">{{ content.isLive ? 'Live' : 'Hidden' }}</div>
          </div>
          <button class="btn outline full" (click)="saveAnnouncement(content.isLive, true)">Save</button>
        </div>
      }
    </div>
  `,
})
export class ContentComponent {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  groups = signal<BannerGroups | null>(null); // null until the banners load
  error = signal<string | null>(null); // banner loading error
  announcement = signal<Announcement>(PROTOTYPE_ANNOUNCEMENT); // dummy until the announcement API is connected
  announcementText = PROTOTYPE_ANNOUNCEMENT.text; // what is typed in the announcement box

  constructor() {
    this.reload();
  }

  // Fetches the banners. Also called after any banner is saved.
  reload(): void {
    this.api.adminAvengers<AdminBanner[]>('getAdminBanners').subscribe({
      next: (banners) => {
        this.groups.set({ home: this.bannersOfKind(banners, 'home'), popup: this.bannersOfKind(banners, 'popup') });
        this.error.set(null);
      },
      error: (error) => this.error.set(errorMessage(error)),
    });
  }

  // The banners of one kind, in sort_order, in the shape the rows use.
  private bannersOfKind(banners: AdminBanner[], kind: AdminBanner['kind']): Banner[] {
    return banners
      .filter((banner) => banner.kind === kind)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((banner) => ({
        id: banner.id, title: banner.title, subtitle: banner.subtitle, isLive: banner.is_live,
        kind: banner.kind, sortOrder: banner.sort_order,
      }));
  }

  // The two banner groups, in the order they are shown.
  sections(groups: BannerGroups) {
    return [
      { title: 'Home popup banners', label: 'Popup', items: groups.popup },
      { title: 'Home page banners', label: 'Home', items: groups.home },
    ];
  }

  // Applies the announcement text and Live state on the page (no API yet). The toggle changes silently;
  // the Save button shows the prototype's toast.
  saveAnnouncement(isLive: boolean, showMessage: boolean): void {
    this.announcement.set({ text: this.announcementText, isLive });
    if (showMessage) this.ui.toast('Announcement saved');
  }
}
