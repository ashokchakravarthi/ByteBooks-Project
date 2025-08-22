package com.ebook.controller;

import com.ebook.dto.*;
import com.ebook.service.AuthService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin
public class AuthController {
	private final AuthService svc;

	public AuthController(AuthService svc) {
		this.svc = svc;
	}

	@PostMapping("/register")
	public AuthResponse register(@RequestBody RegisterRequest req) {
		return svc.register(req);
	}

	@PostMapping("/login")
	public AuthResponse login(@RequestBody LoginRequest req) {
		return svc.login(req);
	}
}