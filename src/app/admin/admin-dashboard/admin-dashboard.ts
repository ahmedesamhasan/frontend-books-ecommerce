import { Component, OnDestroy, OnInit } from '@angular/core';
import { forkJoin, of, Subject } from 'rxjs';
import { catchError, takeUntil } from 'rxjs/operators';
import { Api } from '../../services/api';
import { AuthService } from '../../services/auth';
import { Notification, SocketService } from '../../services/socket.service';

interface PendingBookOwner {
  Name: string;
}

interface PendingBook {
  _id: string;
  Title: string;
  Author: string;
  Category: string;
  Price: number;
  Owner?: PendingBookOwner;
  createdAt: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: false,
  templateUrl: './admin-dashboard.html',
  styleUrl: './admin-dashboard.css',
})
export class AdminDashboard implements OnInit, OnDestroy {
  totalUsers = 0;
  totalBooks = 0;
  totalOrders = 0;
  pendingBooksCount = 0;
  isLoading = false;
  pendingBooks: PendingBook[] = [];
  isPendingLoading = false;
  selectedPendingBook: PendingBook | null = null;
  rejectionReason = '';
  showApprovalModal = false;
  showRejectionModal = false;
  notifications: Notification[] = [];
  isSocketConnected = false;

  private destroyNotifier = new Subject<void>();

  constructor(
    private api: Api,
    private authService: AuthService,
    private socketService: SocketService,
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
    this.loadPendingBooks();
    this.initializeWebSocket();
    this.subscribeToNotifications();
  }

  private initializeWebSocket(): void {
    this.socketService.connect(this.authService.getUserId() || 'admin');

    this.socketService
      .getConnectionStatus()
      .pipe(takeUntil(this.destroyNotifier))
      .subscribe((status) => {
        this.isSocketConnected = status;
      });
  }

  private subscribeToNotifications(): void {
    this.socketService
      .getNotifications()
      .pipe(takeUntil(this.destroyNotifier))
      .subscribe((notifications) => {
        this.notifications = notifications;
      });
  }

  loadDashboardData(): void {
    this.isLoading = true;

    forkJoin({
      books: this.api.getAllBooksForAdmin().pipe(catchError(() => of([]))),
      orders: this.api.getOrders().pipe(catchError(() => of([]))),
      users: this.api.getAllUsersForAdmin().pipe(catchError(() => of([]))),
    })
      .pipe(takeUntil(this.destroyNotifier))
      .subscribe({
        next: ({ books, orders, users }: any) => {
          this.totalBooks = books?.books?.length || books?.length || 0;
          this.totalOrders = orders?.orders?.length || orders?.length || 0;
          this.totalUsers = users?.users?.length || users?.length || 0;
          this.isLoading = false;
        },
        error: () => {
          this.isLoading = false;
        },
      });
  }

  loadPendingBooks(): void {
    this.isPendingLoading = true;
    this.api.getPendingBooks().subscribe({
      next: (response: any) => {
        this.pendingBooks = response.books || [];
        this.pendingBooksCount = response.count || 0;
        this.isPendingLoading = false;
      },
      error: () => {
        this.isPendingLoading = false;
      },
    });
  }

  approvePendingBook(): void {
    if (!this.selectedPendingBook) {
      return;
    }

    this.api.approvePendingBook(this.selectedPendingBook._id).subscribe({
      next: () => {
        this.closeModals();
        this.loadPendingBooks();
        this.loadDashboardData();
      },
    });
  }

  rejectPendingBook(): void {
    if (!this.selectedPendingBook || !this.rejectionReason.trim()) {
      return;
    }

    this.api.rejectPendingBook(this.selectedPendingBook._id, this.rejectionReason).subscribe({
      next: () => {
        this.closeModals();
        this.loadPendingBooks();
      },
    });
  }

  openApprovalModal(book: PendingBook): void {
    this.selectedPendingBook = book;
    this.showApprovalModal = true;
  }

  openRejectionModal(book: PendingBook): void {
    this.selectedPendingBook = book;
    this.rejectionReason = '';
    this.showRejectionModal = true;
  }

  closeModals(): void {
    this.showApprovalModal = false;
    this.showRejectionModal = false;
    this.selectedPendingBook = null;
    this.rejectionReason = '';
  }

  clearNotifications(): void {
    this.socketService.clearNotifications();
  }

  removeNotification(index: number): void {
    this.socketService.removeNotification(index);
  }

  getNotificationIcon(type: string): string {
    if (type === 'order') {
      return 'bi-bag-check-fill';
    }

    if (type === 'book') {
      return 'bi-book-half';
    }

    return 'bi-bell-fill';
  }

  getNotificationBadgeClass(type: string): string {
    if (type === 'order') {
      return 'badge bg-success';
    }

    if (type === 'book') {
      return 'badge bg-info';
    }

    return 'badge bg-secondary';
  }

  ngOnDestroy(): void {
    this.destroyNotifier.next();
    this.destroyNotifier.complete();
    this.socketService.disconnect();
  }
}
