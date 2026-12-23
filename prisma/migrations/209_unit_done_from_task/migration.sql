-- A plan unit is done when its task is (0.885.0); the flag now means only
-- "ticked done without a task". Clear the copies made from completed tasks,
-- so reopening one of those tasks reopens its unit.
UPDATE "ClassPlanUnit" u
SET done = false
FROM "SchoolWork" w
JOIN "Task" t ON t.id = w."taskId"
WHERE u."workId" = w.id AND u.done AND t.status = 'COMPLETE';
