package com.ebook.controller;

import com.ebook.dto.*;
import com.ebook.modal.Book;
import com.ebook.repository.BookRepository;
import com.ebook.service.S3Service; // your existing S3 service
import org.springframework.data.domain.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;

@RestController
@RequestMapping("/api/admin/books")
@CrossOrigin
@PreAuthorize("hasRole('ADMIN')")
public class AdminBookController {
  private final BookRepository books; private final S3Service s3;
  public AdminBookController(BookRepository books, S3Service s3){ this.books=books; this.s3=s3; }

  @PostMapping
  public Book create(@RequestBody BookCreateRequest req){
    books.findByIsbn(req.isbn()).ifPresent(b->{ throw new RuntimeException("ISBN already exists"); });
    var b = Book.builder()
      .isbn(req.isbn()).title(req.title()).author(req.author())
      .description(req.description()).authorBio(req.authorBio())
      .category(req.category()).price(req.price())
      .coverImageUrl(req.coverImageUrl()).s3Key(req.s3Key())
      .averageRating(0.0).ratingsCount(0)
      .build();
    return books.save(b);
  }

  @PutMapping("/{id}")
  public Book update(@PathVariable("id") String id, @RequestBody BookUpdateRequest req){
    var b = books.findById(id).orElseThrow();
    if(req.title()!=null) b.setTitle(req.title());
    if(req.author()!=null) b.setAuthor(req.author());
    if(req.description()!=null) b.setDescription(req.description());
    if(req.authorBio()!=null) b.setAuthorBio(req.authorBio());
    if(req.category()!=null) b.setCategory(req.category());
    if(req.price()!=null) b.setPrice(req.price());
    if(req.coverImageUrl()!=null) b.setCoverImageUrl(req.coverImageUrl());
    if(req.s3Key()!=null) b.setS3Key(req.s3Key());
    return books.save(b);
  }

  @DeleteMapping("/{id}")
  public void delete(@PathVariable("id") String id){ books.deleteById(id); }

  @GetMapping
  public Page<Book> list(@RequestParam(defaultValue="0",name = "page") int page,
                         @RequestParam(defaultValue="20",name="size") int size,
                         @RequestParam(defaultValue="title",name="sort") String sort){
    return books.findAll(PageRequest.of(page, size, Sort.by(sort)));
  }

  @GetMapping("/{id}")
  public Book get(@PathVariable("id") String id){ return books.findById(id).orElseThrow(); }

  // Optional: admin PDF upload and set as s3Key
  @PostMapping("/upload")
  public ResponseEntity<String> upload(@RequestParam("file") MultipartFile file,
                                       @RequestParam("s3Key") String s3Key) throws IOException {
    String result = s3.uploadFile(s3Key, file); // uses your S3Service
    return ResponseEntity.ok(result);
  }
}
