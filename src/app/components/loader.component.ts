// Loading indicators for the admin.
// - <app-loader>: a spinner card shown where a page's content will appear, while its first load runs.
// - <app-progress-bar>: a thin bar at the top of the screen while any API request runs (see core/loading.ts).
// - <app-action-loader>: a "Please wait…" spinner over the page while an action (approve, save, credit…) runs.
import { Component, effect, inject, input, signal } from '@angular/core';
import { LoadingService } from '../core/loading';

// Spinner card shown in place of content while its first API load is pending.
@Component({
  selector: 'app-loader',
  standalone: true,
  template: `
    <div class="loader" [class.compact]="compact()" role="status" aria-live="polite">
      <div class="loader-ring"><span></span></div>
      <div class="loader-text">{{ label() }}</div>
    </div>
  `,
})
export class LoaderComponent {
  label = input('Loading…'); // text under the spinner
  compact = input(false); // smaller version without the card background (used in the user drawer)
}

// Thin animated bar at the very top of the admin while any request is in flight.
@Component({
  selector: 'app-progress-bar',
  standalone: true,
  template: `<div class="progress-bar" [class.on]="loading.busy()">@if (running()) {<span></span>}</div>`,
})
export class ProgressBarComponent {
  readonly loading = inject(LoadingService);
  // The moving stripe exists only while the bar is shown and during its fade-out; an invisible bar that
  // keeps animating would still cost the browser a repaint every frame.
  readonly running = signal(false);
  private stopTimer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    effect(() => {
      const busy = this.loading.busy();
      clearTimeout(this.stopTimer);
      // Written later, not inside the effect itself (NG0600); 400 ms covers the .25 s fade-out.
      this.stopTimer = setTimeout(() => this.running.set(busy), busy ? 0 : 400);
    });
  }
}

// "Please wait…" spinner over the whole admin while an action request runs (LoadingService.actionBusy).
// It blocks clicks at once (so an action is not sent twice) and fades in after a short delay, so quick actions do not flash.
@Component({
  selector: 'app-action-loader',
  standalone: true,
  template: `
    <div class="action-loader" [class.on]="loading.actionBusy()" role="status" aria-live="polite">
      <div class="action-loader-card">
        <div class="loader-ring"><span></span></div>
        <div class="loader-text">Please wait…</div>
      </div>
    </div>
  `,
})
export class ActionLoaderComponent {
  readonly loading = inject(LoadingService);
}
