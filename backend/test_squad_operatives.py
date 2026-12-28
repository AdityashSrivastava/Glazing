import ast
import asyncio
import os
from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import MagicMock, patch

from fastapi import HTTPException
from fastapi.testclient import TestClient

from app.auth import ADITYASH_EMAIL, ADITYASH_USER_ID, verify_overseer_access
from app.main import app
from app.routers import users as users_router

EXPECTED_OPERATIVES = {
    "Adityash": "adityash@glazing.com",
    "Manas": "manas@glazing.com",
    "Shivansh": "shivansh@glazing.com",
    "Praveen": "praveen@glazing.com",
    "Harshit": "harshit@glazing.com",
    "Harsh": "harsh@glazing.com",
    "Vishal": "vishal@glazing.com",
    "Aditya": "aditya@glazing.com",
}


class _FakeQuery:
    def __init__(self, data):
        self._data = data

    def select(self, *args, **kwargs):
        return self

    def eq(self, *args, **kwargs):
        return self

    def like(self, *args, **kwargs):
        return self

    def execute(self):
        return SimpleNamespace(data=self._data)


class _FakeDB:
    def __init__(self, users_data, tasks_data):
        self._tables = {
            "users": users_data,
            "tasks": tasks_data,
        }

    def table(self, name):
        return _FakeQuery(self._tables.get(name, []))


def _make_users(names):
    return [
        {
            "id": f"00000000-0000-0000-0000-00000000000{i + 1}",
            "display_name": name,
            "avatar_url": None,
            "total_lifetime_points": (len(names) - i) * 10,
        }
        for i, name in enumerate(names)
    ]


def _make_completed_tasks(users_data, points_by_name, completed_at_iso):
    tasks = []
    for idx, u in enumerate(users_data):
        pts = points_by_name.get(u["display_name"], 0)
        if pts > 0:
            tasks.append(
                {
                    "id": f"task-{idx + 1}",
                    "user_id": u["id"],
                    "title": f"Task for {u['display_name']}",
                    "points_earned": pts,
                    "actual_hours": 1.0,
                    "completed_at": completed_at_iso,
                    "status": "COMPLETED",
                }
            )
    return tasks


def test_allowed_operative_emails():
    assert users_router.ALLOWED_OPERATIVE_EMAILS == set(EXPECTED_OPERATIVES.values())
    assert len(users_router.ALLOWED_OPERATIVE_EMAILS) == 8
    print("[PASS] ALLOWED_OPERATIVE_EMAILS contains all 8 operatives")


def test_create_users_seed_list():
    seed_path = os.path.join(os.path.dirname(__file__), "create_users.py")
    with open(seed_path, "r", encoding="utf-8") as f:
        tree = ast.parse(f.read(), filename=seed_path)

    found = {}
    for node in ast.walk(tree):
        if isinstance(node, ast.Assign):
            for target in node.targets:
                if isinstance(target, ast.Name) and target.id == "test_users":
                    for elt in node.value.elts:
                        entry = {}
                        for k, v in zip(elt.keys, elt.values):
                            if isinstance(k, ast.Constant) and isinstance(v, ast.Constant):
                                entry[k.value] = v.value
                        found[entry["name"]] = entry["email"]

    assert found == EXPECTED_OPERATIVES, f"Mismatch in create_users.py: {found}"
    print("[PASS] create_users.py seeds all 8 operatives with expected emails")


def test_set_password_rejects_unknown_email_with_8_operative_message():
    client = TestClient(app)
    res = client.post(
        "/api/users/set-password",
        json={"email": "outsider@glazing.com", "password": "password123"},
    )
    assert res.status_code == 403, res.text
    assert "8 squad operatives" in res.json()["detail"]
    print("[PASS] Unauthorized email rejected with updated 8-operative message")


