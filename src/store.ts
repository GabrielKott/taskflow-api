import { randomUUID } from "node:crypto";
import type {
  CreateTaskInput,
  ListTasksFilter,
  Task,
  TasksSummary,
  UpdateTaskInput,
} from "./types.js";

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

export class TaskStore {
  private tasks = new Map<string, Task>();

  list(filter: ListTasksFilter = {}): Task[] {
    let filtered = [...this.tasks.values()];
    if (filter.status) filtered = filtered.filter((t) => t.status === filter.status);
    if (filter.prioridade) filtered = filtered.filter((t) => t.prioridade === filter.prioridade);
    if (filter.q) {
      const termo = normalizar(filter.q);
      filtered = filtered.filter(
        (t) => normalizar(t.titulo).includes(termo) || normalizar(t.descricao).includes(termo),
      );
    }
    return filtered.sort((a, b) => a.criadaEm.localeCompare(b.criadaEm));
  }

  summary(): TasksSummary {
    const resumo: TasksSummary = {
      total: this.tasks.size,
      porStatus: { pendente: 0, em_andamento: 0, concluida: 0 },
      porPrioridade: { baixa: 0, media: 0, alta: 0 },
    };
    for (const task of this.tasks.values()) {
      resumo.porStatus[task.status] += 1;
      resumo.porPrioridade[task.prioridade] += 1;
    }
    return resumo;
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
