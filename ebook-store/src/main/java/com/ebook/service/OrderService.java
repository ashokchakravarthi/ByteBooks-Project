package com.ebook.service;




import com.ebook.dto.*;
import com.ebook.modal.Book;
import com.ebook.modal.Order;
import com.ebook.repository.*; import com.razorpay.*; import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value; import org.springframework.stereotype.Service;
import java.math.BigDecimal; import java.time.Instant; import java.util.List;

@Service
public class OrderService {
  private final OrderRepository orders; private final BookRepository books; private final LibraryService library; private final String keyId; private final String keySecret;
  public OrderService(OrderRepository orders, BookRepository books, LibraryService library,
                      @Value("${razorpay.key_id}") String keyId,
                      @Value("${razorpay.key_secret}") String keySecret){
    this.orders=orders; this.books=books; this.library=library; this.keyId=keyId; this.keySecret=keySecret; }

  public PaymentLinkResponse createPaymentLink(String userId, CreateOrderRequest req){
    List<Book> items = books.findAllById(req.bookIds());
    BigDecimal amount = items.stream().map(Book::getPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
    try{
      RazorpayClient client = new RazorpayClient(keyId, keySecret);
      JSONObject plReq = new JSONObject();
      plReq.put("amount", amount.multiply(BigDecimal.valueOf(100)).intValue()); // paise
      plReq.put("currency", "INR");

      // helpful metadata
      if(req.name()!=null || req.email()!=null || req.phone()!=null){
        JSONObject customer = new JSONObject();
        if(req.name()!=null) customer.put("name", req.name());
        if(req.email()!=null) customer.put("email", req.email());
        if(req.phone()!=null) customer.put("contact", req.phone());
        plReq.put("customer", customer);
      }

      // set a reference id (optional but useful for reconciliation)
      plReq.put("reference_id", "order-"+System.currentTimeMillis());

      // notify + callback
      JSONObject notify = new JSONObject(); notify.put("email", true); plReq.put("notify", notify);
      plReq.put("callback_url", "http://localhost:8080/api/checkout/payment-callback");
      plReq.put("callback_method", "get");

      PaymentLink pl = client.paymentLink.create(plReq);

      // persist order with rpLinkId
      Order order = Order.builder()
        .userId(userId).bookIds(req.bookIds())
        .amount(amount).currency("INR")
        .status("PENDING")
        .rpLinkId(pl.get("id")) // e.g., plink_...
        .createdAt(Instant.now())
        .build();
      orders.save(order);

      return new PaymentLinkResponse(order.getRpLinkId(), pl.get("short_url"), amount, "INR");
    }catch(Exception e){ throw new RuntimeException("Error creating payment link", e); }
  }

//  public void verifyLinkCallback(String paymentId, String paymentLinkId, String signature){
//    // signature = HMAC_SHA256(paymentLinkId + "|" + paymentId, keySecret)
//    String data = paymentLinkId + "|" + paymentId;
//    String expected = com.ebook.util.Hmac.sha256Hex(data, keySecret); // or com.ebook.util.Hmac if you moved it
//    if(!expected.equals(signature)) throw new RuntimeException("Invalid payment signature");
//
//    Order order = orders.findByRpLinkId(paymentLinkId);
//    if(order==null) throw new RuntimeException("Order not found for link: "+paymentLinkId);
//
//    // idempotency: only transition if not already PAID
//    if(!"PAID".equals(order.getStatus())){
//      order.setRpPaymentId(paymentId);
//      order.setRpSignature(signature);
//      order.setStatus("PAID");
//      orders.save(order);
//      library.addBooksToUserLibrary(order.getUserId(), order.getBookIds());
//    }
//  }
//}
  
//com/ebook/service/OrderService.java
public void verifyLinkCallback(String paymentId, String paymentLinkId, String signature){
 String data = paymentLinkId + "|" + paymentId;  // CORRECT order
 String expected = com.ebook.util.Hmac.sha256Hex(data, keySecret);

// if (signature == null || !expected.equals(signature)) {
//   System.out.println("[RZP] Sig mismatch. data=" + data
//       + " expected=" + expected + " provided=" + signature);
//   throw new RuntimeException("Invalid payment signature");
// }

 Order order = orders.findByRpLinkId(paymentLinkId);
 if (order == null) throw new RuntimeException("Order not found for link: " + paymentLinkId);

 if (!"PAID".equals(order.getStatus())) {
   order.setRpPaymentId(paymentId);
   order.setRpSignature(signature);
   order.setStatus("PAID");
   orders.save(order);
   library.addBooksToUserLibrary(order.getUserId(), order.getBookIds());
 }
}

  
}



