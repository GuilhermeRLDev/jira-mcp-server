import type { AxiosInstance } from 'axios';
import type { JiraProject, JiraProjectSearchResult } from '../types.js';

export async function listProjects(
  client: AxiosInstance,
  query?: string,
  maxResults = 20,
): Promise<JiraProjectSearchResult> {
  const params: Record<string, unknown> = { maxResults };
  if (query) params['query'] = query;

  const res = await client.get<JiraProjectSearchResult>('/project/search', { params });
  return res.data;
}

export async function getProject(
  client: AxiosInstance,
  projectKey: string,
): Promise<JiraProject> {
  const res = await client.get<JiraProject>(`/project/${projectKey}`);
  return res.data;
}
