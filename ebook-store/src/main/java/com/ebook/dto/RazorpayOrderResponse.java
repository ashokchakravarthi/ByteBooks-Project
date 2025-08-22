package com.ebook.dto;

import java.math.BigDecimal;

public record RazorpayOrderResponse(String rpOrderId, String keyId, BigDecimal amount, String currency) {}
