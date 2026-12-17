import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { createApp } from "../src/server.js";

const server = createApp();
let base = "";

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});

after(() => server.close());

async function json(path: string, init?: RequestInit) {
  const res = await fetch(base + path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  const body = res.status === 204 ? null : await res.json();
  return { status: res.status, body };
}

test("GET /saude responde ok", async () => {
  const { status, body } = await json("/saude");
  assert.equal(status, 200);
  assert.equal(body.status, "ok");
});

test("cria, lê, atualiza e apaga uma tarefa", async () => {
  const criada = await json("/tarefas", {
    method: "POST",
    body: JSON.stringify({ titulo: "Estudar TypeScript", prioridade: "alta" }),
  });
  assert.equal(criada.status, 201);
  assert.equal(criada.body.status, "pendente");
  assert.equal(criada.body.prioridade, "alta");

  const lida = await json(`/tarefas/${criada.body.id}`);
  assert.equal(lida.status, 200);
  assert.equal(lida.body.titulo, "Estudar TypeScript");

  const atualizada = await json(`/tarefas/${criada.body.id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: "concluida" }),
  });
  assert.equal(atualizada.status, 200);
  assert.equal(atualizada.body.status, "concluida");

  const apagada = await json(`/tarefas/${criada.body.id}`, { method: "DELETE" });
  assert.equal(apagada.status, 204);

  const sumiu = await json(`/tarefas/${criada.body.id}`);
  assert.equal(sumiu.status, 404);
});

test("rejeita tarefa sem título", async () => {
  const { status } = await json("/tarefas", { method: "POST", body: JSON.stringify({}) });
  assert.equal(status, 400);
});

test("filtra tarefas por status", async () => {
  await json("/tarefas", { method: "POST", body: JSON.stringify({ titulo: "Tarefa A" }) });
  const { status, body } = await json("/tarefas?status=pendente");
  assert.equal(status, 200);
  assert.ok(body.tarefas.length >= 1);
  assert.ok(body.tarefas.every((t: { status: string }) => t.status === "pendente"));
});
