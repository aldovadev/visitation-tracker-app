import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class RecognizeService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseURL;

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
  }

  recognizeImage(payload: FormData): Observable<unknown> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    });
    return this.http.post(`${this.baseUrl}/recognize/face/`, payload, { headers });
  }

  recognizeQR(visitorId: string): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/recognize/qr/${visitorId}`, null, {
      headers: this.getAuthHeaders(),
    });
  }

  recognizeSetup(): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/recognize/setup/`, null, {
      headers: this.getAuthHeaders(),
    });
  }
}
