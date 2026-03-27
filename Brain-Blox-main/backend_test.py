#!/usr/bin/env python3
"""
Backend API Testing Script
Tests the score and leaderboard endpoints
"""

import requests
import json
import os
from datetime import datetime

# Get backend URL from frontend .env file
def get_backend_url():
    env_path = "/app/frontend/.env"
    with open(env_path, 'r') as f:
        for line in f:
            if line.startswith('EXPO_PUBLIC_BACKEND_URL='):
                return line.split('=', 1)[1].strip()
    return None

def test_health_check():
    """Test basic health check endpoint"""
    backend_url = get_backend_url()
    if not backend_url:
        print("❌ Could not find EXPO_PUBLIC_BACKEND_URL in frontend/.env")
        return False
    
    try:
        response = requests.get(f"{backend_url}/api/")
        print(f"Health Check - Status: {response.status_code}")
        if response.status_code == 200:
            print(f"✅ Health check passed: {response.json()}")
            return True
        else:
            print(f"❌ Health check failed: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Health check error: {str(e)}")
        return False

def test_score_submission():
    """Test score submission endpoint"""
    backend_url = get_backend_url()
    
    # Test data as specified in the review request
    test_score = {
        "user_id": "test_1",
        "username": "Tester", 
        "score": 100,
        "theme_id": "bio"
    }
    
    try:
        response = requests.post(
            f"{backend_url}/api/score",
            json=test_score,
            headers={"Content-Type": "application/json"}
        )
        
        print(f"Score Submission - Status: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Score submitted successfully: {result}")
            
            # Verify the response contains our data
            if (result.get('user_id') == test_score['user_id'] and 
                result.get('username') == test_score['username'] and
                result.get('score') == test_score['score'] and
                result.get('theme_id') == test_score['theme_id']):
                print("✅ Response data matches submitted data")
                return True
            else:
                print("❌ Response data doesn't match submitted data")
                return False
        else:
            print(f"❌ Score submission failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Score submission error: {str(e)}")
        return False

def test_leaderboard():
    """Test leaderboard endpoint and verify our score appears"""
    backend_url = get_backend_url()
    
    try:
        response = requests.get(f"{backend_url}/api/leaderboard")
        
        print(f"Leaderboard - Status: {response.status_code}")
        
        if response.status_code == 200:
            leaderboard = response.json()
            print(f"✅ Leaderboard retrieved successfully")
            print(f"Number of scores: {len(leaderboard)}")
            
            # Check if our test score is in the leaderboard
            test_score_found = False
            for entry in leaderboard:
                if (entry.get('user_id') == 'test_1' and 
                    entry.get('username') == 'Tester' and
                    entry.get('score') == 100 and
                    entry.get('theme_id') == 'bio'):
                    test_score_found = True
                    print(f"✅ Test score found in leaderboard: {entry}")
                    break
            
            if test_score_found:
                print("✅ Verification passed: Test score appears in leaderboard")
                return True
            else:
                print("❌ Test score not found in leaderboard")
                print("Leaderboard entries:")
                for i, entry in enumerate(leaderboard[:5]):  # Show first 5 entries
                    print(f"  {i+1}. {entry}")
                return False
        else:
            print(f"❌ Leaderboard retrieval failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Leaderboard error: {str(e)}")
        return False

def main():
    """Run all backend tests"""
    print("=" * 50)
    print("BACKEND API TESTING")
    print("=" * 50)
    
    backend_url = get_backend_url()
    print(f"Backend URL: {backend_url}")
    print()
    
    # Test sequence
    tests = [
        ("Health Check", test_health_check),
        ("Score Submission", test_score_submission), 
        ("Leaderboard Verification", test_leaderboard)
    ]
    
    results = {}
    
    for test_name, test_func in tests:
        print(f"Running {test_name}...")
        results[test_name] = test_func()
        print()
    
    # Summary
    print("=" * 50)
    print("TEST SUMMARY")
    print("=" * 50)
    
    all_passed = True
    for test_name, passed in results.items():
        status = "✅ PASSED" if passed else "❌ FAILED"
        print(f"{test_name}: {status}")
        if not passed:
            all_passed = False
    
    print()
    if all_passed:
        print("🎉 ALL TESTS PASSED!")
    else:
        print("⚠️  SOME TESTS FAILED!")
    
    return all_passed

if __name__ == "__main__":
    main()