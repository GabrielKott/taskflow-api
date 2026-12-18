import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { TaskStore } from "./store.js";
import type { CreateTaskInput, TaskPriority, TaskStatus, UpdateTaskInput } from "./types.js";

const STATUS_VALIDOS: TaskStatus[] = ["pendente", "em_andamento", "concluida"];
const PRIORIDADES_VALIDAS: TaskPriority[] = ["baixa", "media", "alta"];

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(payload);
}

async function readJson(req: IncomingMessage): Promise<Record<string, unknown>> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  if (chunks.length === 0) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf-8")) as Record<string, unknown>;
}

function validarCreate(body: Record<string, unknown>): CreateTaskInput | string {
  if (typeof body.titulo !== "string" || body.titulo.trim() === "") {
    return "campo 'titulo' é obrigatório";
  }
  if (body.prioridade !== undefined && !PRIORIDADES_VALIDAS.includes(body.prioridade as TaskPriority)) {
    return "campo 'prioridade' deve ser baixa, media ou alta";
  }
  return {
    titulo: body.titulo,
    descricao: typeof body.descricao === "string" ? body.descricao : undefined,
    prioridade: body.prioridade as TaskPriority | undefined,
  };
}

function validarUpdate(body: Record<string, unknown>): UpdateTaskInput | string {
  if (body.status !== undefined && !STATUS_VALIDOS.includes(body.status as TaskStatus)) {
    return "campo 'status' deve ser pendente, em_andamento ou concluida";
  }
  if (body.prioridade !== undefined && !PRIORIDADES_VALIDAS.includes(body.prioridade as TaskPriority)) {
    return "campo 'prioridade' deve ser baixa, media ou alta";
  }
  if (body.titulo !== undefined && (typeof body.titulo !== "string" || body.titulo.trim() === "")) {
    return "campo 'titulo' não pode ser vazio";
  }
  return {
    titulo: body.titulo as string | undefined,
    descricao: body.descricao as string | undefined,
    status: body.status as TaskStatus | undefined,
    prioridade: body.prioridade as TaskPriority | undefined,
  };
}

export function createApp(store = new TaskStore()) {
  return createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", "http://localhost");
    const partes = url.pathname.split("/").filter(Boolean);

    try {
      if (url.pathname === "/saude" && req.method === "GET") {
        return sendJson(res, 200, { status: "ok" });
      }

      if (partes[0] !== "tarefas") {
        return sendJson(res, 404, { erro: "rota não encontrada" });
      }

      if (partes.length === 1 && req.method === "GET") {
        const status = url.searchParams.get("status") as TaskStatus | null;
        if (status && !STATUS_VALIDOS.includes(status)) {
          return sendJson(res, 400, { erro: "status inválido" });
        }
        const prioridade = url.searchParams.get("prioridade") as TaskPriority | null;
        if (prioridade && !PRIORIDADES_VALIDAS.includes(prioridade)) {
          return sendJson(res, 400, { erro: "prioridade inválida" });
        }
        const q = url.searchParams.get("q")?.trim() || undefined;
        return sendJson(res, 200, {
          tarefas: store.list({
            status: status ?? undefined,
            prioridade: prioridade ?? undefined,
            q,
          }),
        });
      }

      if (partes.length === 2 && partes[1] === "resumo" && req.method === "GET") {
        return sendJson(res, 200, store.summary());
      }

      if (partes.length === 1 && req.method === "POST") {
        const input = validarCreate(await readJson(req));
        if (typeof input === "string") return sendJson(res, 400, { erro: input });
        return sendJson(res, 201, store.create(input));
      }

      const id = partes[1];
      if (!id) return sendJson(res, 404, { erro: "rota não encontrada" });

      if (req.method === "GET") {
        const task = store.get(id);
        if (!task) return sendJson(res, 404, { erro: "tarefa não encontrada" });
        return sendJson(res, 200, task);
      }

      if (req.method === "PATCH") {
        const input = validarUpdate(await readJson(req));
        if (typeof input === "string") return sendJson(res, 400, { erro: input });
        const task = store.update(id, input);
        if (!task) return sendJson(res, 404, { erro: "tarefa não encontrada" });
        return sendJson(res, 200, task);
      }

      if (req.method === "DELETE") {
        if (!store.remove(id)) return sendJson(res, 404, { erro: "tarefa não encontrada" });
        res.writeHead(204);
        return res.end();
      }

      return sendJson(res, 405, { erro: "método não permitido" });
    } catch {
      return sendJson(res, 400, { erro: "corpo da requisição inválido" });
    }
  });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 3000);
  createApp().listen(port, () => {
    console.log(`TaskFlow API ouvindo em http://localhost:${port}`);
  });
}
