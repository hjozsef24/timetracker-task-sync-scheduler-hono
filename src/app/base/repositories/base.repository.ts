import { and, eq, inArray, SQL, sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/d1';

export class BaseRepository<T> {
    private table: any;
    public db: any;

    constructor(table: any, db: any) {
        this.table = table;
        this.db = drizzle(db);
    }

    protected getTable() {
        return this.table;
    }

    public async findAll(filters: Record<string, any> = {}): Promise<T[]> {
        let query = this.db.select().from(this.table);
        query = this.applyFilters(query, filters);
        return await query;
    }

    public async findById(id: string | number, key: string = 'id'): Promise<T | null> {
        const result = await this.db
            .select()
            .from(this.table)
            .where(eq(this.table[key], id))
            .limit(1);

        return result.length ? (result[0] as T) : null;
    }

    public async create(data: Partial<T>): Promise<T> {
        let inserted = await this.db.insert(this.table).values(data).returning();
        return inserted[0] as T;
    }

    public async update(id: string | number, data: Partial<T>, key: string = 'id'): Promise<T | null> {
        const result = await this.db
            .update(this.table)
            .set(data)
            .where(eq(this.table[key], id));

        const changes = result.meta?.changes ?? 0;
        if (changes === 0) return null;

        const updated = await this.db
            .select()
            .from(this.table)
            .where(eq(this.table[key], id))
            .limit(1);

        return updated[0] ?? null;
    }

    public async delete(id: string | number, key: string = 'id'): Promise<boolean> {
        const result = await this.db.delete(this.table).where(eq(this.table[key], id));
        return result.meta.changes > 0;
    }

    protected applyFilters(query: any, filters: Record<string, any>): any {
        let conditions = [];

        for (const [key, value] of Object.entries(filters)) {
            const convertedValue = this.convertType(value);

            if (Array.isArray(convertedValue)) {
                conditions.push(inArray(this.table[key], convertedValue));
            } else {
                conditions.push(eq(this.table[key], convertedValue));
            }
        }

        return conditions.length ? query.where(and(...conditions)) : query;
    }

    private convertType(value: any): any {
        if (Array.isArray(value)) {
            return value.map((v) => this.convertType(v));
        }

        if (value === 'true') return true;
        if (value === 'false') return false;
        if (!isNaN(value) && value !== '') return Number(value);

        return value;
    }

    protected normalizeIds(...ids: (string | number)[]): number[] {
        return ids.map((id) => this.convertType(id));
    }

    public async getLatest(): Promise<Task | null> {
        const result = await this.db
            .select()
            .from(this.table)
            .orderBy('created_at', 'desc')
            .limit(1);

        return result[0] ?? null;
    }

}
