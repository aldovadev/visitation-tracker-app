import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NewVisitor, Otp } from '../../models/visitor.model';

@Injectable({ providedIn: 'root' })
export class VisitorService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseURL;

  createVisitor(payload: NewVisitor): Observable<unknown> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${localStorage.getItem('visitToken')}`,
    });
    return this.http.post(`${this.baseUrl}/visitor/detail`, payload, { headers });
  }

  getOTP(email: string): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/auth/create/otp/${email}`);
  }

  verifyOTP(payload: Otp): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/auth/verify/otp`, payload);
  }

  uploadPicture(payload: FormData, visitId: string): Observable<unknown> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('visitToken')}`,
    });
    return this.http.post(`${this.baseUrl}/visitor/upload/${visitId}`, payload, { headers });
  }

  trackVisit(visitId: string): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/visitor/track/${visitId}`);
  }
}
