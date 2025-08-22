package com.ebook.controller;



import com.ebook.dto.OrderAdminDetailDto;
import com.ebook.dto.OrderAdminSummaryDto;
import com.ebook.modal.Book;
import com.ebook.modal.Order;
import com.ebook.modal.User;
import com.ebook.repository.BookRepository;
import com.ebook.repository.OrderRepository;
import com.ebook.repository.UserRepository;
import org.springframework.data.domain.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/orders")
@CrossOrigin
@PreAuthorize("hasRole('ADMIN')")
public class AdminOrderController {
private final OrderRepository orders;
private final UserRepository users;
private final BookRepository books;

public AdminOrderController(OrderRepository orders, UserRepository users, BookRepository books){
 this.orders = orders; this.users = users; this.books = books;
}

// List with optional status + q (email/payment/order ids) filters
@GetMapping
public Page<OrderAdminSummaryDto> list(
   @RequestParam(defaultValue="0",name="page") int page,
   @RequestParam(defaultValue="20",name="size") int size,
   @RequestParam(defaultValue="createdAt",name="sort") String sort,
   @RequestParam(required=false,name="status") String status,
   @RequestParam(required=false,name="q") String q
){
 Page<Order> data = orders.findAll(PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, sort)));

 // in-memory light filtering (Mongo: you can also add a Query if needed)
 List<Order> filtered = data.getContent().stream().filter(o -> {
   boolean ok = true;
   if(status!=null && !status.isBlank()) ok = ok && status.equalsIgnoreCase(o.getStatus());
   if(q!=null && !q.isBlank()){
     String needle = q.toLowerCase();
     boolean any = false;
     if(o.getRpOrderId()!=null)   any |= o.getRpOrderId().toLowerCase().contains(needle);
     if(o.getRpLinkId()!=null)    any |= o.getRpLinkId().toLowerCase().contains(needle);
     if(o.getRpPaymentId()!=null) any |= o.getRpPaymentId().toLowerCase().contains(needle);
     // email match
     Optional<User> u = users.findById(o.getUserId());
     if(u.isPresent() && u.get().getEmail()!=null) any |= u.get().getEmail().toLowerCase().contains(needle);
     ok = ok && any;
   }
   return ok;
 }).toList();

 // map user emails
 Map<String,String> userEmailMap = users.findAllById(
   filtered.stream().map(Order::getUserId).collect(Collectors.toSet())
 ).stream().collect(Collectors.toMap(User::getId, User::getEmail, (a,b)->a));

 List<OrderAdminSummaryDto> dto = filtered.stream().map(o ->
   new OrderAdminSummaryDto(
     o.getId(), o.getUserId(), userEmailMap.get(o.getUserId()),
     o.getAmount(), o.getCurrency(), o.getStatus(),
     o.getRpOrderId(), o.getRpLinkId(), o.getRpPaymentId(), o.getCreatedAt()
   )
 ).toList();

 return new PageImpl<>(dto, data.getPageable(), data.getTotalElements());
}

// Detail view with line items
@GetMapping("/{id}")
public OrderAdminDetailDto detail(@PathVariable("id") String id){
 Order o = orders.findById(id).orElseThrow();
 String email = users.findById(o.getUserId()).map(User::getEmail).orElse(null);
 List<Book> lineBooks = books.findAllById(o.getBookIds());

 List<OrderAdminDetailDto.Line> lines = lineBooks.stream()
   .map(b -> new OrderAdminDetailDto.Line(b.getId(), b.getTitle(), b.getAuthor(), b.getPrice()))
   .toList();

 return new OrderAdminDetailDto(
   o.getId(), o.getUserId(), email,
   o.getAmount(), o.getCurrency(), o.getStatus(),
   o.getRpOrderId(), o.getRpLinkId(), o.getRpPaymentId(), o.getRpSignature(),
   o.getCreatedAt(), lines
 );
}
}
