import { Component } from '@angular/core';
import { Api } from '../../services/api';
import { AuthService } from '../../services/auth';
import { NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-profile',
  standalone: false,
  templateUrl: './profile.html',
  styleUrls: ['./profile.css'],
})
export class Profile {
  activeTab = 'profile';

  isPasswordModalOpen = false;
  isOrderDetailsModalOpen = false;
  isMyBooksModalOpen = false;

  selectedOrder: any = null;
  selectedBook: any = null;
  jwtPayload: any = null;
  error = '';

  profile = {
    name: '',
    email: '',
    Role: '',
    id: '',
  };

  currentPassword = '';
  newPassword = '';
  confirmPassword = '';

  notifications = {
    email: true,
    sms: true,
    orders: true,
    marketing: false,
  };

  orders: any[] = [];
  userBooks: any[] = [];
  userBooksLoading = false;
  userBooksError = '';

  uploadForm = {
    Title: '',
    Author: '',
    Price: 0,
    Description: '',
    Stock: 0,
    Category: '',
    image: null as File | null,
    pdf: null as File | null,
  };

  uploadError = '';
  uploadSuccess = '';
  isUploading = false;

  constructor(
    private api: Api,
    private authService: AuthService,
    private notificationService: NotificationService,
  ) {
    this.loadProfileFromToken();
  }


  private loadProfileFromToken(): void {
    const payload = this.authService.getDecodedToken();

    if (!payload) {
      return;
    }

    this.jwtPayload = payload;
    this.profile.name = String(payload.Name ?? payload.name ?? '');
    this.profile.email = String(payload.Email ?? payload.email ?? '');
    this.profile.Role = String(payload.Role ?? payload.role ?? '');
    this.profile.id = String(payload.id ?? payload._id ?? payload.userId ?? '');
  }

  private resolveBookTitles(items: any[]): void {
    if (!Array.isArray(items)) {
      return;
    }

    items.forEach((item) => {
      const bookId = item?.Book?._id || item?.BookId || (typeof item?.Book === 'string' ? item.Book : null);

      if ((item?.Book && item.Book.Title) || !bookId) {
        return;
      }

      this.api.getBookById(String(bookId)).subscribe({
        next: (response: any) => {
          if (!item.Book) {
            item.Book = {};
          }

          const title =
            response?.book?.Title ||
            response?.book?.title ||
            response?.data?.Title ||
            response?.Title ||
            response?.title ||
            (Array.isArray(response) && response[0] && (response[0].Title || response[0].title));

          const price =
            response?.book?.Price ||
            response?.book?.price ||
            response?.Price ||
            response?.price ||
            response?.data?.Price ||
            (Array.isArray(response) && response[0] && (response[0].Price || response[0].price));

          if (title) {
            item.Book.Title = title;
            item._resolvedTitle = title;
          }

          if (price != null) {
            item.Book.Price = Number(price);
            item._resolvedPrice = Number(price);
          }
        },
      });
    });
  }

  openModal(): void {
    this.isPasswordModalOpen = true;
  }

  closeModal(): void {
    this.isPasswordModalOpen = false;
  }

  changePassword(): void {
    if (this.newPassword !== this.confirmPassword) {
      this.notificationService.showError('New password and confirm password do not match.');
      return;
    }

    this.error = '';
    this.api
      .updateUserProfile({
        CurrentPassword: this.currentPassword,
        NewPassword: this.newPassword,
        ConfirmPassword: this.confirmPassword,
      })
      .subscribe({
        next: (result: any) => {
          if (result.user) {
            this.profile.name = result.user.Name || this.profile.name;
            this.profile.email = result.user.Email || this.profile.email;
            this.profile.Role = result.user.Role || this.profile.Role;
          }

          this.currentPassword = '';
          this.newPassword = '';
          this.confirmPassword = '';
          this.closeModal();
        },
        error: (err: any) => {
          this.error = err?.error?.message || 'Password update failed';
        },
      });
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;

    if (tab === 'orders' && this.orders.length === 0) {
      this.fetchOrders();
    }

    if (tab === 'mybooks' && this.userBooks.length === 0) {
      this.fetchUserBooks();
    }
  }

  saveProfile(): void {
    this.error = '';
    this.api.updateUserProfile({ Name: this.profile.name }).subscribe({
      next: (result: any) => {
        if (result.user) {
          this.profile.name = result.user.Name || this.profile.name;
          this.profile.email = result.user.Email || this.profile.email;
          this.profile.Role = result.user.Role || this.profile.Role;
        }
      },
      error: (err: any) => {
        this.error = err?.error?.message || 'Update failed';
      },
    });
  }

