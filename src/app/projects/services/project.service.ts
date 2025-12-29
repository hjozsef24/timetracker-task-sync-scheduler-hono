import { BaseService } from "../../base/services/base.service";
import { ProjectRepository } from "../repositories/project.repository";

export class ProjectService extends BaseService<Project> {
    constructor(repository: ProjectRepository) {
        super(repository);
    }
}