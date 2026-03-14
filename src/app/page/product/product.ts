import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Book } from '../../models/book.model';
import { Api, Review } from '../../services/api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-product',
  standalone: false,
  templateUrl: './product.html',
  styleUrl: './product.css',
})
export class Product implements OnInit {
  book: Book | null = null;
  loading = true;
  error = '';
  quantity = 1;
  reviews: Review[] = [];
  isLoggedIn = false;
  currentUserId: string | null = null;
  currentUserRole: string | null = null;
  editingReviewId: string | null = null;

  newReview = {
    rating: 5,
    comment: '',
  };

  editReviewData = {
    rating: 5,
    comment: '',
  };

  constructor(
    private route: ActivatedRoute,
    private api: Api,
    private authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.loadViewerState();

    const bookId = this.route.snapshot.paramMap.get('id');
    if (!bookId) {
      this.loading = false;
      this.error = 'Book id is missing.';
      return;
    }

    this.loadBook(bookId);
    this.loadReviews(bookId);
  }

  private loadViewerState(): void {
    this.isLoggedIn = this.authService.isLoggedIn();
    this.currentUserId = this.authService.getUserId();
    this.currentUserRole = this.authService.getRole();
  }

  loadBook(id: string): void {
    this.loading = true;

    this.api.getBookById(id).subscribe({
      next: (response: any) => {
        const book = response?.book;

        if (!book) {
          this.error = 'Book details are not available right now.';
          this.loading = false;
          return;
        }

        this.book = {
          id: book._id,
          BookId: book._id,
          title: book.Title,
          author: book.Author,
          price: book.Price,
          description: book.Description,
          image: book.Image,
          Category: book.Category,
        };

        this.loading = false;
      },
      error: () => {
        this.error = 'Error loading book details';
        this.loading = false;
      },
    });
  }

  loadReviews(id: string): void {
    this.api.getReviewsByBookId(id).subscribe({
      next: (response: any[]) => {
        this.reviews = response.map((review: any) => ({
          _id: review._id,
          User: review.User,
          Book: review.Book,
          Rating: review.Rating,
          Review: review.Review,
          CreatedAT: review.createdAt || review.CreatedAT,
          createdAt: review.createdAt,
          updatedAt: review.updatedAt,
        }));
      },
    });
  }

  addBookToCart(): void {
    if (!this.book?.id) {
      return;
    }

    this.api.addBookToCart(this.book.id, this.quantity).subscribe({
      next: () => {
        this.error = '';
      },
      error: () => {
        this.error = 'Error adding to cart';
      },
    });
  }

  addToWishlist(): void {
    if (!this.book?.id) {
      return;
    }

    this.api.addToWishlist(this.book.id).subscribe({
      next: () => {
        this.error = '';
      },
      error: () => {
        this.error = 'Error adding to wishlist';
      },
    });
  }

  canModifyReview(review: Review): boolean {
    return review.User === this.currentUserId || this.currentUserRole === 'admin';
  }

  submitReview(): void {
    if (!this.book?.id) {
      return;
    }

    const data = {
      BookId: this.book.id,
      Rating: this.newReview.rating,
      Review: this.newReview.comment.trim(),
    };

    this.api.addReview(data).subscribe({
      next: () => {
        if (!this.book?.id) {
          return;
        }

        this.loadReviews(this.book.id);
        this.newReview = { rating: 5, comment: '' };
      },
      error: () => {
        this.error = 'Error submitting review';
      },
    });
  }

  startEditReview(review: Review): void {
    this.editingReviewId = review._id;
    this.editReviewData = {
      rating: review.Rating,
      comment: review.Review,
    };
  }

  cancelEditReview(): void {
    this.editingReviewId = null;
    this.editReviewData = {
      rating: 5,
      comment: '',
    };
  }

  saveReviewEdit(): void {
    if (!this.editingReviewId) {
      return;
    }

    this.api
      .editReview(this.editingReviewId, {
        Rating: this.editReviewData.rating,
        Review: this.editReviewData.comment.trim(),
      })
      .subscribe({
        next: () => {
          if (!this.book?.id) {
            return;
          }

          this.loadReviews(this.book.id);
          this.cancelEditReview();
        },
        error: () => {
          this.error = 'Error updating review';
        },
      });
  }

  deleteReview(reviewId: string): void {
    if (!confirm('Are you sure you want to delete this review?')) {
      return;
    }

    this.api.deleteReview(reviewId).subscribe({
      next: () => {
        if (this.book?.id) {
          this.loadReviews(this.book.id);
        }
      },
      error: () => {
        this.error = 'Error deleting review';
      },
    });
  }
}
