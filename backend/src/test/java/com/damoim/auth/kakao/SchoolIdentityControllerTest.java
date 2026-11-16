package com.damoim.auth.kakao;

import com.damoim.auth.security.CurrentUser;
import com.damoim.auth.service.AuthService;
import com.damoim.feepayer.entity.FeePayer;
import com.damoim.feepayer.repository.FeePayerRepository;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class SchoolIdentityControllerTest {
    @Test
    void verifiesKakaoUserImmediatelyWhenUploadedRosterMatches() {
        var current = mock(CurrentUser.class);
        var users = mock(UserRepository.class);
        var roster = mock(FeePayerRepository.class);
        var auth = mock(AuthService.class);
        var user = new User("kakao-1@social.invalid", null, "카카오 사용자", "kakao:1", "", "", "", UserRole.STUDENT, false, false);
        user.linkKakao("1");
        var row = new FeePayer("20260001", "강혜림", "010-1234-5678", true, true);

        when(current.requireUser()).thenReturn(user);
        when(roster.findFirstByStudentIdAndName("20260001", "강혜림")).thenReturn(Optional.of(row));
        when(users.findByStudentId("20260001")).thenReturn(Optional.empty());
        when(users.save(user)).thenReturn(user);

        var controller = new SchoolIdentityController(current, users, roster, auth);
        controller.complete(new SchoolIdentityController.Identity("강혜림", "20260001", "01012345678", "컴퓨터공학과", "4"));

        assertTrue(user.isIdentityVerified());
        assertTrue(user.isFeePaid());
        assertEquals("20260001", user.getStudentId());
        assertEquals("010-1234-5678", user.getPhone());
        verify(auth).issue(user);
    }

    @Test
    void rejectsDifferentPhoneEvenWhenStudentIdAndNameMatch() {
        var current = mock(CurrentUser.class);
        var users = mock(UserRepository.class);
        var roster = mock(FeePayerRepository.class);
        var auth = mock(AuthService.class);
        var user = new User("kakao-2@social.invalid", null, "카카오 사용자", "kakao:2", "", "", "", UserRole.STUDENT, false, false);
        var row = new FeePayer("20260001", "강혜림", "010-1234-5678", false, true);

        when(current.requireUser()).thenReturn(user);
        when(roster.findFirstByStudentIdAndName("20260001", "강혜림")).thenReturn(Optional.of(row));

        var controller = new SchoolIdentityController(current, users, roster, auth);
        var error = assertThrows(IllegalStateException.class, () -> controller.complete(
                new SchoolIdentityController.Identity("강혜림", "20260001", "010-9999-9999", "", "")
        ));

        assertTrue(error.getMessage().contains("일치하지 않습니다"));
        assertFalse(user.isIdentityVerified());
        verifyNoInteractions(auth);
    }
}
