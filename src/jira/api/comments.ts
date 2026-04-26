import type { AxiosInstance } from 'axios';
import type { JiraComment } from '../types.js';
import { textToAdf } from '../adf.js';

export async function addComment(
  client: AxiosInstance,
  issueKey: string,
  body: string,
): Promise<JiraComment> {
  const res = await client.post<JiraComment>(`/issue/${issueKey}/comment`, {
    body: textToAdf(body),
  });
  return res.data;
}

export async function listComments(
  client: AxiosInstance,
  issueKey: string,
  startAt = 0,
  maxResults = 20,
): Promise<{ comments: JiraComment[]; total: number }> {
  const res = await client.get<{ comments: JiraComment[]; total: number }>(
    `/issue/${issueKey}/comment`,
    { params: { startAt, maxResults, orderBy: 'created' } },
  );
  return res.data;
}
