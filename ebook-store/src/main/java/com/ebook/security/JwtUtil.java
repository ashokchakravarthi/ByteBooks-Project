package com.ebook.security;


import io.jsonwebtoken.*; import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value; import org.springframework.stereotype.Component;
import java.security.Key; import java.util.*;

@Component
public class JwtUtil {
  private final Key key; private final long exp;
  public JwtUtil(@Value("${app.jwt.secret}") String secret, @Value("${app.jwt.expirationMillis}") long exp){ this.key=Keys.hmacShaKeyFor(secret.getBytes()); this.exp=exp; }
  public String generateToken(String userId, String email, Set<String> roles){
    Map<String,Object> claims = new HashMap<>();
    claims.put("email", email);
    claims.put("roles", roles);
    return Jwts.builder().setSubject(userId)
      .addClaims(claims)
      .setIssuedAt(new Date())
      .setExpiration(new Date(System.currentTimeMillis()+exp))
      .signWith(key, SignatureAlgorithm.HS256).compact();
  }
  public Jws<Claims> parse(String token){ return Jwts.parserBuilder().setSigningKey(key).build().parseClaimsJws(token); }
}