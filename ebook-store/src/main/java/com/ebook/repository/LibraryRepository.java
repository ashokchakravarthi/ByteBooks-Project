package com.ebook.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.ebook.modal.LibraryItem;

import java.util.List; import java.util.Optional;
public interface LibraryRepository extends MongoRepository<LibraryItem, String> {
  List<LibraryItem> findByUserId(String userId);
  Optional<LibraryItem> findByUserIdAndBookId(String userId, String bookId);
}