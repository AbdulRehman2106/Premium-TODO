# Mobile Architecture — Required Improvements

## Current Status
Expo/React Native scaffold, 5 screens, no API integration, no auth, out of sync with backend

## Recommendation Type
Improvement + New Addition

## Why Needed
BASE_URL hardcoded to localhost, no refresh token logic, no loading/error states

## Priority
High

## Required
1. Move BASE_URL to env var (EXPO_PUBLIC_API_URL)
2. Add token refresh interceptor to fetchWithAuth
3. Add navigation type safety
4. Add loading/error/empty states to all screens
5. Plan Expo SDK upgrade (51 → 52+)

## Complexity
Medium

## Estimated ROI
Medium — mobile app currently non-functional outside localhost
