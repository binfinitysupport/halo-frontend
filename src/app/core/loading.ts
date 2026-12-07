// Tracks which API requests are running, so the admin can show its loaders.
// loadingInterceptor runs for every HTTP request: +1 when it starts, -1 when it finishes (success or error).
// - busy: any request is running → ProgressBarComponent shows the thin bar at the top.
// - actionBusy: an action is running (approve, save, credit, freeze…; requests sent with ACTION_REQUEST, see
//   ApiService) → ActionLoaderComponent covers the page with a "Please wait…" spinner and blocks repeat clicks.
// Page loads show their own spinner card (<app-loader>) in place of the content instead.
import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpContextToken, HttpInterceptorFn } from '@angular/common/http';
import { finalize } from 'rxjs';

/** Marks a request as an admin action (it changes data) rather than a page load. */
export const ACTION_REQUEST = new HttpContextToken<boolean>(() => false);

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private readonly pendingRequests = signal(0);
  private readonly pendingActions = signal(0);

  /** True while at least one request is running. */
  readonly busy = computed(() => this.pendingRequests() > 0);
  /** True while at least one action request is running. */
  readonly actionBusy = computed(() => this.pendingActions() > 0);

  // Both updates are deferred with queueMicrotask: pages start requests inside effect(),
  // and Angular does not allow writing a signal directly inside an effect (error NG0600).
  start(isAction = false): void {
    queueMicrotask(() => {
      this.pendingRequests.update((count) => count + 1);
      if (isAction) this.pendingActions.update((count) => count + 1);
    });
  }

  stop(isAction = false): void {
    queueMicrotask(() => {
      this.pendingRequests.update((count) => Math.max(0, count - 1));
      if (isAction) this.pendingActions.update((count) => Math.max(0, count - 1));
    });
  }
}

/** Counts every HTTP request in LoadingService while it runs (and, separately, the action requests). */
export const loadingInterceptor: HttpInterceptorFn = (request, next) => {
  const loading = inject(LoadingService);
  const isAction = request.context.get(ACTION_REQUEST);
  loading.start(isAction);
  return next(request).pipe(finalize(() => loading.stop(isAction)));
};
