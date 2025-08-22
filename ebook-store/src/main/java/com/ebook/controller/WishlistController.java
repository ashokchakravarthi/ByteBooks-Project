// src/main/java/com/ebook/controller/WishlistController.java
package com.ebook.controller;

import com.ebook.modal.User;
import com.ebook.repository.UserRepository;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.HashSet;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin
public class WishlistController {
  private final UserRepository users;
  public WishlistController(UserRepository users){ this.users = users; }

  @PostMapping("/{bookId}")
  public void add(@PathVariable("bookId") String bookId, Principal p){
    User u = users.findById(p.getName()).orElseThrow();
    if (u.getWishlist() == null) u.setWishlist(new HashSet<>());  // <-- guard
    u.getWishlist().add(bookId);
    users.save(u);
  }

  @DeleteMapping("/{bookId}")
  public void remove(@PathVariable("bookId") String bookId, Principal p){
    User u = users.findById(p.getName()).orElseThrow();
    if (u.getWishlist() != null) {
      u.getWishlist().remove(bookId);
      users.save(u);
    }
  }

  @GetMapping
  public java.util.Set<String> list(Principal p){
    User u = users.findById(p.getName()).orElseThrow();
    return u.getWishlist() == null ? java.util.Set.of() : u.getWishlist();
  }
}
