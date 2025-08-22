package com.ebook.dto;

import java.math.BigDecimal;

public record CartItemDto(String bookId, String title, String author, String coverImageUrl,
        int quantity, BigDecimal unitPrice, BigDecimal lineTotal) {}