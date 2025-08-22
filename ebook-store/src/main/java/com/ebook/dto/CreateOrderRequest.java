package com.ebook.dto;

import java.util.List;

public record CreateOrderRequest(List<String> bookIds, String name, String email, String phone) {}