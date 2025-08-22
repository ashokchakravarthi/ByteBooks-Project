package com.ebook.service;

import com.ebook.dto.*;
import com.ebook.modal.Cart;
import com.ebook.modal.Book;
import com.ebook.repository.CartRepository; import com.ebook.repository.BookRepository;
import org.springframework.stereotype.Service; import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal; import java.util.*;

@Service
public class CartService {
  private final CartRepository carts; private final BookRepository books;
  public CartService(CartRepository carts, BookRepository books){ this.carts=carts; this.books=books; }

  private Cart getOrCreate(String userId){
    return carts.findByUserId(userId).orElseGet(() -> {
      Cart c=new Cart(); c.setUserId(userId); c.setItems(new ArrayList<>()); c.setSubtotal(BigDecimal.ZERO); return carts.save(c);
    });
  }

  public CartDto getCart(String userId){
    Cart c = getOrCreate(userId);
    return toDto(c);
  }

  @Transactional
  public CartDto addItem(String userId, String bookId, Integer qty){
    int quantity = normalizeQty(qty);
    Cart c = getOrCreate(userId);
    var existing = c.getItems().stream().filter(i->i.getBookId().equals(bookId)).findFirst();
    if (existing.isPresent()) {
      existing.get().setQuantity(existing.get().getQuantity() + quantity);
    } else {
      Book b = books.findById(bookId).orElseThrow();
      c.getItems().add(new com.ebook.modal.CartItem(b.getId(), quantity, b.getPrice()));
    }
    recalc(c); return toDto(carts.save(c));
  }

  @Transactional
  public CartDto updateItem(String userId, String bookId, Integer qty){
    int quantity = normalizeQty(qty);
    Cart c = getOrCreate(userId);
    c.getItems().removeIf(i -> i.getBookId().equals(bookId) && quantity==0);
    c.getItems().forEach(i->{ if(i.getBookId().equals(bookId)) i.setQuantity(quantity); });
    // ensure unitPrice stays authoritative from DB
    books.findById(bookId).ifPresent(b -> c.getItems().forEach(i->{ if(i.getBookId().equals(bookId)) i.setUnitPrice(b.getPrice()); }));
    recalc(c); return toDto(carts.save(c));
  }

  @Transactional
  public CartDto removeItem(String userId, String bookId){
    Cart c = getOrCreate(userId);
    c.getItems().removeIf(i -> i.getBookId().equals(bookId));
    recalc(c); return toDto(carts.save(c));
  }

  @Transactional
  public void clear(String userId){ Cart c=getOrCreate(userId); c.getItems().clear(); c.setSubtotal(BigDecimal.ZERO); carts.save(c); }

  private void recalc(Cart c){
    BigDecimal subtotal = BigDecimal.ZERO;
    for(var i : c.getItems()){
      // refresh price from DB (in case price changed)
      books.findById(i.getBookId()).ifPresent(b -> i.setUnitPrice(b.getPrice()));
      subtotal = subtotal.add(i.getUnitPrice().multiply(BigDecimal.valueOf(Math.max(0, i.getQuantity()))));
    }
    c.setSubtotal(subtotal);
  }

  private CartDto toDto(Cart c){
    List<CartItemDto> items = new ArrayList<>();
    for(var i: c.getItems()){
      Book b = books.findById(i.getBookId()).orElse(null);
      String title = b!=null? b.getTitle(): i.getBookId();
      String author = b!=null? b.getAuthor(): null;
      String cover = b!=null? b.getCoverImageUrl(): null;
      BigDecimal line = i.getUnitPrice().multiply(BigDecimal.valueOf(Math.max(0, i.getQuantity())));
      items.add(new CartItemDto(i.getBookId(), title, author, cover, i.getQuantity(), i.getUnitPrice(), line));
    }
    return new CartDto(items, c.getSubtotal());
  }

  private int normalizeQty(Integer q){
    if(q==null) return 1; if(q<0) return 0; if(q>99) return 99; return q; // clamp
  }
}