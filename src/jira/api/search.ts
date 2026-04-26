import type { AxiosInstance } from 'axios';
import type { JiraSearchResult } from '../types.js';

export async function searchIssues(
  client: AxiosInstance,
  jql: string,
  fields?: string[],
  startAt = 0,
  maxResults = 20,
): Promise<JiraSearchResult> {
  const res = await client.post<JiraSearchResult>('/issue/search', {
    jql,
    startAt,
    maxResults,
    fields: fields ?? [
      'summary',
      'status',
      'priority',
      'assignee',
      'issuetype',
      'labels',
      'created',
      'updated',
    ],
  });
  return res.data;
}
