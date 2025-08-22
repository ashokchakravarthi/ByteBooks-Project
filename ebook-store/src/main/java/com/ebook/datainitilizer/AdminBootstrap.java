package com.ebook.datainitilizer;



import com.ebook.modal.User; import com.ebook.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value; import org.springframework.boot.CommandLineRunner; import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.util.Set;

@Configuration
public class AdminBootstrap implements CommandLineRunner {
  private final UserRepository users; private final PasswordEncoder enc;
//  @Value("${admin.email:admin@example.com}") String adminEmail;
//  @Value("${admin.password:admin123}") String adminPassword;
  String adminEmail="ashok36333@gmail.com";
  String adminPassword="ashok123";
  
  public AdminBootstrap(UserRepository users, PasswordEncoder enc){ this.users=users; this.enc=enc; }
  @Override public void run(String... args){
    if(users.findByEmail(adminEmail).isEmpty()){
      var admin = User.builder().email(adminEmail).name("Admin").passwordHash(enc.encode(adminPassword)).roles(Set.of("ADMIN","USER")).build();
      users.save(admin);
      System.out.println("=== Admin created ===Email: "+adminEmail+"=====================");
    }
  }
}