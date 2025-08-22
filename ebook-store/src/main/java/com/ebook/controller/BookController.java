package com.ebook.controller;

import com.ebook.modal.Book;
import com.ebook.repository.BookRepository;
import com.ebook.service.BookService;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/books")
@CrossOrigin
public class BookController {

	private final BookRepository books;
	private final BookService svc;

	public BookController(BookRepository books, BookService svc) {
		this.books = books;
		this.svc = svc;
	}

	@GetMapping
	public Page<Book> list(@RequestParam(required = false, name = "category") String category,
			@RequestParam(defaultValue = "0", name = "page") int page,
			@RequestParam(defaultValue = "12", name = "size") int size,
			@RequestParam(required = false, name = "sort") String sort) {
		return svc.list(category, page, size, sort);
	}

	@GetMapping("/search")
	public Page<Book> search(@RequestParam(name = "q") String q,
			@RequestParam(defaultValue = "0", name = "page") int page,
			@RequestParam(defaultValue = "12", name = "size") int size,
			@RequestParam(required = false, name = "sort") String sort) {
		return svc.search(q, page, size, sort);
	}

	@GetMapping("/{id}")
	public Book getOne(@PathVariable("id") String id) {
		return books.findById(id).orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
	}
}