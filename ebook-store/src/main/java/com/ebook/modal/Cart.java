package com.ebook.modal;

import org.springframework.data.annotation.Id; 
import org.springframework.data.mongodb.core.mapping.Document;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal; 
import java.util.*;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document("carts")
public class Cart {
  @Id private String id;
  private String userId;
  private List<CartItem> items;
  private BigDecimal subtotal;
}

