package com.ebook.security;

import jakarta.servlet.*; import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import java.io.IOException; import java.util.*;

@Component
public class JwtFilter extends GenericFilter {
  private final JwtUtil jwt;
  public JwtFilter(JwtUtil jwt){ this.jwt=jwt; }

  @Override public void doFilter(ServletRequest request, ServletResponse response, FilterChain chain) throws IOException, ServletException {
    HttpServletRequest req=(HttpServletRequest)request; String auth=req.getHeader("Authorization");
    if(auth!=null && auth.startsWith("Bearer ")){
      try{
        var claims=jwt.parse(auth.substring(7)).getBody();
        var uid=claims.getSubject();
        var rolesObj = claims.get("roles");
        Collection<SimpleGrantedAuthority> auths = new ArrayList<>();
        if(rolesObj instanceof Collection<?> col){
          for(Object r: col){ auths.add(new SimpleGrantedAuthority("ROLE_"+String.valueOf(r))); }
        }
        var authentication = new UsernamePasswordAuthenticationToken(uid, null, auths);
        SecurityContextHolder.getContext().setAuthentication(authentication);
      }catch(Exception ignored){}
    }
    chain.doFilter(request, response);
  }
}