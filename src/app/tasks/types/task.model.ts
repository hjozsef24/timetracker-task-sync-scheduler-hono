interface Task {
    id: number,
    asana_task_id: string,
    name: string,
    completed: boolean,
    start_on: string | null,
    due_on: string | null,
    estimation: number,
    last_asana_sync_timestamp: number,
    created_at: number,
    updated_at: number | null,
}