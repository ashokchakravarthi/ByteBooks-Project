package com.ebook.controller;
import com.ebook.dto.AuthResponse; import com.ebook.service.AuthService;
import org.springframework.security.access.prepost.PreAuthorize; import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin/users")
@CrossOrigin
@PreAuthorize("hasRole('ADMIN')")
public class AdminUserController {
  private final AuthService auth;
  public AdminUserController(AuthService auth){ this.auth=auth; }

  @PostMapping("/create-admin")
  public AuthResponse createAdmin(@RequestParam("name") String name,
                                  @RequestParam("email") String email,
                                  @RequestParam("password") String password){
    return auth.createAdmin(name, email, password);
  }
}