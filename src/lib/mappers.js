/**
 * Centralized DB (snake_case) <-> UI (camelCase) mappers for TaskFlow.
 * Exact PostgREST column contracts:
 *  - boards:        id, title, description, owner_id, created_at
 *  - board_members: board_id, user_id, role, added_at
 *  - board_columns: id, board_id, title, position, created_at
 *  - tasks:         id, board_id, column_id, title, description, due_date, priority, submission_url, position, created_at
 *  - task_comments: id, task_id, board_id, user_id, body, created_at
 *  - task_links:    id, task_id, board_id, label, url, submitted_by, created_at
 */

export const BOARD_SELECT = 'id, title, description, owner_id, created_at';
export const COLUMN_SELECT = 'id, board_id, title, position, created_at';
export const TASK_SELECT =
  'id, board_id, column_id, title, description, due_date, priority, submission_url, position, created_at';
export const COMMENT_SELECT =
  'id, task_id, board_id, user_id, body, created_at';
export const LINK_SELECT =
  'id, task_id, board_id, label, url, submitted_by, created_at';

export function mapBoardFromDb(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description || '',
    ownerId: row.owner_id,
    isStarred: Boolean(row.is_starred),
    createdAt: row.created_at,
  };
}

export function mapColumnFromDb(row) {
  return {
    id: row.id,
    boardId: row.board_id,
    title: row.title,
    position: row.position ?? 0,
    createdAt: row.created_at,
    // UI-only color cycle (no color column in board_columns table)
    color: 'indigo',
  };
}

export function mapTaskFromDb(row, commentCount = 0) {
  return {
    id: row.id,
    boardId: row.board_id,
    columnId: row.column_id,
    title: row.title,
    description: row.description || '',
    dueDate: row.due_date || '',
    priority: row.priority || 'medium',
    submissionUrl: row.submission_url || '',
    position: row.position ?? 0,
    createdAt: row.created_at,
    commentCount,
  };
}

export function mapTaskToDb(payload, boardId, columnId, position = 0) {
  return {
    board_id: boardId,
    column_id: columnId,
    title: payload.title.trim(),
    description: (payload.description || '').trim(),
    due_date: payload.dueDate || null,
    priority: payload.priority || 'medium',
    submission_url: payload.submissionUrl ? payload.submissionUrl.trim() : null,
    position,
  };
}

export function mapCommentFromDb(row) {
  return {
    id: row.id,
    taskId: row.task_id,
    boardId: row.board_id,
    userId: row.user_id,
    body: row.body,
    createdAt: row.created_at,
  };
}
