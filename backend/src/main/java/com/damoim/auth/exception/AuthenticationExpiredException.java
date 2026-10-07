package com.damoim.auth.exception;

public class AuthenticationExpiredException extends RuntimeException {
    public AuthenticationExpiredException() {
        super("로그인이 만료되었습니다. 다시 로그인해 주세요.");
    }
}
