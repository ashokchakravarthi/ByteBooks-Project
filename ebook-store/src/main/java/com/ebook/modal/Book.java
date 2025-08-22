package com.ebook.modal;

import lombok.*; import org.springframework.data.annotation.Id; import org.springframework.data.mongodb.core.index.*; import org.springframework.data.mongodb.core.mapping.Document; import java.math.BigDecimal; import java.util.List;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
@Document("books")
@CompoundIndexes({
  @CompoundIndex(name="title_author_isbn_idx", def = "{title:1, author:1, isbn:1}"),
})
public class Book {
  @Id private String id;
  @Indexed(unique = true) private String isbn;
  @TextIndexed private String title;
  @TextIndexed private String author;
  private String description;
  private String authorBio;
  private String coverImageUrl; // stored URL only
  private String category; // e.g., Fiction
  private BigDecimal price;
  private Double averageRating; // denormalized
  private Integer ratingsCount; // denormalized
  private String s3Key; // e.g., sanitized file name in S3 (book PDF)
}