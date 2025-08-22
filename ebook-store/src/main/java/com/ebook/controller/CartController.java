package com.ebook.controller;

import com.ebook.dto.*; import com.ebook.service.CartService;
import org.springframework.web.bind.annotation.*; import java.security.Principal;

@RestController
@RequestMapping("/api/cart")
@CrossOrigin
public class CartController {
  private final CartService cart;
  public CartController(CartService cart){ this.cart=cart; }

  @GetMapping public CartDto get(Principal p){ return cart.getCart(p.getName()); }

  @PostMapping("/items")
  public CartDto add(@RequestBody AddToCartRequest req, Principal p){ return cart.addItem(p.getName(), req.bookId(), req.quantity()); }

  @PutMapping("/items")
  public CartDto update(@RequestBody UpdateCartItemRequest req, Principal p){ return cart.updateItem(p.getName(), req.bookId(), req.quantity()); }

  @DeleteMapping("/items/{bookId}")
  public CartDto remove(@PathVariable("bookId") String bookId, Principal p){ return cart.removeItem(p.getName(), bookId); }

  @DeleteMapping
  public void clear(Principal p){ cart.clear(p.getName()); }
}