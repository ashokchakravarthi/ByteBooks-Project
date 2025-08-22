package com.ebook.repository;

import org.springframework.data.mongodb.repository.MongoRepository;

import com.ebook.modal.Order;

import java.util.List;
public interface OrderRepository extends MongoRepository<Order, String> {
  List<Order> findByUserIdOrderByCreatedAtDesc(String userId);
  Order findByRpOrderId(String rpOrderId);
  Order findByRpLinkId(String rpLinkId);

 

  // Handy for idempotency / reconciliation
  Order findByRpPaymentId(String rpPaymentId);
}
