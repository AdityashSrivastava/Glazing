from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import patch

from fastapi.testclient import TestClient

from app.auth import get_current_user
from app.main import app
from app.routers import gym as gym_router

IST = timezone(timedelta(hours=5, minutes=30))


class _FakeQuery:
    def __init__(self, table_name, store):
        self.table_name = table_name
        self.store = store
        self._op = "select"
        self._filters = {}
        self._payload = None

    def select(self, *args, **kwargs):
        self._op = "select"
        return self

    def delete(self):
        self._op = "delete"
        return self

    def upsert(self, payload, **kwargs):
        self._op = "upsert"
        self._payload = payload
        return self

    def eq(self, key, val):
        self._filters[key] = val
        return self

    def execute(self):
        rows = self.store.setdefault(self.table_name, [])
        if self._op == "select":
            res = [r for r in rows if all(str(r.get(k)) == str(v) for k, v in self._filters.items())]
            return SimpleNamespace(data=list(res))
        if self._op == "delete":
            kept = [r for r in rows if not all(str(r.get(k)) == str(v) for k, v in self._filters.items())]
            deleted = [r for r in rows if all(str(r.get(k)) == str(v) for k, v in self._filters.items())]
            self.store[self.table_name] = kept
            return SimpleNamespace(data=deleted)
        if self._op == "upsert":
            self.store["last_snapshot_upsert"] = self._payload
            return SimpleNamespace(data=[self._payload])
        return SimpleNamespace(data=[])


class _FakeDB:
    def __init__(self, store):
        self.store = store

    def table(self, name):
        return _FakeQuery(name, self.store)


def test_uncheck_gym_removes_today_only_and_deducts_points():
    now_ist = datetime.now(IST)
    yesterday_ist = now_ist - timedelta(days=1)
    uid = "u-1"
    store = {
        "tasks": [
            {
                "id": "gym-today",
                "user_id": uid,
                "title": "🏋️ Daily Gym Checkpoint",
                "status": "COMPLETED",
                "points_earned": 5,
                "completed_at": now_ist.isoformat(),
            },
            {
                "id": "gym-yesterday",
                "user_id": uid,
                "title": "🏋️ Daily Gym Checkpoint",
                "status": "COMPLETED",
                "points_earned": 5,
                "completed_at": yesterday_ist.isoformat(),
            },
        ],
    }
    deducted = []
    app.dependency_overrides[get_current_user] = lambda: uid
    client = TestClient(app)

    with patch.object(gym_router, "db", _FakeDB(store)), \
         patch.object(gym_router, "atomic_deduct_points", lambda u, amt: deducted.append((u, amt)) or True):
        res = client.delete("/api/gym/checkin")
        assert res.status_code == 200, res.text
        data = res.json()
        assert data["checked_today"] is False
        assert data["streak_days"] == 1  # yesterday's streak stays intact!
        assert deducted == [(uid, 5)]
        assert [t["id"] for t in store["tasks"]] == ["gym-yesterday"]
        assert store["last_snapshot_upsert"]["points_earned_that_day"] == 0

        # Second call is idempotent -> does not deduct points again
        res2 = client.delete("/api/gym/checkin")
        assert res2.status_code == 200
        assert res2.json()["checked_today"] is False
        assert deducted == [(uid, 5)]

    app.dependency_overrides.clear()
    print("[PASS] DELETE /api/gym/checkin deletes today's task, deducts 5 pts, keeps yesterday, and is idempotent")


if __name__ == "__main__":
    test_uncheck_gym_removes_today_only_and_deducts_points()
