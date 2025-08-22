package com.ebook.controller;

import com.ebook.modal.LibraryItem;
import com.ebook.repository.*;
import com.ebook.repository.BookRepository;
import com.ebook.service.S3Service;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.*;

@RestController
@RequestMapping("/api/library")
@CrossOrigin
public class LibraryController {
	private final LibraryRepository libs;
	private final BookRepository books;
	private final S3Service s3;

	public LibraryController(LibraryRepository libs, BookRepository books, S3Service s3) {
		this.libs = libs;
		this.books = books;
		this.s3 = s3;
	}

	@GetMapping
	public List<LibraryItem> my(Principal p) {
		return libs.findByUserId(p.getName());
	}

	// Stream PDF inline for reading; fetch book by name -> S3 key
	@GetMapping("/read/by-title/{title}")
	public ResponseEntity<byte[]> readByTitle(@PathVariable("title") String title, Principal p) {
		var book = books.findByTitleIgnoreCase(title).orElseThrow();
		libs.findByUserIdAndBookId(p.getName(), book.getId())
				.orElseThrow(() -> new RuntimeException("Not in your library"));
		byte[] data = s3.downloadFile(book.getS3Key());
		return ResponseEntity.ok().contentType(MediaType.APPLICATION_PDF)
				.header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + book.getTitle() + ".pdf\"").body(data);
	}
}