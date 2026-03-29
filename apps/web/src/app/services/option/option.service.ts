import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class OptionService {
  private http = inject(HttpClient);
  private baseUrl = environment.baseURL;

  companyOption(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/option/company`);
  }
}
