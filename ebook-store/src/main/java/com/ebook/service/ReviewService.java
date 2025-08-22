package com.ebook.service;

import org.springframework.stereotype.Service;

import com.ebook.modal.Review;
import com.ebook.repository.BookRepository;
import com.ebook.repository.ReviewRepository;
import com.ebook.repository.UserRepository;

import java.time.Instant;
import java.util.List;

@Service
public class ReviewService {
	private final ReviewRepository reviews;
	private final BookRepository books;

	private final UserRepository users; // ← inject users

	  public ReviewService(ReviewRepository reviews, BookRepository books, UserRepository users){
	    this.reviews = reviews; this.books = books; this.users = users;
	  }

	  public Review addReview(String userId, String bookId, int rating, String comment){
	    reviews.findByUserIdAndBookId(userId, bookId)
	           .ifPresent(r -> { throw new RuntimeException("You already reviewed this book"); });

	    var u = users.findById(userId).orElseThrow(); // get name/email
	    var review = Review.builder()
	        .userId(userId)
	        .userName(u.getName())              // ← set name
	        .userEmail(u.getEmail())            // ← set email
	        .bookId(bookId)
	        .rating(rating)
	        .comment(comment)
	        .createdAt(Instant.now())
	        .build();

	    var saved = reviews.save(review);

	    // denormalize rating back to Book
	    var list = reviews.findByBookId(bookId);
	    double avg = list.stream().mapToInt(Review::getRating).average().orElse(0);
	    var book = books.findById(bookId).orElseThrow();
	    book.setAverageRating(avg);
	    book.setRatingsCount(list.size());
	    books.save(book);

	    return saved;
	  }
	
	public List<Review> getByBook(String bookId) {
		return reviews.findByBookId(bookId);
	}
}