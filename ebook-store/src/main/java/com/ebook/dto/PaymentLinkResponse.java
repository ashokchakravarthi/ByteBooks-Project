package com.ebook.dto;

import java.math.BigDecimal;

public record PaymentLinkResponse(String linkId, String shortUrl, BigDecimal amount, String currency) {}