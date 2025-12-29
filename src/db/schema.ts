import { sqliteTable, integer, text, primaryKey as PK } from 'drizzle-orm/sqlite-core';

export const clientsSchema = sqliteTable('client', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  is_active: integer('is_active').notNull().default(1),
  created_at: integer('created_at').notNull(),
  updated_at: integer('updated_at'),
  created_asana_user_id: text('created_asana_user_id').notNull(),
  updated_asana_user_id: text('updated_asana_user_id'),
});

export const projectsSchema = sqliteTable('project', {
  asana_project_id: text('asana_project_id').notNull().primaryKey(),
  name: text('name').notNull(),
  client_id: integer('client_id')
});

export const tasksProjectsSchema = sqliteTable("task__project", {
  asana_task_id: integer("asana_task_id").notNull(),
  asana_project_id: integer("asana_project_id").notNull(),
}, (table) => [
  PK({ columns: [table.asana_task_id, table.asana_project_id] })
]);

export const tasksSchema = sqliteTable("task", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  asana_task_id: integer("asana_task_id").notNull().unique(),
  name: text("name").notNull(),
  completed: integer("completed").default(0).notNull(),
  start_on: text("start_on"),
  due_on: text("due_on"),
  estimation: integer("estimation").default(0).notNull(),
  last_asana_sync_timestamp: integer("last_asana_sync_timestamp").default(0).notNull(),
  created_at: integer("created_at").notNull(),
  updated_at: integer("updated_at"),
});
