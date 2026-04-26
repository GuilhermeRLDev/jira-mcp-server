import type { AxiosInstance } from 'axios';
import type {
  JiraIssue,
  JiraTransition,
  JiraIssueLinkType,
  CreateIssueResponse,
} from '../types.js';
import { textToAdf } from '../adf.js';

export interface CreateIssueParams {
  projectKey: string;
  summary: string;
  issueType: string;
  description?: string;
  priority?: string;
  assigneeAccountId?: string;
  labels?: string[];
  parentIssueKey?: string;
  storyPoints?: number;
}

export interface UpdateIssueParams {
  summary?: string;
  description?: string;
  priority?: string;
  assigneeAccountId?: string | null;
  labels?: string[];
  storyPoints?: number;
  customFields?: Record<string, unknown>;
}

export async function createIssue(
  client: AxiosInstance,
  params: CreateIssueParams,
): Promise<CreateIssueResponse> {
  const fields: Record<string, unknown> = {
    project: { key: params.projectKey },
    summary: params.summary,
    issuetype: { name: params.issueType },
  };

  if (params.description) {
    fields['description'] = textToAdf(params.description);
  }
  if (params.priority) {
    fields['priority'] = { name: params.priority };
  }
  if (params.assigneeAccountId) {
    fields['assignee'] = { accountId: params.assigneeAccountId };
  }
  if (params.labels?.length) {
    fields['labels'] = params.labels;
  }
  if (params.parentIssueKey) {
    fields['parent'] = { key: params.parentIssueKey };
  }
  if (params.storyPoints !== undefined) {
    fields['customfield_10016'] = params.storyPoints;
  }

  const res = await client.post<CreateIssueResponse>('/issue', { fields });
  return res.data;
}

export async function getIssue(
  client: AxiosInstance,
  issueKey: string,
  fields?: string[],
): Promise<JiraIssue> {
  const params: Record<string, string> = {};
  if (fields?.length) {
    params['fields'] = fields.join(',');
  }
  const res = await client.get<JiraIssue>(`/issue/${issueKey}`, { params });
  return res.data;
}

export async function updateIssue(
  client: AxiosInstance,
  issueKey: string,
  params: UpdateIssueParams,
): Promise<void> {
  const fields: Record<string, unknown> = {};

  if (params.summary !== undefined) fields['summary'] = params.summary;
  if (params.description !== undefined) fields['description'] = textToAdf(params.description);
  if (params.priority !== undefined) fields['priority'] = { name: params.priority };
  if (params.labels !== undefined) fields['labels'] = params.labels;
  if (params.storyPoints !== undefined) fields['customfield_10016'] = params.storyPoints;
  if (params.assigneeAccountId !== undefined) {
    fields['assignee'] = params.assigneeAccountId ? { accountId: params.assigneeAccountId } : null;
  }
  if (params.customFields) {
    Object.assign(fields, params.customFields);
  }

  await client.put(`/issue/${issueKey}`, { fields });
}

export async function assignIssue(
  client: AxiosInstance,
  issueKey: string,
  accountId: string | null,
): Promise<void> {
  await client.put(`/issue/${issueKey}/assignee`, { accountId });
}

export async function getTransitions(
  client: AxiosInstance,
  issueKey: string,
): Promise<JiraTransition[]> {
  const res = await client.get<{ transitions: JiraTransition[] }>(
    `/issue/${issueKey}/transitions`,
  );
  return res.data.transitions;
}

export async function transitionIssue(
  client: AxiosInstance,
  issueKey: string,
  transitionId: string,
  comment?: string,
): Promise<void> {
  const body: Record<string, unknown> = {
    transition: { id: transitionId },
  };
  if (comment) {
    body['update'] = {
      comment: [{ add: { body: textToAdf(comment) } }],
    };
  }
  await client.post(`/issue/${issueKey}/transitions`, body);
}

export async function linkIssues(
  client: AxiosInstance,
  outwardIssueKey: string,
  inwardIssueKey: string,
  linkTypeId: string,
  comment?: string,
): Promise<void> {
  const body: Record<string, unknown> = {
    type: { id: linkTypeId },
    outwardIssue: { key: outwardIssueKey },
    inwardIssue: { key: inwardIssueKey },
  };
  if (comment) {
    body['comment'] = { body: textToAdf(comment) };
  }
  await client.post('/issueLink', body);
}

export async function getIssueLinkTypes(client: AxiosInstance): Promise<JiraIssueLinkType[]> {
  const res = await client.get<{ issueLinkTypes: JiraIssueLinkType[] }>('/issueLinkType');
  return res.data.issueLinkTypes;
}
