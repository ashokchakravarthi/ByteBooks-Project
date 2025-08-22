package com.ebook.controller;



import com.ebook.dto.CreateOrderRequest;
import com.ebook.dto.PaymentLinkResponse;
import com.ebook.modal.Book;
import com.ebook.modal.Order;
import com.ebook.repository.BookRepository;
import com.ebook.repository.OrderRepository;
import com.ebook.repository.UserRepository;
import com.ebook.service.OrderService;
import com.ebook.service.ReceiptEmailService;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity; import org.springframework.web.bind.annotation.*;
import jakarta.servlet.http.HttpServletRequest; import java.io.IOException; import java.security.Principal;
import java.util.List;
import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
@RestController
@RequestMapping("/api/checkout")
@CrossOrigin
public class CheckoutController {
	
	private final OrderService orders;
	  private final OrderRepository orderRepo;
	  private final BookRepository bookRepo;
	  private final UserRepository userRepo;
	  private final ReceiptEmailService receiptMail;
	  private final String frontendBaseUrl;
	 public CheckoutController(
		      OrderService orders,
		      OrderRepository orderRepo,
		      BookRepository bookRepo,
		      UserRepository userRepo,
		      ReceiptEmailService receiptMail,
		      @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl
		  ){
		    this.orders = orders;
		    this.orderRepo = orderRepo;
		    this.bookRepo = bookRepo;
		    this.userRepo = userRepo;
		    this.receiptMail = receiptMail;
		    this.frontendBaseUrl = frontendBaseUrl;
		  }

  

  // Razorpay calls this after payment (GET, as configured above)
  @PostMapping("/create-link")
  public PaymentLinkResponse createLink(@RequestBody CreateOrderRequest req, Principal p){
    return orders.createPaymentLink(p.getName(), req);
  }

  @GetMapping("/payment-callback")
  public ResponseEntity<Void> paymentCallback(
      @RequestParam("razorpay_payment_id") String paymentId,
      @RequestParam("razorpay_payment_link_id") String plinkId,
      @RequestParam(value="razorpay_payment_link_reference_id", required=false) String refId,
      @RequestParam("razorpay_signature") String signature
  ) {
    // 1) verify + mark paid + grant library
    orders.verifyLinkCallback(paymentId, plinkId, signature);

    // 2) send email (service handles HTML & errors) — BEFORE redirect
    Order order = orderRepo.findByRpLinkId(plinkId);
    if (order != null) {
      userRepo.findById(order.getUserId()).ifPresent(u -> {
        List<Book> books = bookRepo.findAllById(order.getBookIds());
        receiptMail.sendPaymentSuccess(u.getEmail(), order, books);
      });
    }

    // 3) redirect to frontend success page
    String redirect = frontendBaseUrl + "/payment-success"
        + "?payment_id=" + URLEncoder.encode(paymentId, StandardCharsets.UTF_8)
        + "&plink_id=" + URLEncoder.encode(plinkId, StandardCharsets.UTF_8);

    return ResponseEntity.status(HttpStatus.FOUND).location(URI.create(redirect)).build();
  }
  
  

  // Optional but recommended: Webhook for payment_link.paid (POST). Configure secret in Razorpay Dashboard.
  @PostMapping("/webhook")
  public ResponseEntity<Void> webhook(HttpServletRequest request) throws IOException {
    // 1) Read raw body
    String body = request.getReader().lines().reduce("", (a,b)->a+b);
    String signature = request.getHeader("X-Razorpay-Signature");

    // 2) Verify webhook signature using your webhook secret (NOT keySecret)
    String webhookSecret = System.getenv().getOrDefault("RAZORPAY_WEBHOOK_SECRET", "changeme");
    String expected = com.ebook.util.Hmac.sha256Hex(body, webhookSecret);
    if(!expected.equals(signature)) return ResponseEntity.status(400).build();

    // 3) Parse minimal fields and mark paid if event is payment_link.paid
    // You can use org.json to extract: payload.payment_link.entity.id, payments[0].id, event
    // (left minimal to keep focus on flow)

    return ResponseEntity.ok().build();
  }
}
