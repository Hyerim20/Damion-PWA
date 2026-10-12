-- 관리자 회원명단 발표용 가상 가입자 40명.
-- demo.studentXX 이메일과 DEMO2026XX 학번만 사용해 실제 가입자와 구분한다.
DROP PROCEDURE IF EXISTS seed_damoim_demo_members;

DELIMITER //
CREATE PROCEDURE seed_damoim_demo_members()
BEGIN
    DECLARE member_no INT DEFAULT 1;

    WHILE member_no <= 40 DO
        INSERT INTO users (
            created_at, email, fee_paid, grade, identity_verified, major,
            name, password, phone, role, social_id, social_type, student_id
        ) VALUES (
            DATE_SUB(NOW(), INTERVAL MOD(member_no, 20) DAY),
            CONCAT('demo.student', LPAD(member_no, 2, '0'), '@seoultech.ac.kr'),
            MOD(member_no, 4) <> 0,
            CONCAT(MOD(member_no - 1, 4) + 1, '학년'),
            TRUE,
            ELT(MOD(member_no - 1, 5) + 1, '컴퓨터공학과', '산업공학과', '기계시스템디자인공학과', '전자IT미디어공학과', '건축학부'),
            CONCAT('데모학생', LPAD(member_no, 2, '0')),
            NULL,
            CONCAT('010-DEMO-', LPAD(member_no, 4, '0')),
            'STUDENT',
            NULL,
            'NONE',
            CONCAT('DEMO2026', LPAD(member_no, 2, '0'))
        )
        ON DUPLICATE KEY UPDATE
            fee_paid = VALUES(fee_paid),
            grade = VALUES(grade),
            identity_verified = VALUES(identity_verified),
            major = VALUES(major),
            name = VALUES(name),
            phone = VALUES(phone);

        SET member_no = member_no + 1;
    END WHILE;
END//
DELIMITER ;

CALL seed_damoim_demo_members();
DROP PROCEDURE seed_damoim_demo_members;

SELECT COUNT(*) AS demo_members
FROM users
WHERE email LIKE 'demo.student%@seoultech.ac.kr';
