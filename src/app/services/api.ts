import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { API_PATHS } from '../core/config/api-paths';
import { CartItem } from '../models/book.model';

export interface Review {
  _id: string;
  User: string;
  Book: string;
  Rating: number;
  Review: string;
  CreatedAT: string;
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class Api {
  private readonly baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private buildUrl(path: string): string {
    return `${this.baseUrl}/${path}`;
  }

  private get<T = any>(path: string): Observable<T> {
    return this.http.get<T>(this.buildUrl(path));
  }

  private post<T = any>(path: string, body: unknown): Observable<T> {
    return this.http.post<T>(this.buildUrl(path), body);
  }

  private put<T = any>(path: string, body: unknown): Observable<T> {
    return this.http.put<T>(this.buildUrl(path), body);
  }

  private patch<T = any>(path: string, body: unknown): Observable<T> {
    return this.http.patch<T>(this.buildUrl(path), body);
  }

  private delete<T = any>(path: string): Observable<T> {
    return this.http.delete<T>(this.buildUrl(path));
  }

  addBookToCart(BookId: string, Qty = 1): Observable<any> {
    return this.post(API_PATHS.cart, { BookId, Qty });
  }

  getCartItems(): Observable<{ items: CartItem[] }> {
    return this.get<{ items: CartItem[] }>(API_PATHS.cart);
  }

  updateCartItem(BookId: string, Quantity: number): Observable<any> {
    return this.put(API_PATHS.cartLegacy, { BookId, Quantity });
  }

  removeFromCart(bookId: string): Observable<any> {
    return this.delete(`${API_PATHS.cartLegacy}/${bookId}`);
  }

  updateUserProfile(data: unknown): Observable<any> {
    return this.patch(`${API_PATHS.users}/Profile`, data);
  }

  getOrders(): Observable<any> {
    return this.get(API_PATHS.orders);
  }

  getBooks(): Observable<any> {
    return this.get(API_PATHS.books);
  }

  DisplayHome(): Observable<any> {
    return this.get(`${API_PATHS.books}?limit=4`);
  }

  getBookById(id: string): Observable<any> {
    return this.get(`${API_PATHS.books}/${id}`);
  }

  addBook(formData: FormData): Observable<any> {
    return this.post(API_PATHS.books, formData);
  }

  verifyPaymentSession(sessionId: string): Observable<any> {
    return this.post(API_PATHS.paymentVerifySession, {
      sessionId,
      session_id: sessionId,
    });
  }

  registerUser(data: unknown): Observable<any> {
    return this.post(`${API_PATHS.users}/Register`, data);
  }

  loginUser(data: unknown): Observable<any> {
    return this.post(`${API_PATHS.users}/Login`, data);
  }

  getReviewsByBookId(bookId: string): Observable<Review[]> {
    return this.get<Review[]>(`${API_PATHS.reviews}/${bookId}`);
  }

  addReview(reviewData: { BookId: string; Rating: number; Review: string }): Observable<any> {
    return this.post(API_PATHS.reviews, reviewData);
  }

  editReview(reviewId: string, data: { Rating?: number; Review?: string }): Observable<any> {
    return this.put(`${API_PATHS.review}/${reviewId}`, data);
  }

  deleteReview(reviewId: string): Observable<any> {
    return this.delete(`${API_PATHS.review}/${reviewId}`);
  }

  addToWishlist(bookId: string): Observable<any> {
    return this.post(API_PATHS.wishlist, { bookId });
  }

  removeFromWishlist(bookId: string): Observable<any> {
    return this.delete(`${API_PATHS.wishlist}/${bookId}`);
  }

  postAI(query: string): Observable<any> {
    return this.post(API_PATHS.ai, { query });
  }

  getAllBooksForAdmin(): Observable<any> {
    return this.get(API_PATHS.adminBooks);
  }

  addBookAsAdmin(book: unknown): Observable<any> {
    return this.post(API_PATHS.books, book);
  }

  updateBookAsAdmin(bookId: string, bookData: unknown): Observable<any> {
    return this.put(`${API_PATHS.books}/${bookId}`, bookData);
  }

  deleteBookAsAdmin(bookId: string): Observable<any> {
    return this.delete(`${API_PATHS.books}/${bookId}`);
  }

  approveBook(bookId: string): Observable<any> {
    return this.patch(`${API_PATHS.books}/${bookId}/approve`, {});
  }

  rejectBook(bookId: string): Observable<any> {
    return this.patch(`${API_PATHS.books}/${bookId}/reject`, {});
  }

  getAllUsersForAdmin(): Observable<any> {
    return this.get(API_PATHS.adminUsers);
  }

  getUserByIdForAdmin(userId: string): Observable<any> {
    return this.get(`${API_PATHS.adminUsers}/${userId}`);
  }

  deleteUserAsAdmin(userId: string): Observable<any> {
    return this.delete(`${API_PATHS.adminUsers}/${userId}`);
  }

  changeUserRoleAsAdmin(userId: string, role: string): Observable<any> {
    return this.patch(`${API_PATHS.adminUsers}/role/${userId}`, { Role: role });
  }

  getPendingBooks(): Observable<any> {
    return this.get(API_PATHS.pendingBooks);
  }

  approvePendingBook(pendingBookId: string): Observable<any> {
    return this.post(`${API_PATHS.pendingBooks}/${pendingBookId}/approve`, {});
  }

  rejectPendingBook(pendingBookId: string, reason: string): Observable<any> {
    return this.post(`${API_PATHS.pendingBooks}/${pendingBookId}/reject`, { reason });
  }

  getUserPendingBooks(userId: string): Observable<any> {
    return this.get(`${API_PATHS.pendingBooks}/user/${userId}`);
  }

  getHeroBooks(): Observable<any> {
    return this.get(API_PATHS.heroBooks);
  }

  updateHeroBooks(bookIds: string[]): Observable<any> {
    return this.put(API_PATHS.heroBooks, { bookIds });
  }

  getTopCategories(): Observable<any> {
    return this.get(API_PATHS.topCategories);
  }

  getUserBooks(): Observable<any> {
    return this.get(`${API_PATHS.users}/my-books`);
  }
}
