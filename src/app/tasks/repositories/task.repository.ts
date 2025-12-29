import { eq } from "drizzle-orm";
import { BaseRepository } from "../../base/repositories/base.repository";
import { clientsSchema, projectsSchema, tasksProjectsSchema, tasksSchema } from "../../../db/schema";

export class TaskRepository extends BaseRepository<Task> {
    constructor(db: any) {
        super(tasksSchema, db);
    }

    public async updateTask(id: string, data: Partial<Task>): Promise<void> {
        await this.db.update(tasksSchema)
            .set({
                ...data,
                completed: data.completed !== undefined ? (data.completed ? 1 : 0) : 0
            })
            .where(eq(tasksSchema.asana_task_id, Number(id)));
    }

    public async replaceTaskProjects(taskId: string, projectIds: string[]): Promise<void> {
        await this.db.delete(tasksProjectsSchema).where(
            eq(tasksProjectsSchema.asana_task_id, Number(taskId))
        );

        const newValues = projectIds.map(projectId => ({
            asana_task_id: taskId,
            asana_project_id: projectId
        }));

        if (newValues.length > 0) {
            await this.db.insert(tasksProjectsSchema).values(newValues);
        }
    }

    public async getTaskWithProjectAndClient(id: string): Promise<any[] | null> {
        const result = await this.db
            .select({
                task: tasksSchema,
                project: projectsSchema,
                client: clientsSchema
            })
            .from(tasksSchema)
            .leftJoin(tasksProjectsSchema, eq(tasksSchema.asana_task_id, tasksProjectsSchema.asana_task_id))
            .leftJoin(projectsSchema, eq(tasksProjectsSchema.asana_project_id, projectsSchema.asana_project_id))
            .leftJoin(clientsSchema, eq(projectsSchema.client_id, clientsSchema.id))
            .where(eq(tasksSchema.asana_task_id, Number(id)));

        return result.length > 0 ? result : null;
    }

}