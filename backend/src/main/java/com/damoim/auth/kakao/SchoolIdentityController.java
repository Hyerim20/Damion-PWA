package com.damoim.auth.kakao;
import com.damoim.auth.security.CurrentUser;
import com.damoim.auth.service.EmailVerificationService;
import com.damoim.user.repository.UserRepository;
import com.damoim.user.dto.UserResponse;
import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
@RestController @RequestMapping("/api/users/school-identity")
public class SchoolIdentityController {
 private final CurrentUser current;private final EmailVerificationService email;private final UserRepository users;
 public SchoolIdentityController(CurrentUser current,EmailVerificationService email,UserRepository users){this.current=current;this.email=email;this.users=users;}
 public record Identity(@Email @NotBlank String email,@NotBlank String name,@NotBlank @Size(max=30) String studentId,@NotBlank @Size(max=30) String phone,String major,String grade){}
 @PostMapping @Transactional public Object complete(@Valid @RequestBody Identity r){
  var u=current.requireUser();if(u.isIdentityVerified())throw new IllegalStateException("이미 인증된 계정입니다.");
  if(users.existsByEmail(r.email())||users.existsByStudentId(r.studentId()))throw new IllegalStateException("이미 가입된 이메일 또는 학번입니다. 기존 계정으로 로그인해 주세요.");
  email.requireVerified(r.email());u.completeSchoolIdentity(r.email().toLowerCase(),r.name(),r.studentId(),r.phone(),r.major(),r.grade());
  return ApiResponse.ok(UserResponse.from(users.save(u)));
 }
}
