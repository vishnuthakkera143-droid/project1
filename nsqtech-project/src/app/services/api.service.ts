import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:5000/api';
  
  private userSubject = new BehaviorSubject<any>(null);
  public user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    // Load user on initialization
    const storedUser = localStorage.getItem('nsq_user');
    if (storedUser) {
      try {
        this.userSubject.next(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem('nsq_user');
        localStorage.removeItem('nsq_token');
      }
    }
  }

  private getHeaders(): HttpHeaders {
    const token = localStorage.getItem('nsq_token');
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(res => {
        if (res && res.token) {
          localStorage.setItem('nsq_token', res.token);
          localStorage.setItem('nsq_user', JSON.stringify(res.user));
          this.userSubject.next(res.user);
        }
      })
    );
  }

  register(user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/auth/register`, user).pipe(
      tap(res => {
        if (res && res.token) {
          localStorage.setItem('nsq_token', res.token);
          localStorage.setItem('nsq_user', JSON.stringify(res.user));
          this.userSubject.next(res.user);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem('nsq_token');
    localStorage.removeItem('nsq_user');
    this.userSubject.next(null);
  }

  getCurrentUser() {
    return this.userSubject.value;
  }

  isLoggedIn(): boolean {
    return !!localStorage.getItem('nsq_token');
  }

  getVerifications(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/verifications`, { headers: this.getHeaders() });
  }

  createVerification(type: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/verifications`, { type }, { headers: this.getHeaders() });
  }

  updateVerificationStatus(id: string, status: string): Observable<any> {
    return this.http.patch<any>(`${this.apiUrl}/verifications/${id}`, { status }, { headers: this.getHeaders() });
  }

  getStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/verifications/stats`, { headers: this.getHeaders() });
  }

  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/users`, { headers: this.getHeaders() });
  }

  addUser(user: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/users`, user, { headers: this.getHeaders() });
  }
}
