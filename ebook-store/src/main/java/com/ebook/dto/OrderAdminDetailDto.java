package com.ebook.dto;

import java.math.BigDecimal; import java.time.Instant; import java.util.List;

public record OrderAdminDetailDto(
  String id,
  String userId,
  String userEmail,
  BigDecimal amount,
  String currency,
  String status,
  String rpOrderId,
  String rpLinkId,
  String rpPaymentId,
  String rpSignature,
  Instant createdAt,
  List<Line> items
){
  public record Line(String bookId, String title, String author, BigDecimal price) {}
}