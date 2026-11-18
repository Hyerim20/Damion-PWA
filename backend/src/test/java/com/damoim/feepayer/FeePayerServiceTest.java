package com.damoim.feepayer;

import com.damoim.feepayer.entity.FeePayer;
import com.damoim.feepayer.repository.FeePayerRepository;
import com.damoim.feepayer.service.FeePayerService;
import com.damoim.notification.service.NotificationService;
import com.damoim.user.entity.User;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class FeePayerServiceTest {
    @Test
    void csvUploadUpsertsRosterAndKeepsRegisteredUsers() {
        var roster = mock(FeePayerRepository.class);
        var users = mock(UserRepository.class);
        var notifications = mock(NotificationService.class);
        var events = mock(ApplicationEventPublisher.class);
        var service = new FeePayerService(roster, users, notifications, events);
        var existingRow = new FeePayer("20260001", "강혜림", "010-0000-0000", false, true);
        var member = new User("student@seoultech.ac.kr", "encoded", "강혜림", "20260001", "010-1234-5678", "컴퓨터공학과", "4", UserRole.STUDENT, false, true);
        when(roster.findFirstByStudentId("20260001")).thenReturn(Optional.of(existingRow));
        when(users.findByStudentId("20260001")).thenReturn(Optional.of(member));
        var file = new MockMultipartFile("file", "members.csv", "text/csv",
                "학번,이름,전화번호,납부\n20260001,강혜림,010-1234-5678,y\n".getBytes(StandardCharsets.UTF_8));

        var result = service.mergeCsv(file);

        assertEquals(1, result.total());
        assertEquals(1, result.matchedUsers());
        assertTrue(member.isIdentityVerified());
        assertTrue(member.isFeePaid());
        assertEquals("010-1234-5678", existingRow.getPhone());
        assertTrue(existingRow.isPaid());
        verify(roster, never()).deleteAllInBatch();
        verify(users, never()).deleteAllInBatch();
    }
}
