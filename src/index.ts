import { updateTaskTable } from "./app/asana";

interface Env {
	_ENV: string;
	DB: D1Database;
	ASANA_WORKSPACE_ID: string;
	ASANA_PAT: string;
}

export default {
	async scheduled(controller: ScheduledController, env: Env, ctx: ExecutionContext) {
		if (env._ENV !== 'local') {
			await updateTaskTable(env);
		}
	},

	async fetch(request: Request, env: Env) {
		const url = new URL(request.url);

		if (env._ENV === 'local' && url.pathname === "/") {
			await updateTaskTable(env);
			return new Response('Tasks saved locally');
		}
		return new Response('Not allowed', { status: 403 });
	}
} satisfies ExportedHandler<Env>;
