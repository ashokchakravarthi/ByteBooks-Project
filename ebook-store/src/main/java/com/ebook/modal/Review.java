package com.ebook.modal;

import lombok.*; import org.springframework.data.annotation.Id; import org.springframework.data.mongodb.core.index.*; import org.springframework.data.mongodb.core.mapping.Document; import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document("reviews")
@CompoundIndex(name="uniq_user_book", def="{userId:1, bookId:1}", unique=true)
public class Review {
  @Id private String id;
  @Indexed private String bookId;
  @Indexed private String userId;
  
  private String userName;   // ← NEW
  private String userEmail;  // ← NEW (handy for fallback / avatar)
  private int rating; // 1..5
  private String comment;
  private Instant createdAt;
}