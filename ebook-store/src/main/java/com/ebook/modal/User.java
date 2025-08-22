package com.ebook.modal;

import lombok.*; import org.springframework.data.annotation.Id; import org.springframework.data.mongodb.core.index.Indexed; import org.springframework.data.mongodb.core.mapping.Document;

import java.util.HashSet;
import java.util.Set;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document("users")
public class User {
  @Id private String id;
  @Indexed(unique = true) private String email;
  private String name;
  private String passwordHash;
  private Set<String> roles; // ["USER"], ["ADMIN"]
  
  @Builder.Default
  private Set<String> wishlist=new HashSet();; // set of bookIds
}