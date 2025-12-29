import {  projectsSchema } from "../../../db/schema";
import { BaseRepository } from "../../base/repositories/base.repository";

export class ProjectRepository extends BaseRepository<Project> {
    constructor(db: any) {
        super(projectsSchema, db);
    }
}