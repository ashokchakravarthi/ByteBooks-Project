package com.ebook.modal;

import lombok.*; 
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.*; 
import org.springframework.data.mongodb.core.mapping.Document; 
import java.time.Instant;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document("library")
@CompoundIndex(name="uniq_user_book_lib", def="{userId:1, bookId:1}", unique=true)
public class LibraryItem {
  @Id private String id;
  @Indexed private String userId;
  @Indexed private String bookId;
  private Instant purchasedAt;
}