def test_weekly_party_duty_dynamic_bottom_two_for_8_operatives():
    names = ["Adityash", "Manas", "Shivansh", "Praveen", "Harshit", "Harsh", "Vishal", "Aditya"]
    users_data = _make_users(names)
    pts = {
        "Adityash": 100,
        "Manas": 90,
        "Shivansh": 80,
        "Praveen": 70,
        "Harshit": 60,
        "Harsh": 50,
        "Vishal": 20,
        "Aditya": 10,
    }
    now_ist = datetime.now(timezone(timedelta(hours=5, minutes=30)))
    completed_at = (now_ist - timedelta(days=7)).isoformat()
    fake_db = _FakeDB(users_data, _make_completed_tasks(users_data, pts, completed_at))

    users_router._weekly_cache_time = 0.0
    users_router._cached_weekly_data = None
    with patch.object(users_router, "db", fake_db):
        summaries, _, _, _, _ = users_router.compute_weekly_summaries(users_data[0]["id"])

    completed = [s for s in summaries if s.is_completed and s.winner and s.winner.points > 0]
    assert completed, "Expected a completed week summary"
    week = completed[0]
    assert week.winner.display_name == "Adityash"
    assert len(week.rankings) == 8
    assert week.party_sponsors == ["Vishal", "Aditya"], f"Got {week.party_sponsors}"

    duty_ranks = [r.rank for r in week.rankings if r.party_duty]
    assert duty_ranks == [7, 8], f"Expected bottom two ranks [7, 8], got {duty_ranks}"
    safe_ranks = [r.rank for r in week.rankings if r.rank > 1 and not r.party_duty]
    assert safe_ranks == [2, 3, 4, 5, 6], f"Expected safe ranks [2..6], got {safe_ranks}"
    print("[PASS] 8-operative weekly sprint assigns Rank 7 & Rank 8 to Paneer Patties Party duty")


def test_weekly_party_duty_dynamic_bottom_two_for_5_operatives():
    names = ["Adityash", "Manas", "Shivansh", "Praveen", "Harshit"]
    users_data = _make_users(names)
    pts = {"Adityash": 100, "Manas": 80, "Shivansh": 60, "Praveen": 30, "Harshit": 10}
    now_ist = datetime.now(timezone(timedelta(hours=5, minutes=30)))
    completed_at = (now_ist - timedelta(days=7)).isoformat()
    fake_db = _FakeDB(users_data, _make_completed_tasks(users_data, pts, completed_at))

    users_router._weekly_cache_time = 0.0
    users_router._cached_weekly_data = None
    with patch.object(users_router, "db", fake_db):
        summaries, _, _, _, _ = users_router.compute_weekly_summaries(users_data[0]["id"])

    completed = [s for s in summaries if s.is_completed and s.winner and s.winner.points > 0]
    week = completed[0]
    assert week.party_sponsors == ["Praveen", "Harshit"]
    assert [r.rank for r in week.rankings if r.party_duty] == [4, 5]
    print("[PASS] 5-operative historical case still assigns Rank 4 & Rank 5")


def test_weekly_party_duty_edge_cases():
    # 0 points across all 8 operatives -> no winner, no sponsors
    users_data = _make_users(list(EXPECTED_OPERATIVES.keys()))
    fake_db = _FakeDB(users_data, [])
    users_router._weekly_cache_time = 0.0
    users_router._cached_weekly_data = None
    with patch.object(users_router, "db", fake_db):
        summaries, _, _, _, _ = users_router.compute_weekly_summaries(users_data[0]["id"])
    assert summaries[0].winner is None
    assert summaries[0].party_sponsors == []

    # 2 operatives -> champion (#1) must NOT be assigned party duty
    two_users = _make_users(["Adityash", "Aditya"])
    now_ist = datetime.now(timezone(timedelta(hours=5, minutes=30)))
    completed_at = (now_ist - timedelta(days=7)).isoformat()
    fake_db_2 = _FakeDB(two_users, _make_completed_tasks(two_users, {"Adityash": 50, "Aditya": 10}, completed_at))
    users_router._weekly_cache_time = 0.0
    users_router._cached_weekly_data = None
    with patch.object(users_router, "db", fake_db_2):
        summaries, _, _, _, _ = users_router.compute_weekly_summaries(two_users[0]["id"])
    completed = [s for s in summaries if s.is_completed]
    assert completed[0].winner.display_name == "Adityash"
    assert completed[0].party_sponsors == ["Aditya"]
    assert [r.rank for r in completed[0].rankings if r.party_duty] == [2]
    print("[PASS] Edge cases (0 points and 2-operative winner protection) verified")


