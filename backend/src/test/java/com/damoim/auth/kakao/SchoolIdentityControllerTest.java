package com.damoim.auth.kakao;

import com.damoim.auth.security.CurrentUser;
import com.damoim.auth.service.EmailVerificationService;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class SchoolIdentityControllerTest {
    @Test
    void verifiesKakaoUserAfterSchoolEmailCodeWasConfirmed() {
        var current = mock(CurrentUser.class);
        var email = mock(EmailVerificationService.class);
        var users = mock(UserRepository.class);
        var user = new User("kakao-1@social.invalid", null, "카카오 사용자", "kakao:1", "", "", "", UserRole.STUDENT, false, false);
        user.linkKakao("1");

        when(current.requireUser()).thenReturn(user);
        when(users.existsByEmail("student@seoultech.ac.kr")).thenReturn(false);
        when(users.existsByStudentId("20260001")).thenReturn(false);
        when(users.save(user)).thenReturn(user);

        var controller = new SchoolIdentityController(current, email, users);
        controller.complete(new SchoolIdentityController.Identity(
            "student@seoultech.ac.kr", "강혜림", "20260001", "010-1234-5678", "컴퓨터공학과", "4"
        ));

        verify(email).requireVerified("student@seoultech.ac.kr");
        assertTrue(user.isIdentityVerified());
        assertEquals("student@seoultech.ac.kr", user.getEmail());
        assertEquals("20260001", user.getStudentId());
    }

    @Test
    void rejectsStudentIdAlreadyUsedByAnotherAccount() {
        var current = mock(CurrentUser.class);
        var email = mock(EmailVerificationService.class);
        var users = mock(UserRepository.class);
        var user = new User("kakao-2@social.invalid", null, "카카오 사용자", "kakao:2", "", "", "", UserRole.STUDENT, false, false);

        when(current.requireUser()).thenReturn(user);
        when(users.existsByStudentId("20260001")).thenReturn(true);

        var controller = new SchoolIdentityController(current, email, users);
        var error = assertThrows(IllegalStateException.class, () -> controller.complete(
            new SchoolIdentityController.Identity("student@seoultech.ac.kr", "강혜림", "20260001", "010-1234-5678", "", "")
        ));

        assertTrue(error.getMessage().contains("기존 계정"));
    }
}
