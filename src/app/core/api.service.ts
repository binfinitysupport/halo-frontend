// Small helper for calling the backend API from the admin pages.
// Pages pass only the path, e.g. api.get('/users'); the base URL (e.g. "/api") comes from
// src/environments. The admin token is added automatically by adminAuthInterceptor.
// Calls to the journey API (adminAvengers, adminGetDeposits) are made by adminAvengers() and adminGet() below.
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpContext, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, map, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { AdminAuthService } from './admin-auth.service';
import { ACTION_REQUEST } from './loading';

const API_BASE_URL = environment.apiUrl;
const HTTP_UNAUTHORIZED = 401;

// Requests that change data (approve, save, credit, freeze…) carry ACTION_REQUEST, so the admin shows the
// "Please wait…" loader over the page while they run (see core/loading.ts). Page loads only show the page spinner.
const asAction = () => new HttpContext().set(ACTION_REQUEST, true);
// adminAvengers screens that change data (the others load a page).
const isActionScreen = (screen: string): boolean => /^update/i.test(screen);

/** The journey API's answer: {statusCode, message, data}; the pages use `data`. */
interface JourneyResponse<T> {
  statusCode: number;
  message: string;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private adminAuth = inject(AdminAuthService);

  /**
   * POST {journeyApiUrl}/adminAvengers with {screen, ...fields}; returns the response's `data`.
   * The admin token is sent by hand because this call goes to the journey API, not to apiUrl.
   */
  adminAvengers<T>(screen: string, fields: Record<string, unknown> = {}): Observable<T> {
    return this.http
      .post<JourneyResponse<T>>(environment.journeyApiUrl + '/adminAvengers', { screen, ...fields }, {
        headers: this.adminHeaders(),
        context: isActionScreen(screen) ? asAction() : undefined,
      })
      .pipe(map((response) => response.data), catchError((error: unknown) => this.journeyError(error)));
  }

  /** POST {journeyApiUrl}{path} with the admin token and the body (an action); returns the response's `data` (empty for actions that only confirm). */
  adminPost<T = unknown>(path: string, body: unknown): Observable<T> {
    return this.http
      .post<JourneyResponse<T>>(environment.journeyApiUrl + path, body, { headers: this.adminHeaders(), context: asAction() })
      .pipe(map((response) => response.data), catchError((error: unknown) => this.journeyError(error)));
  }

  /** GET {journeyApiUrl}{path} with the admin token; returns the response's `data`. */
  adminGet<T>(path: string): Observable<T> {
    return this.http
      .get<JourneyResponse<T>>(environment.journeyApiUrl + path, { headers: this.adminHeaders() })
      .pipe(map((response) => response.data), catchError((error: unknown) => this.journeyError(error)));
  }

  /** GET request; params become the query string, e.g. { vip: 'All' } → "?vip=All". */
  get<T>(path: string, params?: Record<string, string>): Observable<T> {
    return this.http.get<T>(API_BASE_URL + path, { params });
  }

  post<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.post<T>(API_BASE_URL + path, body, { context: asAction() });
  }

  patch<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.patch<T>(API_BASE_URL + path, body, { context: asAction() });
  }

  put<T>(path: string, body: unknown = {}): Observable<T> {
    return this.http.put<T>(API_BASE_URL + path, body, { context: asAction() });
  }

  // The admin token for journey-API calls; without a saved session the header is left out.
  private adminHeaders(): HttpHeaders {
    const token = this.adminAuth.token;
    return token ? new HttpHeaders({ Authorization: `Bearer ${token}` }) : new HttpHeaders();
  }

  // A 401 from the journey API logs the admin out (as adminAuthInterceptor does for apiUrl calls); the error still reaches the page.
  private journeyError(error: unknown): Observable<never> {
    if (error instanceof HttpErrorResponse && error.status === HTTP_UNAUTHORIZED) this.adminAuth.logout();
    return throwError(() => error);
  }
}

/** The error text to show the admin: the server's message when it sent one (e.g. "Amount exceeds ... balance"), otherwise "Request failed". */
export function errorMessage(error: unknown): string {
  const serverMessage = error instanceof HttpErrorResponse ? error.error?.message : undefined;
  return typeof serverMessage === 'string' ? serverMessage : 'Request failed';
}
