-- Retire active demo decks without deleting snapshots, grades, or accounts.
-- Match the exact 72 archived IDs; new stable codes (A1, K11, etc.) are unaffected.
UPDATE training_sessions
SET finished_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now'),
    revealed = 0,
    version = version + 1
WHERE finished_at IS NULL
  AND EXISTS (
    SELECT 1 FROM json_each(training_sessions.deck_json) AS question
    WHERE json_extract(question.value, '$.id') IN (
      SELECT value FROM json_each('["linux-001","linux-002","linux-003","linux-004","linux-005","linux-006","linux-007","linux-008","kubernetes-001","kubernetes-002","kubernetes-003","kubernetes-004","kubernetes-005","kubernetes-006","kubernetes-007","kubernetes-008","terraform-001","terraform-002","terraform-003","terraform-004","terraform-005","terraform-006","terraform-007","terraform-008","ansible-001","ansible-002","ansible-003","ansible-004","ansible-005","ansible-006","ansible-007","ansible-008","aws-001","aws-002","aws-003","aws-004","aws-005","aws-006","aws-007","aws-008","containers-001","containers-002","containers-003","containers-004","containers-005","containers-006","containers-007","containers-008","networking-001","networking-002","networking-003","networking-004","networking-005","networking-006","networking-007","networking-008","cicd-001","cicd-002","cicd-003","cicd-004","cicd-005","cicd-006","cicd-007","cicd-008","observability-001","observability-002","observability-003","observability-004","observability-005","observability-006","observability-007","observability-008"]')
    )
  );
