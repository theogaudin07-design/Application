#!/usr/bin/env python3
"""
Extended Backend API Testing Script
Tests multiple scores and leaderboard sorting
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

def test_multiple_scores():
    """Test submitting multiple scores and verify leaderboard sorting"""
    backend_url = get_backend_url()
    
    # Test data with different scores
    test_scores = [
        {"user_id": "alice", "username": "Alice", "score": 150, "theme_id": "bio"},
        {"user_id": "bob", "username": "Bob", "score": 75, "theme_id": "math"},
        {"user_id": "charlie", "username": "Charlie", "score": 200, "theme_id": "bio"},
        {"user_id": "diana", "username": "Diana", "score": 125, "theme_id": "history"}
    ]
    
    print("Submitting multiple test scores...")
    
    # Submit all scores
    for score_data in test_scores:
        try:
            response = requests.post(
                f"{backend_url}/api/score",
                json=score_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                print(f"✅ Score submitted for {score_data['username']}: {score_data['score']}")
            else:
                print(f"❌ Failed to submit score for {score_data['username']}: {response.text}")
                return False
                
        except Exception as e:
            print(f"❌ Error submitting score for {score_data['username']}: {str(e)}")
            return False
    
    # Now test leaderboard sorting
    try:
        response = requests.get(f"{backend_url}/api/leaderboard")
        
        if response.status_code == 200:
            leaderboard = response.json()
            print(f"\n✅ Leaderboard retrieved with {len(leaderboard)} entries")
            
            # Verify sorting (should be highest score first)
            print("\nLeaderboard (top 5):")
            for i, entry in enumerate(leaderboard[:5]):
                print(f"  {i+1}. {entry['username']}: {entry['score']} points")
            
            # Check if scores are in descending order
            scores = [entry['score'] for entry in leaderboard]
            is_sorted = all(scores[i] >= scores[i+1] for i in range(len(scores)-1))
            
            if is_sorted:
                print("✅ Leaderboard is correctly sorted by score (descending)")
                return True
            else:
                print("❌ Leaderboard is not properly sorted")
                return False
        else:
            print(f"❌ Failed to retrieve leaderboard: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error retrieving leaderboard: {str(e)}")
        return False

def main():
    """Run extended backend tests"""
    print("=" * 60)
    print("EXTENDED BACKEND API TESTING")
    print("=" * 60)
    
    backend_url = get_backend_url()
    print(f"Backend URL: {backend_url}")
    print()
    
    # Run extended test
    success = test_multiple_scores()
    
    print("\n" + "=" * 60)
    print("EXTENDED TEST SUMMARY")
    print("=" * 60)
    
    if success:
        print("🎉 EXTENDED TESTS PASSED!")
        print("✅ Multiple score submission works")
        print("✅ Leaderboard sorting works correctly")
    else:
        print("⚠️  EXTENDED TESTS FAILED!")
    
    return success

if __name__ == "__main__":
    main()