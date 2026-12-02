# Database review guidance

Review changed Supabase SQL for correctness, security and safe rollout behavior.

- Treat RLS policies, grants, `security definer` functions and `search_path` changes as security-sensitive.
- Flag destructive or irreversible DDL, unbounded data updates and migrations that are not safe to rerun.
- Check that new query patterns have appropriate indexes without introducing redundant indexes.
- Verify that service-role access is intentional and that browser clients cannot bypass tenant or ownership boundaries.
- Prefer forward-compatible migrations and explicit cleanup plans over hidden rollback assumptions.
- Flag storage of unnecessary personal data or retention that conflicts with the documented privacy model.

Ignore SQL formatting and subjective naming preferences. Report only findings introduced by the current diff.
