package com.ebook.service;

import com.ebook.modal.LibraryItem; import com.ebook.repository.LibraryRepository; import org.springframework.stereotype.Service; import java.time.Instant; import java.util.List;

@Service
public class LibraryService {
  private final LibraryRepository libs; public LibraryService(LibraryRepository libs){ this.libs=libs; }
  public void addBooksToUserLibrary(String userId, List<String> bookIds){
    for(String bookId: bookIds){
      libs.findByUserIdAndBookId(userId, bookId).orElseGet(() ->
        libs.save(LibraryItem.builder().userId(userId).bookId(bookId).purchasedAt(Instant.now()).build())
      );
    }
  }
}