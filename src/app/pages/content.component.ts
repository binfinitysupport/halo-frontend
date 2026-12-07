// Admin "Banners & announcements" page: edit the banners and the scrolling announcement shown in the user app.
// Everything comes from POST {journeyApiUrl}/adminAvengers {screen: "getAdminBanners"}, grouped by kind:
// home / popup banners, and announcement (the running ticker under the home banners; only the title is shown there).
// Each one is saved with {screen: "updateAdminBanner"}.
import { LoaderComponent } from '../components/loader.component';
import { Component, OnChanges, SimpleChanges, inject, input, output, signal } from '@angular/core';
import { ApiService, errorMessage } from '../core/api.service';
import { UiStore } from '../core/ui.store';
import { AdminBanner, Banner, BannerKind } from '../core/models';
import { ToggleComponent } from '../components/toggle.component';

// The banner groups the page shows.
interface BannerGroups {
  home: Banner[];
  popup: Banner[];
  announcement: Banner[];
}

// Sends one banner to adminAvengers {screen: "updateAdminBanner"} (the whole row, as the API expects).
function updateBanner(api: ApiService, banner: Banner, values: { title: string; subtitle: string; isLive: boolean }) {
  return api.adminAvengers('updateAdminBanner', {
    id: banner.id,
    kind: banner.kind,
    title: values.title,
    subtitle: values.subtitle,
    is_live: values.isLive,
    sort_order: banner.sortOrder,
  });
}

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
    updateBanner(this.api, this.item(), values).subscribe({
      next: () => {
        this.ui.toast(message);
        this.changed.emit();
      },
      error: (error) => this.ui.toast(errorMessage(error)),
    });
  }
}

// One announcement row: its text (the banner's title), Live/Hidden toggle and Save button.
// As in the prototype, the toggle saves at once without a message, and Save shows "Announcement saved".
@Component({
  selector: 'app-announcement-row',
  standalone: true,
  imports: [ToggleComponent],
  template: `
    <div class="g annrow" style="--cols:minmax(0,1fr) 110px 80px;--gap:12px;padding:10px 16px">
      <input class="field" style="height:36px;font-weight:600" placeholder="Announcement text"
             [value]="text" (input)="text = $any($event.target).value" />
      <div class="row gap8">
        <app-toggle [on]="live" (changed)="setLive(!live)" />
        <div class="toggle-label">{{ live ? 'Live' : 'Hidden' }}</div>
      </div>
      <button class="btn outline full" (click)="save()">Save</button>
    </div>
  `,
})
export class AnnouncementRowComponent implements OnChanges {
  private api = inject(ApiService);
  private ui = inject(UiStore);

  item = input.required<Banner>(); // the announcement (a banner of kind "announcement")
  changed = output<void>();

  text = ''; // what is typed in the box; sent as the title
  live = false;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['item']) {
      this.text = this.item().title;
      this.live = this.item().isLive;
    }
  }

  save(): void {
    this.update(this.live, 'Announcement saved');
  }

  // The toggle: shows the new state at once and saves it; on an error it goes back and shows the message.
  setLive(isLive: boolean): void {
    this.live = isLive;
    this.update(isLive, null);
  }

  // The subtitle is not shown anywhere; it is sent back unchanged.
  private update(isLive: boolean, message: string | null): void {
    const banner = this.item();
    updateBanner(this.api, banner, { title: this.text, subtitle: banner.subtitle, isLive }).subscribe({
      next: () => {
        if (message) this.ui.toast(message);
        this.changed.emit();
      },
      error: (error) => {
        this.live = banner.isLive;
        this.ui.toast(errorMessage(error));
      },
    });
  }
}

// The page itself: one card per banner group, plus the announcement card.
@Component({
  selector: 'app-content',
  standalone: true,
  imports: [LoaderComponent, BannerRowComponent, AnnouncementRowComponent],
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

    <!-- Announcement (scrolling text on the user app's home screen): the banners of kind "announcement" -->
    @if (groups(); as bannerGroups) {
      <div class="card sm">
        <div class="card-title">Announcement (running ticker)</div>
        <div class="g thead bannerhead" style="--cols:minmax(0,1fr) 110px 80px;--gap:12px">
          <div>Text</div><div>Live</div><div></div>
        </div>
        @for (announcement of bannerGroups.announcement; track announcement.id) {
          <app-announcement-row [item]="announcement" (changed)="reload()" />
        } @empty {
          <div class="empty">No announcements yet</div>
        }
      </div>
    }
  `,
})
export class ContentComponent {
  private api = inject(ApiService);

  groups = signal<BannerGroups | null>(null); // null until the banners load
  error = signal<string | null>(null); // banner loading error

  constructor() {
    this.reload();
  }

  // Fetches the banners. Also called after any banner is saved.
  reload(): void {
    this.api.adminAvengers<AdminBanner[]>('getAdminBanners').subscribe({
      next: (banners) => {
        this.groups.set({
          home: this.bannersOfKind(banners, 'home'),
          popup: this.bannersOfKind(banners, 'popup'),
          announcement: this.bannersOfKind(banners, 'announcement'),
        });
        this.error.set(null);
      },
      error: (error) => this.error.set(errorMessage(error)),
    });
  }

  // The banners of one kind, in sort_order, in the shape the rows use.
  private bannersOfKind(banners: AdminBanner[], kind: BannerKind): Banner[] {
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
}