def test_overseer_rejects_new_operatives_including_aditya():
    async def _run():
        # Adityash UUID succeeds
        assert await verify_overseer_access(ADITYASH_USER_ID) == ADITYASH_USER_ID

        # Aditya, Harsh, Vishal, Harshit must ALL be rejected with 403
        for idx, email in enumerate(
            ["aditya@glazing.com", "harsh@glazing.com", "vishal@glazing.com", "harshit@glazing.com"]
        ):
            fake_auth_res = SimpleNamespace(user=SimpleNamespace(email=email))
            fake_db = SimpleNamespace(
                auth=SimpleNamespace(
                    admin=SimpleNamespace(get_user_by_id=lambda _uid, r=fake_auth_res: r)
                )
            )
            with patch("app.auth.db", fake_db):
                try:
                    await verify_overseer_access(f"new-user-id-{idx}")
                    raise AssertionError(f"Overseer access should have rejected {email}")
                except HTTPException as exc:
                    assert exc.status_code == 403, f"Expected 403 for {email}, got {exc.status_code}"

        # Email fallback for exact ADITYASH_EMAIL succeeds
        ok_res = SimpleNamespace(user=SimpleNamespace(email=ADITYASH_EMAIL))
        ok_db = SimpleNamespace(
            auth=SimpleNamespace(admin=SimpleNamespace(get_user_by_id=lambda _uid: ok_res))
        )
        with patch("app.auth.db", ok_db):
            assert await verify_overseer_access("alternate-adityash-uid") == "alternate-adityash-uid"

    asyncio.run(_run())
    print("[PASS] Overseer access strictly blocks Aditya/Harsh/Vishal/Harshit and allows only Adityash")


def test_first_time_password_setup_clears_flag_then_requires_current():
    captured = {}
    pending_user = SimpleNamespace(
        id="new-op-id",
        email="harsh@glazing.com",
        user_metadata={"display_name": "Harsh", "needs_password_setup": True},
    )

    def _update(uid, payload):
        captured["uid"] = uid
        captured["payload"] = payload
        pending_user.user_metadata = payload["user_metadata"]

    fake_db = SimpleNamespace(
        auth=SimpleNamespace(
            admin=SimpleNamespace(
                list_users=lambda: [pending_user],
                update_user_by_id=_update,
            )
        )
    )
    client = TestClient(app)
    users_router._password_attempt_tracker.clear()
    with patch.object(users_router, "db", fake_db):
        # First-time setup succeeds without current_password and clears flag
        r1 = client.post(
            "/api/users/set-password",
            json={"email": "harsh@glazing.com", "password": "chosen-by-harsh-123"},
        )
        assert r1.status_code == 200, r1.text
        assert captured["payload"]["user_metadata"]["needs_password_setup"] is False

        # Second attempt without current_password is now blocked with 400
        r2 = client.post(
            "/api/users/set-password",
            json={"email": "harsh@glazing.com", "password": "another-password-456"},
        )
        assert r2.status_code == 400, r2.text
    users_router._password_attempt_tracker.clear()
    print("[PASS] One-time password setup works without current_password and locks itself immediately")


if __name__ == "__main__":
    test_allowed_operative_emails()
    test_create_users_seed_list()
    test_set_password_rejects_unknown_email_with_8_operative_message()
    test_weekly_party_duty_dynamic_bottom_two_for_8_operatives()
    test_weekly_party_duty_dynamic_bottom_two_for_5_operatives()
    test_weekly_party_duty_edge_cases()
    test_overseer_rejects_new_operatives_including_aditya()
    test_first_time_password_setup_clears_flag_then_requires_current()
    print("\nALL 8-OPERATIVE SQUAD CURATION TESTS PASSED!")
