export interface AdfTextNode {
  type: 'text';
  text: string;
  marks?: Array<{ type: string }>;
}

export interface AdfNode {
  type: string;
  content?: AdfNode[];
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{ type: string }>;
}

export interface AdfDocument {
  version: 1;
  type: 'doc';
  content: AdfNode[];
}

export interface JiraUser {
  accountId: string;
  displayName: string;
  emailAddress?: string;
  active: boolean;
  avatarUrls?: Record<string, string>;
}

export interface JiraStatus {
  id: string;
  name: string;
  statusCategory: {
    id: number;
    key: string;
    name: string;
  };
}

export interface JiraPriority {
  id: string;
  name: string;
}

export interface JiraIssueType {
  id: string;
  name: string;
  subtask: boolean;
}

export interface JiraComment {
  id: string;
  author: JiraUser;
  body: AdfDocument;
  created: string;
  updated: string;
}

export interface JiraIssueFields {
  summary: string;
  description: AdfDocument | null;
  status: JiraStatus;
  priority: JiraPriority | null;
  assignee: JiraUser | null;
  reporter: JiraUser | null;
  issuetype: JiraIssueType;
  labels: string[];
  created: string;
  updated: string;
  comment: {
    comments: JiraComment[];
    total: number;
  };
  parent?: { id: string; key: string; fields?: { summary: string } };
  customfield_10014?: string | null;
  customfield_10016?: number | null;
  customfield_10020?: JiraSprint | null;
}

export interface JiraIssue {
  id: string;
  key: string;
  self: string;
  fields: JiraIssueFields;
}

export interface JiraTransition {
  id: string;
  name: string;
  to: JiraStatus;
  hasScreen: boolean;
  isAvailable: boolean;
}

export interface JiraProject {
  id: string;
  key: string;
  name: string;
  projectTypeKey: string;
  isPrivate: boolean;
  self: string;
  avatarUrls?: Record<string, string>;
}

export interface JiraSprint {
  id: number;
  name: string;
  state: 'active' | 'closed' | 'future';
  startDate?: string;
  endDate?: string;
  boardId?: number;
  goal?: string;
}

export interface JiraBoard {
  id: number;
  name: string;
  type: 'scrum' | 'kanban';
  self: string;
  location?: {
    projectId: number;
    projectKey: string;
    projectName: string;
  };
}

export interface JiraIssueLinkType {
  id: string;
  name: string;
  inward: string;
  outward: string;
}

export interface JiraSearchResult {
  startAt: number;
  maxResults: number;
  total: number;
  issues: JiraIssue[];
}

export interface JiraProjectSearchResult {
  startAt: number;
  maxResults: number;
  total: number;
  values: JiraProject[];
}

export interface JiraBoardSearchResult {
  startAt: number;
  maxResults: number;
  total: number;
  values: JiraBoard[];
}

export interface JiraSprintSearchResult {
  startAt: number;
  maxResults: number;
  total: number;
  values: JiraSprint[];
}

export interface CreateIssueResponse {
  id: string;
  key: string;
  self: string;
}
