import { BaseRepository } from "../repositories/base.repository";

export class BaseService<T> {
    private repository: BaseRepository<T>;

    constructor(repository: BaseRepository<T>) {
        this.repository = repository;
    }

    protected getRepository() {
        return this.repository;
    }

    public async getAll(filters: Record<string, any> = {}): Promise<T[]> {
        return this.repository.findAll(filters);
    }

    public async getById(id: string | number, key: string = 'id'): Promise<T | null> {
        return this.repository.findById(id, key);
    }

    public async create(data: Partial<T>): Promise<T> {
        return this.repository.create(data);
    }

    public async update(id: string | number, data: Partial<T>, key: string = 'id'): Promise<T | null> {
        return this.repository.update(id, data, key);
    }

    public async delete(id: string | number, key: string = 'id'): Promise<boolean> {
        return this.repository.delete(id, key);
    }

    public async getLatest(): Promise<Task | null> {
        return this.repository.getLatest();
    }
}