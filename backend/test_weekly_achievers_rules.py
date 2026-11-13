import sys
sys.stdout.reconfigure(encoding='utf-8')
from dotenv import load_dotenv
load_dotenv('backend/.env')
sys.path.insert(0, 'backend')
from fastapi.testclient import TestClient
from app.main import app
from app.auth import get_current_user
from app.routers.users import EXCLUDED_WEEKS

# Mock auth dependency
app.dependency_overrides[get_current_user] = lambda: "a0000000-0000-0000-0000-000000000001"
client = TestClient(app)

def test_weekly_achievers_endpoint():
    res = client.get("/api/users/weekly-achievers")
    assert res.status_code == 200, res.text
    data = res.json()

    past_weeks = data.get("past_weeks", [])
    print(f"Past weeks returned: {len(past_weeks)}")
    for pw in past_weeks:
        w_id = pw["week_id"]
        winner = pw.get("winner")
        print(f"  {w_id}: Winner={winner.get('display_name') if winner else None}, Pts={winner.get('points') if winner else None}")
        
        # Rule 1: No excluded weeks (W43, W44, W45) in past_weeks
        assert w_id not in EXCLUDED_WEEKS, f"Excluded week {w_id} found in past_weeks!"
        
        # Rule 2: No 0-point winner in past_weeks
        assert winner is not None, f"Week {w_id} has no winner in past_weeks"
        assert winner["points"] > 0, f"Week {w_id} has winner with {winner['points']} points! 0-point winners are forbidden!"

    latest = data.get("latest_completed_week")
    assert latest is not None, "No latest completed week found"
    assert latest["week_id"] not in EXCLUDED_WEEKS
    assert latest["winner"]["points"] > 0, f"Latest completed week winner has 0 pts: {latest}"
    print(f"[PASS] Latest completed week verified: {latest['week_id']} Champion={latest['winner']['display_name']} ({latest['winner']['points']} pts)")

    # Rule 3: Attempting to resolve party for an excluded week or 0-point week raises 400
    res_exc = client.post("/api/users/weekly-achievers/2026-W43/resolve-party")
    assert res_exc.status_code == 400, f"Expected 400 for W43, got {res_exc.status_code}"
    print("[PASS] Resolving party for 2026-W43 correctly rejected with 400")

    res_exc_45 = client.post("/api/users/weekly-achievers/2026-W45/resolve-party")
    assert res_exc_45.status_code == 400, f"Expected 400 for W45, got {res_exc_45.status_code}"
    print("[PASS] Resolving party for 2026-W45 correctly rejected with 400")

if __name__ == "__main__":
    test_weekly_achievers_endpoint()
    print("\nALL WEEKLY ACHIEVERS RULES & ZERO-POINT WINNER DEFENSES PASSED!")
