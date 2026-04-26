import type { AxiosInstance } from 'axios';
import type { ZodRawShape } from 'zod';

import * as createIssue from './create-issue.js';
import * as getIssue from './get-issue.js';
import * as updateIssue from './update-issue.js';
import * as transitionIssue from './transition-issue.js';
import * as listTransitions from './list-transitions.js';
import * as addComment from './add-comment.js';
import * as listComments from './list-comments.js';
import * as searchIssues from './search-issues.js';
import * as listProjects from './list-projects.js';
import * as assignIssue from './assign-issue.js';
import * as linkIssues from './link-issues.js';
import * as getLinkTypes from './get-link-types.js';
import * as getBoards from './get-boards.js';
import * as getSprints from './get-sprints.js';
import * as moveToSprint from './move-to-sprint.js';
import * as findUsers from './find-users.js';
import * as getMyself from './get-myself.js';

export interface ToolDefinition {
  name: string;
  description: string;
  inputSchema: ZodRawShape;
  handler: (
    args: unknown,
    clients: { core: AxiosInstance; agile: AxiosInstance },
  ) => Promise<{ content: Array<{ type: 'text'; text: string }>; isError?: boolean }>;
}

export const allTools: ToolDefinition[] = [
  createIssue,
  getIssue,
  updateIssue,
  transitionIssue,
  listTransitions,
  addComment,
  listComments,
  searchIssues,
  listProjects,
  assignIssue,
  linkIssues,
  getLinkTypes,
  getBoards,
  getSprints,
  moveToSprint,
  findUsers,
  getMyself,
];
