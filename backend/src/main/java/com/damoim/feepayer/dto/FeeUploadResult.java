package com.damoim.feepayer.dto;

public record FeeUploadResult(int total, int paid, int unpaid, int matchedUsers, int unmatchedUsers, int errorRows) {
}
