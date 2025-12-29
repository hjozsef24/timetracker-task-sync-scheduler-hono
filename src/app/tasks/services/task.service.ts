import { BaseService } from "../../base/services/base.service";
import { TaskRepository } from "../repositories/task.repository";

export class TaskService extends BaseService<Task> {
    constructor(repository: TaskRepository) {
        super(repository);
    }

    public async create(data: Partial<Task> & { asana_project_ids?: string[] }): Promise<any | null> {
        const repo = this.getRepository() as TaskRepository;

        const timestamp = Math.floor(Date.now() / 1000);
        const { asana_project_ids, ...taskData } = data;
        const taskToCreate = { ...taskData, created_at: timestamp };

        const createdTask = await repo.create(taskToCreate);

        if (Array.isArray(asana_project_ids)) {
            await repo.replaceTaskProjects(createdTask.asana_task_id, asana_project_ids);
        }

        const raw = await repo.getTaskWithProjectAndClient(createdTask.asana_task_id);
        if (!raw || raw.length === 0) return null;

        const projectsWithClient = raw
            .filter(item => item.project && item.project.asana_project_id)
            .map(item => {
                const { client_id, ...restProject } = item.project;
                return {
                    ...restProject,
                    client: item.client || null
                };
            });

        const formattedResponse = {
            ...raw[0].task,
            projects: projectsWithClient,
        };

        return formattedResponse;
    }

    public async delete(id: string): Promise<boolean> {
        return this.getRepository().delete(id, 'asana_task_id');
    }

    public async update(id: string, data: Partial<Task> & { asana_project_ids?: string[] }): Promise<any | null> {
        const repo = this.getRepository() as TaskRepository;

        const timestamp = Math.floor(Date.now() / 1000);
        const { asana_project_ids, ...taskData } = data;
        const updatedData = { ...taskData, updated_at: timestamp };

        await repo.updateTask(id, updatedData);

        if (Array.isArray(asana_project_ids)) {
            await repo.replaceTaskProjects(id, asana_project_ids);
        }

        const raw = await repo.getTaskWithProjectAndClient(id);
        if (!raw || raw.length === 0) return null;

        const projectsWithClient = raw
            .filter(item => item.project && item.project.asana_project_id)
            .map(item => {
                const { client_id, ...restProject } = item.project;
                return {
                    ...restProject,
                    client: item.client || null
                };
            });

        const formattedResponse = {
            ...raw[0].task,
            projects: projectsWithClient,
        };

        return formattedResponse;
    }
}