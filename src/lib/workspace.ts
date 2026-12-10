import { createContext, useContext, useSyncExternalStore } from 'react';
import { UserProfile } from '../types';

type Resource = { value: unknown; revision: number };
export type Session = { user: UserProfile | null; resources: Record<string, Resource> };

export async function api<T>(path: string, method = 'GET', body?: unknown, workspaceId?: string): Promise<T> {
  const headers = new Headers();
  if (body !== undefined) headers.set('Content-Type', 'application/json');
  if (workspaceId) headers.set('X-Workspace-Id', workspaceId);
  const response = await fetch('/api' + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const data = await response.json().catch(() => null);
  if (!response.ok || !data) throw new Error(data?.error || 'Could not connect to Daymark. Try again.');
  return data as T;
}

export class Workspace {
  private resources: Record<string, Resource>;
  private pending = new Map<string, unknown>();
  private listeners = new Set<() => void>();
  private running?: Promise<void>;
  status = '';
  constructor(readonly id: string, resources: Session['resources']) {
    this.resources = { ...resources };
  }
  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  private emit() { this.listeners.forEach((listener) => listener()); }
  get<T>(key: string, fallback: T): T {
    return (this.pending.has(key) ? this.pending.get(key) : this.resources[key]?.value ?? fallback) as T;
  }
  set<T>(key: string, value: T) {
    this.pending.set(key, value);
    this.emit();
    if (!this.running && !this.status) void this.flush().catch(() => {});
  }
  flush = async (): Promise<void> => {
    if (this.running) return this.running;
    this.running = (async () => {
      this.status = '';
      this.emit();
      while (this.pending.size) {
        const [key, value] = this.pending.entries().next().value!;
        const { revision } = await api<{ revision: number }>(`/workspace/${key}`, 'PUT', {
          value, revision: this.resources[key]?.revision ?? 0,
        }, this.id);
        this.resources[key] = { value, revision };
        if (this.pending.get(key) === value) this.pending.delete(key);
        this.emit();
      }
    })();
    try { await this.running; }
    catch (error) {
      this.status = error instanceof Error ? error.message : 'Could not save changes.';
      this.emit();
      throw error;
    } finally { this.running = undefined; }
  };
  get saveState() { return this.status || (this.pending.size ? 'Saving…' : 'All changes saved'); }
  export() {
    return Object.fromEntries([...new Set([...Object.keys(this.resources), ...this.pending.keys()])].map((key) => [key, this.get(key, null)]));
  }
}

const anonymous = new Workspace('', {});
export const WorkspaceContext = createContext(anonymous);
export const useWorkspace = () => useContext(WorkspaceContext);
export function useWorkspaceValue<T>(key: string, fallback: T) {
  const store = useWorkspace();
  const value = useSyncExternalStore(store.subscribe, () => store.get(key, fallback));
  const setValue = (next: T | ((current: T) => T)) => {
    store.set(key, typeof next === 'function' ? (next as (current: T) => T)(store.get(key, fallback)) : next);
  };
  return [value, setValue] as const;
}
