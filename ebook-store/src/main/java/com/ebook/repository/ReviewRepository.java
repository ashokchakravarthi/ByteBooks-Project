package com.ebook.repository;

 import org.springframework.data.mongodb.repository.MongoRepository;

import com.ebook.modal.Review;

import java.util.List; import java.util.Optional;

public interface ReviewRepository extends MongoRepository<Review, String> {
  List<Review> findByBookId(String bookId);
  Optional<Review> findByUserIdAndBookId(String userId, String bookId);
}