package com.ebook.service;

//src/main/java/com/ebook/service/mail/ReceiptEmailService.java


import com.ebook.modal.Book;
import com.ebook.modal.Order;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.text.NumberFormat;
import java.util.Currency;
import java.util.List;
import java.util.Locale;

@Service
public class ReceiptEmailService {

private final JavaMailSender mailSender;
private final String fromEmail;
private final String frontendBaseUrl;

public ReceiptEmailService(
   JavaMailSender mailSender,
   @Value("${app.support.email:support@yourapp.com}") String fromEmail,
   @Value("${app.frontend.base-url:http://localhost:3000}") String frontendBaseUrl
) {
 this.mailSender = mailSender;
 this.fromEmail = fromEmail;
 this.frontendBaseUrl = frontendBaseUrl;
}

/** Sends a simple HTML receipt. Non-blocking of redirect if it fails. */
public void sendPaymentSuccess(String toEmail, Order order, List<Book> books) {
 if (toEmail == null || toEmail.isBlank() || order == null) return;
 try {
   MimeMessage mime = mailSender.createMimeMessage();
   MimeMessageHelper h = new MimeMessageHelper(mime, "UTF-8");
   h.setTo(toEmail);
   h.setFrom(fromEmail);
   h.setSubject("Payment successful · Order #" + shortId(order.getId()));

   StringBuilder rows = new StringBuilder();
   for (Book b : books) {
     rows.append("<tr>")
         .append("<td style='padding:8px 0;color:#111;font-size:14px;'>")
         .append(escape(nz(b.getTitle())))
         .append("<div style='color:#64748b;font-size:12px'>")
         .append(escape(nz(b.getAuthor())))
         .append("</div></td>")
         .append("<td style='padding:8px 0;color:#111;font-size:14px;text-align:right;'>")
         .append(inr(b.getPrice()))
         .append("</td></tr>");
   }

   String html = """
     <div style="font-family:Inter,Segoe UI,Arial,sans-serif;max-width:640px;margin:auto;padding:20px;">
       <h2 style="margin:0 0 8px 0;color:#0f172a;">Payment successful</h2>
       <div style="color:#334155;margin-bottom:16px">
         Thank you! Your order <b>#%s</b> was paid successfully.
       </div>
       <table style="width:100%%;border-collapse:collapse;margin:12px 0 8px 0">
         %s
         <tr>
           <td style="border-top:1px solid #eee;padding:8px 0;color:#111;font-weight:600;">Total</td>
           <td style="border-top:1px solid #eee;padding:8px 0;color:#111;font-weight:800;text-align:right;">%s</td>
         </tr>
       </table>
       <p style="margin:16px 0">
         <a href="%s/library"
            style="display:inline-block;background:#0ea5e9;color:#fff;text-decoration:none;padding:10px 14px;border-radius:10px;font-weight:600">
           Go to My Library
         </a>
       </p>
       <p style="color:#475569;font-size:12px;margin-top:16px">
         Payment ID: %s<br/>
         Link ID: %s
       </p>
     </div>
   """.formatted(
       shortId(order.getId()), rows, inr(order.getAmount()),
       frontendBaseUrl, nz(order.getRpPaymentId()), nz(order.getRpLinkId())
   );

   h.setText(html, true);
   mailSender.send(mime);
 } catch (Exception e) {
   System.err.println("[MAIL] Failed to send receipt: " + e.getMessage());
 }
}

/* ---------- helpers ---------- */
private static String inr(BigDecimal v) {
 NumberFormat nf = NumberFormat.getCurrencyInstance(new Locale("en", "IN"));
 nf.setCurrency(Currency.getInstance("INR"));
 return nf.format(v);
}
private static String shortId(String id){ return id==null? "—" : id.substring(Math.max(0, id.length()-6)); }
private static String nz(String s){ return s==null? "—" : s; }
private static String escape(String s){
 if(s==null) return "";
 return s.replace("&","&amp;").replace("<","&lt;").replace(">","&gt;");
}
}
