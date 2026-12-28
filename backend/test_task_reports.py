"""Focused regression test for Member Reports to Mr. Bombastic."""
import asyncio
import sys
import uuid
from unittest.mock import MagicMock, patch

sys.path.insert(0, ".")

from fastapi import HTTPException
from app.routers import admin


def _mock_db(task_row):
    db_mock = MagicMock()
    table_mock = MagicMock()
    exec_mock = MagicMock()
    exec_mock.data = [task_row] if task_row else []
    table_mock.select.return_value.eq.return_value.execute.return_value = exec_mock
    table_mock.insert.return_value.execute.return_value = MagicMock(data=[])
    table_mock.update.return_value.eq.return_value.execute.return_value = MagicMock(data=[])
    db_mock.table.return_value = table_mock
    return db_mock


async def main():
    orig_reports = list(admin._in_memory_reports)
    admin._in_memory_reports = []
    task_id = f"task-{uuid.uuid4().hex[:8]}"
    reporter_id = "user-reporter"
    owner_id = "user-owner"

    completed_task = {
        "id": task_id,
        "user_id": owner_id,
        "title": "Finish DSA sheet",
        "status": "COMPLETED",
        "points_earned": 15,
        "actual_hours": 1.0,
        "estimated_hours": 1.0,
        "is_private": False,
    }

    try:
        with patch.object(admin, "db", _mock_db(completed_task)), \
             patch.object(admin, "_save_local_reports", lambda: None), \
             patch.object(admin, "get_cached_user_map", lambda: {reporter_id: "Harsh", owner_id: "Vishal"}):

            # 1. Valid report on peer's completed task
            req = admin.CreateTaskReportRequest(task_id=task_id, reason="Marked done but not completed")
            r = await admin.create_task_report(req, current_user_id=reporter_id)
            assert r["status"] == "OPEN"
            assert r["reporter_name"] == "Harsh"
            assert r["target_user_name"] == "Vishal"
            assert r["task_points"] == 15

            # 2. Duplicate open report rejected (409)
            try:
                await admin.create_task_report(req, current_user_id=reporter_id)
                raise AssertionError("Expected 409 for duplicate report")
            except HTTPException as e:
                assert e.status_code == 409

            # 3. Self-report rejected (400)
            try:
                await admin.create_task_report(req, current_user_id=owner_id)
                raise AssertionError("Expected 400 for self-report")
            except HTTPException as e:
                assert e.status_code == 400

            # 4. Overseer resolve/dismiss updates status
            res = await admin.update_report_status(
                r["id"],
                admin.ResolveReportRequest(status="RESOLVED"),
                _admin_id="admin-id",
            )
            assert res["status"] == "RESOLVED"

        # 5. Non-completed task rejected (400)
        pending_task = dict(completed_task, status="IN_PROGRESS")
        with patch.object(admin, "db", _mock_db(pending_task)), \
             patch.object(admin, "_save_local_reports", lambda: None), \
             patch.object(admin, "get_cached_user_map", lambda: {reporter_id: "Harsh", owner_id: "Vishal"}):
            try:
                await admin.create_task_report(
                    admin.CreateTaskReportRequest(task_id=task_id, reason="Not done"),
                    current_user_id=reporter_id,
                )
                raise AssertionError("Expected 400 for non-completed task")
            except HTTPException as e:
                assert e.status_code == 400

        print("PASSED: task reports (create, duplicate 409, self-report 400, non-completed 400, resolve)")
    finally:
        admin._in_memory_reports = orig_reports


if __name__ == "__main__":
    asyncio.run(main())
