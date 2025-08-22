package com.ebook.modal;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CartItem {
  private String bookId;
  private int quantity;
  private BigDecimal unitPrice;
}
