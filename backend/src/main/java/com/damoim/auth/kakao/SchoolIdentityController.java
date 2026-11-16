package com.damoim.auth.kakao;

import com.damoim.auth.security.CurrentUser;
import com.damoim.auth.service.AuthService;
import com.damoim.feepayer.repository.FeePayerRepository;
import com.damoim.user.repository.UserRepository;
import com.damoim.global.api.ApiResponse;
import org.springframework.web.bind.annotation.*;
import org.springframework.transaction.annotation.Transactional;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

@RestController
@RequestMapping("/api/users/school-identity")
public class SchoolIdentityController {
    private final CurrentUser current;
    private final UserRepository users;
    private final FeePayerRepository roster;
    private final AuthService auth;

    public SchoolIdentityController(CurrentUser current, UserRepository users, FeePayerRepository roster, AuthService auth) {
        this.current = current;
        this.users = users;
        this.roster = roster;
        this.auth = auth;
    }

    public record Identity(@NotBlank String name, @NotBlank @Size(max = 30) String studentId,
                           @NotBlank @Size(max = 30) String phone, String major, String grade) {
    }

    private String digits(String value) {
        return value == null ? "" : value.replaceAll("[^0-9]", "");
    }

    @PostMapping
    @Transactional
    public Object complete(@Valid @RequestBody Identity r) {
        var u = current.requireUser();
        if (u.isIdentityVerified()) throw new IllegalStateException("이미 인증된 계정입니다.");
        String studentId = r.studentId().trim(), name = r.name().trim();
        var matched = roster.findFirstByStudentIdAndName(studentId, name)
                .filter(row -> row.isVerified() && digits(row.getPhone()).equals(digits(r.phone())))
                .orElseThrow(() -> new IllegalStateException("업로드된 학생 명단과 정보가 일치하지 않습니다. 학번·이름·전화번호를 확인해 주세요."));
        var existing = users.findByStudentId(studentId).filter(user -> !user.getId().equals(u.getId()));
        if (existing.isPresent()) {
            var target = existing.get();
            if (target.getSocialId() != null && !target.getSocialId().isBlank() && !target.getSocialId().equals(u.getSocialId()))
                throw new IllegalStateException("이미 다른 카카오 계정과 연결된 학번입니다.");
            target.linkKakao(u.getSocialId());
            target.completeRosterIdentity(matched.getName(), matched.getStudentId(), matched.getPhone(), r.major(), r.grade(), matched.isPaid());
            // Keep the temporary row instead of deleting it: older versions may already have
            // chat or notification rows referring to it. Removing the social link makes it
            // an invisible orphan while the real school account becomes the login target.
            u.unlinkSocial();
            users.save(u);
            return ApiResponse.ok(auth.issue(users.save(target)));
        }
        u.completeRosterIdentity(matched.getName(), matched.getStudentId(), matched.getPhone(), r.major(), r.grade(), matched.isPaid());
        return ApiResponse.ok(auth.issue(users.save(u)));
    }
}
