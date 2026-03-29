import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NewVisitor, VisitorStatus } from '../../models/visitor.model';

@Injectable({ providedIn: 'root' })
export class VisitorManagementService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseURL;

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
  }

  getVisitor(status: string): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/visitor?status=${status}`, {
      headers: this.getAuthHeaders(),
    });
  }

  visitorStatus(payload: VisitorStatus): Observable<unknown> {
    return this.http.put(`${this.baseUrl}/visitor/status`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  deleteVisitor(id: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/visitor/${id}`, {
      headers: this.getAuthHeaders(),
    });
  }

  getStatusId(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/option/visit-status`, {
      headers: this.getAuthHeaders(),
    });
  }

  getVisitorProfile(visitorId: string): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/visitor/profile/${visitorId}`, {
      headers: this.getAuthHeaders(),
    });
  }

  getVisitorImage(url: string): Observable<Blob> {
    const headers = this.getAuthHeaders();
    return this.http.get(url, { headers, responseType: 'blob' });
  }

  updateVisitor(payload: NewVisitor, visitorId: string): Observable<unknown> {
    return this.http.patch(`${this.baseUrl}/visitor/detail/${visitorId}`, payload, {
      headers: this.getAuthHeaders(),
    });
  }
}
