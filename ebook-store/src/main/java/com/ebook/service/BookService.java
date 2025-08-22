package com.ebook.service;

import org.springframework.data.domain.*; import org.springframework.stereotype.Service;

import com.ebook.modal.Book;
import com.ebook.repository.BookRepository;

@Service
public class BookService {
  private final BookRepository books; public BookService(BookRepository books){ this.books=books; }
  public Page<Book> list(String category, int page, int size, String sort){
    Pageable pageable = PageRequest.of(page, size, Sort.by(sort==null?"title":sort));
    return category==null? books.findAll(pageable) : books.findByCategoryIgnoreCase(category, pageable);
  }
  public Page<Book> search(String q, int page, int size, String sort){
    Pageable pageable = PageRequest.of(page, size, Sort.by(sort==null?"title":sort));
    return books.findByTitleContainingIgnoreCaseOrAuthorContainingIgnoreCase(q,q,pageable);
  }
}