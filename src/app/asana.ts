import { trycatch } from '@codeva-dev/trycatch';
import axios from 'axios';
import { TaskRepository } from './tasks/repositories/task.repository';
import { TaskService } from './tasks/services/task.service';
import { ProjectService } from './projects/services/project.service';
import { ProjectRepository } from './projects/repositories/project.repository';

export const getLatestTask = async (env: { DB: D1Database }) => {
    const db = env.DB as D1Database;
    const taskService = new TaskService(new TaskRepository(db));

    const latestTask = await taskService.getLatest()
    return latestTask;
}

const fetchTasksPaginated = async (
    env: { DB: D1Database; ASANA_WORKSPACE_ID: string; ASANA_PAT: string },
    pageLimit = 3,
    limit = 2
) => {
    const PAT = env.ASANA_PAT;
    const workspaceId = env.ASANA_WORKSPACE_ID;

    const latestTask = await getLatestTask(env);
    let createdDate = latestTask
        ? new Date(latestTask.created_at * 1000).toISOString()
        : new Date().toISOString();

    const allTasks: any[] = [];

    for (let page = 0; page < pageLimit; page++) {
        const queryParts = [
            'opt_fields=name,created_at,completed,start_on,due_on,modified_at,projects,projects.name',
            'sort_by=created_at',
            `limit=${limit}`,
        ];

        if (latestTask) {
            queryParts.push(`created_at.after=${createdDate}`);
        } else {
            queryParts.push(`created_at.before=${createdDate}`);
        }

        const queryString = `?${queryParts.join('&')}`;

        const result = await trycatch(axios.get(
            `https://app.asana.com/api/1.0/workspaces/${workspaceId}/tasks/search${queryString}`,
            {
                headers: {
                    Authorization: `Bearer ${PAT}`,
                    Accept: 'application/json',
                },
            }
        ));

        if (result.isError) {
            console.error(`Hiba a(z) ${page + 1}. oldalon:`, result.error);
            break;
        }

        const tasks = result.data.data.data;

        if (!tasks.length) break;

        allTasks.push(...tasks);

        const lastTask = tasks[tasks.length - 1];
        createdDate = new Date(lastTask.created_at).toISOString();
    }

    return allTasks;
};

export async function updateTaskTable(env: { DB: D1Database; ASANA_WORKSPACE_ID: string; ASANA_PAT: string;[key: string]: any }) {
    const allTasks = await fetchTasksPaginated(env, 10, 10);

    const db = env.DB as D1Database;
    const taskService = new TaskService(new TaskRepository(db));
    const allProjects: { gid: string, name: string }[] = [];

    for (const task of allTasks) {
        const existing = await taskService.getById(task.gid, 'asana_task_id');
        const taskProjects = task.projects || [];

        const asana_project_ids: string[] = (task.projects as { gid: string }[]).map((t: { gid: string }) => t.gid);

        const taskPayload: Partial<Task> & { asana_project_ids?: string[] } = {
            asana_task_id: task.gid,
            name: task.name,
            completed: task.completed,
            start_on: task.start_on,
            due_on: task.due_on,
            created_at: Math.floor(new Date(task.created_at).getTime() / 1000),
            asana_project_ids: asana_project_ids,
        };

        for (const project of taskProjects) {
            const exists = allProjects.some(p => p.gid === project.gid);
            if (!exists) {
                allProjects.push({ gid: project.gid, name: project.name });
            }
        }

        if (existing) {
            await taskService.update(existing.asana_task_id, taskPayload);
        } else {
            await taskService.create(taskPayload);
        }
    }

    if (allProjects.length > 0) await updateProjectsTable(allProjects, db);
    console.log('Taskok sikeresen mentve.');
}

async function updateProjectsTable(
    projects: { gid: string; name: string }[],
    db: D1Database
): Promise<void> {
    const projectService = new ProjectService(new ProjectRepository(db));

    for (const { gid, name } of projects) {
        const asanaProjectId = gid;
        const existing = await projectService.getById(asanaProjectId, "asana_project_id");

        if (!existing) {
            await projectService.create({ asana_project_id: asanaProjectId, name });
            continue;
        }

        if (existing.name !== name) {
            await projectService.update(asanaProjectId, { name }, 'asana_project_id');
        }
    }
}
