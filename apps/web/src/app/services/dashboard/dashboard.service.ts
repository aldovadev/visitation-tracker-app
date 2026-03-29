import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AddCompany } from '../../models/company.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseURL;

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
  }

  addCompany(payload: AddCompany): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/user`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  getCompany(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/user`, {
      headers: this.getAuthHeaders(),
    });
  }
}
