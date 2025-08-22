package com.ebook.service;

import com.ebook.modal.User;
import com.ebook.repository.UserRepository;
import com.ebook.security.JwtUtil;
import com.ebook.dto.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class AuthService {
  private final UserRepository users; private final PasswordEncoder encoder; private final JwtUtil jwt;
  public AuthService(UserRepository users, PasswordEncoder encoder, JwtUtil jwt){ this.users=users; this.encoder=encoder; this.jwt=jwt; }

  public AuthResponse register(RegisterRequest req){
    users.findByEmail(req.email()).ifPresent(u->{ throw new RuntimeException("Email already used"); });
    var user=User.builder()
      .email(req.email()).name(req.name())
      .passwordHash(encoder.encode(req.password()))
      .roles(Set.of("USER"))
      .build();
    users.save(user);
    String token = jwt.generateToken(user.getId(), user.getEmail(), user.getRoles());
    return new AuthResponse(token, user.getId(), user.getEmail());
  }

  public AuthResponse login(LoginRequest req){
    var user=users.findByEmail(req.email()).orElseThrow(()->new RuntimeException("User not found"));
    if(!encoder.matches(req.password(), user.getPasswordHash())) throw new RuntimeException("Invalid credentials");
    String token = jwt.generateToken(user.getId(), user.getEmail(), user.getRoles());
    return new AuthResponse(token, user.getId(), user.getEmail());
  }

  // Admin-only creation of another admin (used by AdminController below)
  public AuthResponse createAdmin(String name, String email, String password){
    users.findByEmail(email).ifPresent(u->{ throw new RuntimeException("Email already used"); });
    var user=User.builder()
      .email(email).name(name)
      .passwordHash(encoder.encode(password))
      .roles(Set.of("ADMIN","USER"))
      .build();
    users.save(user);
    String token = jwt.generateToken(user.getId(), user.getEmail(), user.getRoles());
    return new AuthResponse(token, user.getId(), user.getEmail());
  }
}