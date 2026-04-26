import type { AxiosInstance } from 'axios';
import type { JiraBoard, JiraSprint, JiraBoardSearchResult, JiraSprintSearchResult } from '../types.js';

export async function getBoards(
  client: AxiosInstance,
  projectKey?: string,
  maxResults = 10,
): Promise<JiraBoardSearchResult> {
  const params: Record<string, unknown> = { maxResults };
  if (projectKey) params['projectKeyOrId'] = projectKey;

  const res = await client.get<JiraBoardSearchResult>('/board', { params });
  return res.data;
}

export async function getBoard(client: AxiosInstance, boardId: number): Promise<JiraBoard> {
  const res = await client.get<JiraBoard>(`/board/${boardId}`);
  return res.data;
}

export async function getSprints(
  client: AxiosInstance,
  boardId: number,
  state?: 'active' | 'closed' | 'future',
): Promise<JiraSprintSearchResult> {
  const params: Record<string, unknown> = {};
  if (state) params['state'] = state;

  const res = await client.get<JiraSprintSearchResult>(`/board/${boardId}/sprint`, { params });
  return res.data;
}

export async function moveIssuesToSprint(
  client: AxiosInstance,
  sprintId: number,
  issueKeys: string[],
): Promise<void> {
  await client.post(`/sprint/${sprintId}/issue`, { issues: issueKeys });
}
