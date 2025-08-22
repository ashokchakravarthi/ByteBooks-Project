package com.ebook.modal;


import lombok.*; import org.springframework.data.annotation.Id; import org.springframework.data.mongodb.core.mapping.Document;
import java.math.BigDecimal; import java.time.Instant; import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document("orders")
public class Order {
  @Id private String id;
  private String userId;
  private List<String> bookIds;
  private BigDecimal amount; // total in INR rupees
  private String currency;   // "INR"
  private String status;     // PENDING, PAID, FAILED, EXPIRED

  // Razorpay fields
  private String rpOrderId;   // used in Checkout flow (optional here)
  private String rpLinkId;    // plink_xxx from Payment Links
  private String rpPaymentId; // pay_xxx
  private String rpSignature; // HMAC from callback

  private Instant createdAt;
}
//import lombok.*; 
//import org.springframework.data.annotation.Id; 
//import org.springframework.data.mongodb.core.index.Indexed; 
//import org.springframework.data.mongodb.core.mapping.Document; 
//import java.math.BigDecimal; import java.time.Instant; import java.util.List;
//
//@Data @Builder @NoArgsConstructor @AllArgsConstructor
//@Document("orders")
//public class Order {
//  @Id private String id;
//  @Indexed private String userId;
//  private List<String> bookIds;
//  private BigDecimal amount;
//  private String currency; // INR
//  private String status; // PENDING, PAID, FAILED, REFUNDED
//  // Razorpay
//  private String rpOrderId;
//  private String rpPaymentId;
//  private String rpSignature;
//  private Instant createdAt;
//}