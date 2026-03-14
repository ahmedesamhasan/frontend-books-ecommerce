import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { jwtDecode } from 'jwt-decode';
import { TokenStorageService } from '../core/services/token-storage.service';

interface JwtPayload {
  id?: string;
  _id?: string;
  userId?: string;
  Name?: string;
  name?: string;
  Email?: string;
  email?: string;
  Role?: string;
  role?: string;
  [key: string]: unknown;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  constructor(private tokenStorage: TokenStorageService) {}

  getToken(): string | null {
    return this.tokenStorage.getToken();
  }

  isLoggedIn(): boolean {
    return this.tokenStorage.hasToken();
  }

  getDecodedToken(): JwtPayload | null {
    const token = this.getToken();

    if (!token) {
      return null;
    }

    try {
      return jwtDecode<JwtPayload>(token);
    } catch {
      return null;
    }
  }

  getRole(): string | null {
    const decoded = this.getDecodedToken();
    const role = decoded?.Role ?? decoded?.role;

    return typeof role === 'string' ? role.toLowerCase() : null;
  }

  getUserId(): string | null {
    const decoded = this.getDecodedToken();
    const userId = decoded?.id ?? decoded?._id ?? decoded?.userId;

    return typeof userId === 'string' ? userId : null;
  }

  isAdmin(): boolean {
    return this.getRole() === 'admin';
  }

  clearSession(): void {
    this.tokenStorage.clearToken();
  }

  refreshToken(): Observable<null> {
    return of(null);
  }
}
