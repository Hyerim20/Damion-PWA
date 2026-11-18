package com.damoim.user.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "users", uniqueConstraints = {
        @UniqueConstraint(name = "uk_users_email", columnNames = "email"),
        @UniqueConstraint(name = "uk_users_student_id", columnNames = "student_id")
})
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 255)
    private String email;

    @Column(length = 255)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private SocialType socialType = SocialType.NONE;

    @Column(length = 255)
    private String socialId;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(name = "student_id", nullable = false, length = 30)
    private String studentId;

    @Column(nullable = false, length = 30)
    private String phone;

    @Column(length = 80)
    private String major;

    @Column(length = 30)
    private String grade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UserRole role = UserRole.STUDENT;

    @Column(nullable = false)
    private boolean feePaid;

    @Column(nullable = false)
    private boolean identityVerified;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected User() {
    }

    public User(String email, String password, String name, String studentId, String phone,
                String major, String grade, UserRole role, boolean feePaid, boolean identityVerified) {
        this.email = email;
        this.password = password;
        this.name = name;
        this.studentId = studentId;
        this.phone = phone;
        this.major = major;
        this.grade = grade;
        this.role = role;
        this.feePaid = feePaid;
        this.identityVerified = identityVerified;
        this.socialType = SocialType.NONE;
        this.createdAt = LocalDateTime.now();
    }

    @PrePersist
    void prePersist() {
        if (createdAt == null) createdAt = LocalDateTime.now();
        if (socialType == null) socialType = SocialType.NONE;
        if (role == null) role = UserRole.STUDENT;
    }

    public void updateProfile(String name, String phone, String major, String grade) {
        this.name = name;
        this.phone = phone;
        this.major = major;
        this.grade = grade;
    }

    public void updateFeeStatus(boolean feePaid) {
        this.feePaid = feePaid;
    }

    public void updateIdentityVerified(boolean identityVerified) {
        this.identityVerified = identityVerified;
    }

    /**
     * Local development helper: keeps seeded demo accounts usable even when an older Docker volume already contains them.
     */
    public void resetDevelopmentLogin(String encodedPassword, UserRole role) {
        this.password = encodedPassword;
        this.role = role;
        this.identityVerified = true;
    }

    public void completeSchoolIdentity(String email, String name, String studentId, String phone, String major, String grade) {
        this.email = email;
        this.name = name;
        this.studentId = studentId;
        this.phone = phone;
        this.major = major;
        this.grade = grade;
        this.identityVerified = true;
    }

    public void completeRosterIdentity(String name, String studentId, String phone, String major, String grade, boolean feePaid) {
        this.name = name;
        this.studentId = studentId;
        this.phone = phone;
        this.major = major;
        this.grade = grade;
        this.feePaid = feePaid;
        this.identityVerified = true;
    }

    public void linkKakao(String id) {
        this.socialType = SocialType.KAKAO;
        this.socialId = id;
    }

    public void unlinkSocial() {
        this.socialType = SocialType.NONE;
        this.socialId = null;
    }


    public Long getId() {
        return id;
    }

    public String getEmail() {
        return email;
    }

    public String getPassword() {
        return password;
    }

    public SocialType getSocialType() {
        return socialType;
    }

    public String getSocialId() {
        return socialId;
    }

    public String getName() {
        return name;
    }

    public String getStudentId() {
        return studentId;
    }

    public String getPhone() {
        return phone;
    }

    public String getMajor() {
        return major;
    }

    public String getGrade() {
        return grade;
    }

    public UserRole getRole() {
        return role;
    }

    public boolean isFeePaid() {
        return feePaid;
    }

    public boolean isIdentityVerified() {
        return identityVerified;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
