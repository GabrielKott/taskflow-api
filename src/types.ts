export type TaskStatus = "pendente" | "em_andamento" | "concluida";
export type TaskPriority = "baixa" | "media" | "alta";

export interface Task {
  id: string;
  titulo: string;
  descricao: string;
  status: TaskStatus;
  prioridade: TaskPriority;
  criadaEm: string;
  atualizadaEm: string;
}

export interface CreateTaskInput {
  titulo: string;
  descricao?: string;
  prioridade?: TaskPriority;
}

export interface UpdateTaskInput {
  titulo?: string;
  descricao?: string;
  status?: TaskStatus;
  prioridade?: TaskPriority;
}

export interface ListTasksFilter {
  status?: TaskStatus;
  prioridade?: TaskPriority;
  /** Busca livre no título e na descrição (sem diferenciar maiúsculas nem acentos). */
  q?: string;
}

export interface TasksSummary {
  total: number;
  porStatus: Record<TaskStatus, number>;
  porPrioridade: Record<TaskPriority, number>;
}
