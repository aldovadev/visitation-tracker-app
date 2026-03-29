import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { NewEmployee } from '../../models/employee.model';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseURL;

  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    });
  }

  getEmployee(companyId: string): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/employee/${companyId}`, {
      headers: this.getAuthHeaders(),
    });
  }

  getEmployeeProfile(employeeId: string): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/employee/profile/${employeeId}`, {
      headers: this.getAuthHeaders(),
    });
  }

  createEmployee(payload: NewEmployee): Observable<unknown> {
    return this.http.post(`${this.baseUrl}/employee`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  deleteEmployee(employeeId: string): Observable<unknown> {
    return this.http.delete(`${this.baseUrl}/employee/${employeeId}`, {
      headers: this.getAuthHeaders(),
    });
  }

  editEmployee(employeeId: string, payload: NewEmployee): Observable<unknown> {
    return this.http.patch(`${this.baseUrl}/employee/${employeeId}`, payload, {
      headers: this.getAuthHeaders(),
    });
  }

  uploadImage(employeeId: string, payload: FormData): Observable<unknown> {
    const headers = new HttpHeaders({
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    });
    return this.http.post(`${this.baseUrl}/employee/upload/${employeeId}`, payload, { headers });
  }
}
