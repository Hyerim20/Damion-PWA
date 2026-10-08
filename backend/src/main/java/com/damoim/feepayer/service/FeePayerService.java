package com.damoim.feepayer.service;

import com.damoim.feepayer.dto.FeeUploadResult;
import com.damoim.feepayer.entity.FeePayer;
import com.damoim.feepayer.repository.FeePayerRepository;
import com.damoim.notification.entity.NotificationType;
import com.damoim.notification.service.NotificationService;
import com.damoim.sync.event.AdminDataChangedEvent;
import com.damoim.sync.event.SyncDomain;
import com.damoim.user.entity.UserRole;
import com.damoim.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
public class FeePayerService {
    private final FeePayerRepository repository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final ApplicationEventPublisher eventPublisher;

    public FeePayerService(FeePayerRepository repository, UserRepository userRepository,
                           NotificationService notificationService, ApplicationEventPublisher eventPublisher) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.eventPublisher = eventPublisher;
    }

    public List<FeePayer> findAll(){ return repository.findAll(); }

    @Transactional
    public FeePayer updateStatus(Long id, boolean paid, boolean verified) {
        FeePayer row = repository.findById(id).orElseThrow(() -> new IllegalArgumentException("회비 명단 항목을 찾을 수 없습니다."));
        row.updateStatus(paid, verified);
        userRepository.findByStudentId(row.getStudentId()).filter(user -> sameIdentity(user.getName(), user.getPhone(), row))
            .ifPresent(user -> {
                user.updateFeeStatus(paid);
                user.updateIdentityVerified(verified);
                notificationService.create(
                    user,
                    "회비/인증 상태가 변경되었습니다.",
                    "현재 상태: " + (paid ? "납부자" : "미납부자") + " · " + (verified ? "인증완료" : "미인증"),
                    NotificationType.FEE,
                    "/mypage"
                );
            });
        publish(id);
        return row;
    }

    @Transactional
    public FeeUploadResult replaceWithCsv(MultipartFile file) {
        int paid = 0, unpaid = 0, error = 0, matched = 0;
        List<FeePayer> rows = new ArrayList<>();
        try (BufferedReader reader = new BufferedReader(new InputStreamReader(file.getInputStream(), StandardCharsets.UTF_8))) {
            String headerLine = reader.readLine();
            if (headerLine == null) throw new IllegalArgumentException("빈 CSV 파일입니다.");
            String[] header = headerLine.replace("\uFEFF", "").split(",");
            int studentIdx = find(header, "학번", "student_id", "studentId");
            int nameIdx = find(header, "이름", "name");
            int phoneIdx = find(header, "전화번호", "phone");
            int paidIdx = find(header, "납부", "paid", "payment");
            if (studentIdx < 0 || nameIdx < 0 || phoneIdx < 0 || paidIdx < 0) throw new IllegalArgumentException("필수 컬럼: 학번, 이름, 전화번호, 납부");
            String line;
            while ((line = reader.readLine()) != null) {
                if (line.isBlank()) continue;
                try {
                    String[] c = line.split(",", -1);
                    String studentId=c[studentIdx].trim(), name=c[nameIdx].trim(), phone=c[phoneIdx].trim();
                    String paidValue=c[paidIdx].trim();
                    if(!paidValue.equalsIgnoreCase("y") && !paidValue.equalsIgnoreCase("n")) throw new IllegalArgumentException("납부 컬럼은 y/n 이어야 합니다.");
                    boolean isPaid = paidValue.equalsIgnoreCase("y");
                    rows.add(new FeePayer(studentId, name, phone, isPaid, true));
                    if (isPaid) paid++; else unpaid++;
                } catch (Exception ex) { error++; }
            }
        } catch (Exception e) {
            if (e instanceof IllegalArgumentException iae) throw iae;
            throw new IllegalArgumentException("CSV를 읽을 수 없습니다.", e);
        }

        repository.deleteAllInBatch();
        repository.saveAll(rows);

        userRepository.findAll().stream()
            .filter(u -> u.getRole() == UserRole.STUDENT)
            .forEach(u -> {
                u.updateFeeStatus(false);
                u.updateIdentityVerified(false);
            });

        for (FeePayer row : rows) {
            var user=userRepository.findByStudentId(row.getStudentId()).filter(u -> sameIdentity(u.getName(), u.getPhone(), row));
            if(user.isPresent()) {
                user.get().updateFeeStatus(row.isPaid());
                user.get().updateIdentityVerified(true);
                matched++;
                notificationService.create(
                    user.get(),
                    "학생회비 명단이 갱신되었습니다.",
                    "현재 상태: " + (row.isPaid() ? "납부자" : "미납부자") + " · 인증완료",
                    NotificationType.FEE,
                    "/mypage"
                );
            }
        }
        publish(null);
        return new FeeUploadResult(rows.size(), paid, unpaid, matched, rows.size()-matched, error);
    }

    private void publish(Long id) {
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.FEE, "UPDATED", id));
        eventPublisher.publishEvent(AdminDataChangedEvent.of(SyncDomain.DASHBOARD, "UPDATED", id));
    }

    private int find(String[] header, String... candidates) {
        for (int i=0;i<header.length;i++) {
            String h = header[i].trim().replace(" ", "");
            for (String c: candidates) if (h.equalsIgnoreCase(c)) return i;
        }
        return -1;
    }

    private boolean sameIdentity(String name, String phone, FeePayer row) {
        return row.getName().trim().equals(name == null ? "" : name.trim())
            && digits(row.getPhone()).equals(digits(phone));
    }

    private String digits(String value) { return value == null ? "" : value.replaceAll("[^0-9]", ""); }
}
