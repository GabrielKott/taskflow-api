import { randomUUID } from "node:crypto";
import type { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from "./types.js";

export class TaskStore {
  private tasks = new Map<string, Task>();

  list(status?: TaskStatus): Task[] {
    const all = [...this.tasks.values()];
    const filtered = status ? all.filter((t) => t.status === status) : all;
    return filtered.sort((a, b) => a.criadaEm.localeCompare(b.criadaEm));
  }

  get(id: string): Task | undefined {
    return this.tasks.get(id);
  }

  create(input: CreateTaskInput): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: randomUUID(),
      titulo: input.titulo.trim(),
      descricao: input.descricao?.trim() ?? "",
      status: "pendente",
      prioridade: input.prioridade ?? "media",
      criadaEm: now,
      atualizadaEm: now,
    };
    this.tasks.set(task.id, task);
    return task;
  }

  update(id: string, input: UpdateTaskInput): Task | undefined {
    const task = this.tasks.get(id);
    if (!task) return undefined;
    if (input.titulo !== undefined) task.titulo = input.titulo.trim();
    if (input.descricao !== undefined) task.descricao = input.descricao.trim();
    if (input.status !== undefined) task.status = input.status;
    if (input.prioridade !== undefined) task.prioridade = input.prioridade;
    task.atualizadaEm = new Date().toISOString();
    return task;
  }

  remove(id: string): boolean {
    return this.tasks.delete(id);
  }
}
