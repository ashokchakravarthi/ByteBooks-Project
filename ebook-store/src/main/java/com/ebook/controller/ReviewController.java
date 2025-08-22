package com.ebook.controller;

import com.ebook.modal.Review;
import com.ebook.service.ReviewService;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin
public class ReviewController {
	private final ReviewService svc;

	public ReviewController(ReviewService svc) {
		this.svc = svc;
	}

	@GetMapping("/book/{bookId}")
	public List<Review> byBook(@PathVariable("bookId") String bookId) {
		return svc.getByBook(bookId);
	}

	@PostMapping("/book/{bookId}")
	public Review add(@PathVariable("bookId") String bookId, @RequestParam("rating") int rating, @RequestParam("comment") String comment,
			Principal p) {
		return svc.addReview(p.getName(), bookId, rating, comment);
	}
}