  fetchOrders(): void {
    this.api.getOrders().subscribe({
      next: (res: any) => {
        const list = Array.isArray(res) ? res : Array.isArray(res.orders) ? res.orders : [];
        this.orders = list.map((order: any) => ({
          id: order._id,
          number: order._id ? String(order._id).slice(-6) : '',
          date: order.createdAt ? new Date(order.createdAt).toLocaleString() : '',
          status: order.Status || order.status || 'pending',
          items: Array.isArray(order.Books)
            ? order.Books.reduce((sum: number, item: any) => sum + (item.Quantity || 0), 0)
            : 0,
          total: order.TotalPrice || order.total || 0,
          raw: order,
        }));
      },
      error: (err: any) => {
        this.error = err?.error?.message || 'Failed to load orders';
      },
    });
  }

  fetchUserBooks(): void {
    this.userBooksLoading = true;
    this.userBooksError = '';

    this.api.getUserBooks().subscribe({
      next: (res: any) => {
        this.userBooksLoading = false;
        const booksList = Array.isArray(res) ? res : Array.isArray(res.books) ? res.books : [];
        this.userBooks = booksList.map((book: any) => ({
          id: book._id || book.BookId,
          title: book.Title || 'Untitled',
          author: book.Author || 'Unknown',
          description: book.Description || '',
          image: book.Image || '',
          pdf: book.Pdf || '',
          category: book.Category || '',
          price: book.Price || 0,
          raw: book,
        }));
      },
      error: (err: any) => {
        this.userBooksLoading = false;
        this.userBooksError = err?.error?.message || 'Failed to load your books';
      },
    });
  }

  openBookDetails(book: any): void {
    this.selectedBook = book;
    this.isMyBooksModalOpen = true;
  }

  closeBookDetails(): void {
    this.selectedBook = null;
    this.isMyBooksModalOpen = false;
  }

  downloadBook(bookPdfUrl: string, bookTitle: string): void {
    if (!bookPdfUrl) {
      this.notificationService.showError('PDF not available for this book.');
      return;
    }

    const link = document.createElement('a');
    link.href = bookPdfUrl;
    link.download = `${bookTitle}.pdf`;
    link.click();

    this.notificationService.showSuccess(`Downloading "${bookTitle}"...`);
  }

  openOrderDetails(order: any): void {
    this.selectedOrder = order;
    this.resolveBookTitles(this.selectedOrder.raw?.Books || []);
    this.isOrderDetailsModalOpen = true;
  }

  closeOrderDetails(): void {
    this.selectedOrder = null;
    this.isOrderDetailsModalOpen = false;
  }

  logout(): void {
    this.authService.clearSession();
    window.location.href = '/';
  }

  onFileSelected(event: Event, fieldName: 'image' | 'pdf'): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.uploadForm[fieldName] = file;
    }
  }

  uploadBook(): void {
    this.uploadError = '';
    this.uploadSuccess = '';

    if (
      !this.uploadForm.Title ||
      !this.uploadForm.Author ||
      !this.uploadForm.Price ||
      !this.uploadForm.Description ||
      !this.uploadForm.Category
    ) {
      this.uploadError = 'Please fill in all required fields.';
      return;
    }

    if (this.uploadForm.Price < 0) {
      this.uploadError = 'Price must be a positive number.';
      return;
    }

    if (this.uploadForm.Stock < 0) {
      this.uploadError = 'Stock must be a non-negative number.';
      return;
    }

    const formData = new FormData();
    formData.append('Title', this.uploadForm.Title);
    formData.append('Author', this.uploadForm.Author);
    formData.append('Price', String(this.uploadForm.Price));
    formData.append('Description', this.uploadForm.Description);
    formData.append('Stock', String(this.uploadForm.Stock));
    formData.append('Category', this.uploadForm.Category);

    if (this.uploadForm.image) {
      formData.append('image', this.uploadForm.image, this.uploadForm.image.name);
    }

    if (this.uploadForm.pdf) {
      formData.append('pdf', this.uploadForm.pdf, this.uploadForm.pdf.name);
    }

    this.isUploading = true;
    this.api.addBook(formData).subscribe({
      next: () => {
        this.uploadSuccess =
          'Book uploaded successfully! It is pending admin approval and will appear once approved.';
        this.isUploading = false;
        this.uploadForm = {
          Title: '',
          Author: '',
          Price: 0,
          Description: '',
          Stock: 0,
          Category: '',
          image: null,
          pdf: null,
        };

        const imageInput = document.getElementById('imageInput') as HTMLInputElement | null;
        const pdfInput = document.getElementById('pdfInput') as HTMLInputElement | null;

        if (imageInput) {
          imageInput.value = '';
        }

        if (pdfInput) {
          pdfInput.value = '';
        }
      },
      error: (err: any) => {
        this.isUploading = false;
        this.uploadError = err?.error?.message || err?.error?.errors?.[0] || 'Upload failed';
      },
    });
  }
}
