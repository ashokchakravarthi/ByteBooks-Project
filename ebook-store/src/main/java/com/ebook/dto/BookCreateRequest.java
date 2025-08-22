package com.ebook.dto;

import java.math.BigDecimal;
public record BookCreateRequest(String isbn, String title, String author, String description, String authorBio,
                                String category, BigDecimal price, String coverImageUrl, String s3Key) {}