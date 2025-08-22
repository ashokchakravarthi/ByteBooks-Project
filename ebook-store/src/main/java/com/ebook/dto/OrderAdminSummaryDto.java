package com.ebook.dto;

import java.math.BigDecimal; import java.time.Instant;

public record OrderAdminSummaryDto(
String id,
String userId,
String userEmail,
BigDecimal amount,
String currency,
String status,         // PENDING, PAID, FAILED, EXPIRED
String rpOrderId,      // or null (if you use Payment Links)
String rpLinkId,       // or null
String rpPaymentId,    // pay_xxx (when paid)
Instant createdAt
) {}
