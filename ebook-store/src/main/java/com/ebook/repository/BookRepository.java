package com.ebook.repository;
 import org.springframework.data.domain.*;
import org.springframework.data.mongodb.repository.MongoRepository;

import com.ebook.modal.Book;

import java.util.Optional;

public interface BookRepository extends MongoRepository<Book, String> {
  Page<Book> findByCategoryIgnoreCase(String category, Pageable pageable);
  Page<Book> findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(String q1, String q2, Pageable pageable);
  Optional<Book> findByIsbn(String isbn);
  Optional<Book> findByTitleIgnoreCase(String title);
}