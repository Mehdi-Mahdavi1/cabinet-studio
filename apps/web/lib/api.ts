import { api } from './site';

export type Project = {
  id: string;
  slug: string;
  title: string;
  description: string;
  city: string | null;
  layout: string | null;
  material: string | null;
  image: { url: string; width: number; height: number };
  createdAt: string;
};

export type VisualizationStatus = 'queued' | 'processing' | 'done' | 'failed';

export type Visualization = {
  id: string;
  status: VisualizationStatus;
  style: string;
  finish: string;
  handle: string;
  kitchenUrl: string;
  resultUrl: string | null;
  error: string | null;
  createdAt: string;
};

export type AdminVisualization = Visualization & {
  notes: string | null;
  contactName: string | null;
  contactPhone: string | null;
  source: 'customer' | 'admin';
};

/** Server-side fetch of public data. Never throws: pages should still render if the API is down. */
export async function getProjects(): Promise<Project[]> {
  try {
    const res = await fetch(`${api.server}/api/projects`, { next: { revalidate: 300 } });
    if (!res.ok) return [];
    return res.json();
  } catch {
    return [];
  }
}

export async function getProject(slug: string): Promise<Project | null> {
  try {
    const res = await fetch(`${api.server}/api/projects/${encodeURIComponent(slug)}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}
