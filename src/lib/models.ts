import "server-only";
import { prisma } from "./db";
import type { Resource } from "./resources";

type Row = Record<string, unknown> & { id: number };
type Delegate = {
  findMany(args?: unknown): Promise<Row[]>;
  findUnique(args: unknown): Promise<Row | null>;
  create(args: unknown): Promise<Row>;
  update(args: unknown): Promise<Row>;
  delete(args: unknown): Promise<Row>;
  count(args?: unknown): Promise<number>;
};

/** Generic access to a content model by name, used by the admin CRUD screens. */
export function model(name: Resource["model"]): Delegate {
  return (prisma as unknown as Record<string, Delegate>)[name];
}
