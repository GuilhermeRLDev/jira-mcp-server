import type { AxiosInstance } from 'axios';
import type { JiraUser } from '../types.js';

export async function findUsers(
  client: AxiosInstance,
  query: string,
  maxResults = 10,
): Promise<JiraUser[]> {
  const res = await client.get<JiraUser[]>('/user/search', {
    params: { query, maxResults },
  });
  return res.data;
}

export async function getMyself(client: AxiosInstance): Promise<JiraUser> {
  const res = await client.get<JiraUser>('/myself');
  return res.data;
}
