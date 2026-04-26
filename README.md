# jira-mcp-server

An open-source [Model Context Protocol (MCP)](https://modelcontextprotocol.io) server for [Jira Cloud REST v3](https://developer.atlassian.com/cloud/jira/platform/rest/v3/intro/). Exposes 17 tools covering the full development workflow — create issues, manage status, add comments, handle sprints, and more.

Designed to run on **OpenShift** (non-root container, arbitrary UID support).

---

## Features

| Tool | Description |
|---|---|
| `create_issue` | Create Story, Bug, Task, Epic, Sub-task, or custom type |
| `get_issue` | Get full issue details |
| `update_issue` | Update summary, description, priority, labels, story points |
| `transition_issue` | Move issue to a new status |
| `list_transitions` | List available status transitions (get IDs for `transition_issue`) |
| `add_comment` | Add a comment to an issue |
| `list_comments` | List comments on an issue |
| `search_issues` | Search using JQL |
| `list_projects` | List accessible Jira projects |
| `assign_issue` | Assign or unassign an issue |
| `link_issues` | Link two issues (blocks, relates to, etc.) |
| `get_link_types` | List available issue link types |
| `get_boards` | List Jira Software boards |
| `get_sprints` | List sprints for a board |
| `move_to_sprint` | Move issues into a sprint |
| `find_users` | Search users by name/email (resolve accountIds) |
| `get_myself` | Get the authenticated service account profile |

---

## Prerequisites

- Node.js 20+
- A Jira Cloud account with an [API token](https://id.atlassian.com/manage-profile/security/api-tokens)

---

## Quick Start

```bash
git clone https://github.com/your-org/jira-mcp-server.git
cd jira-mcp-server
npm install
npm run build

# Set required environment variables
export JIRA_BASE_URL=https://yourorg.atlassian.net
export JIRA_EMAIL=your@email.com
export JIRA_API_TOKEN=your_api_token

node dist/index.js
# → Jira MCP Server listening on port 8080
```

Verify health:
```bash
curl http://localhost:8080/health
# {"status":"ok","sessions":0}
```

Test with the MCP Inspector:
```bash
npx @modelcontextprotocol/inspector --url http://localhost:8080/sse
```

---

## Environment Variables

| Variable | Required | Default | Description |
|---|---|---|---|
| `JIRA_BASE_URL` | Yes | — | e.g. `https://yourorg.atlassian.net` |
| `JIRA_EMAIL` | Yes | — | Service account email |
| `JIRA_API_TOKEN` | Yes | — | API token from Atlassian account settings |
| `PORT` | No | `8080` | HTTP port |
| `JIRA_PROJECT_KEY` | No | — | Default project key for `create_issue` |
| `LOG_LEVEL` | No | `info` | `debug` / `info` / `error` |

---

## MCP Client Configuration

### Claude Desktop / claude.ai

```json
{
  "mcpServers": {
    "jira": {
      "url": "https://jira-mcp.apps.your-cluster.example.com/sse"
    }
  }
}
```

### Using SSE transport locally

Connect any MCP client to `http://localhost:8080/sse`.

---

## Development

```bash
npm run dev        # tsx watch mode
npm run typecheck  # strict TypeScript check
npm run build      # production bundle via tsup
```

---

## OpenShift Deployment

### Using Helm (recommended)

**Prerequisites:** `helm` v3+, `docker` (or `podman`), and access to an OpenShift / Kubernetes cluster.

#### 1. Build and push the image

> **Note — cross-platform builds.** If you're building on Apple Silicon (ARM64) for a Linux AMD64 cluster, add `--platform linux/amd64` to avoid an "Exec format error" at runtime.

```bash
docker buildx build --platform linux/amd64 \
  -t quay.io/your-org/jira-mcp-server:1.0.0 \
  --push .
```

#### 2. (Optional) Preview the manifests before applying

```bash
helm template jira-mcp ./chart \
  --namespace your-namespace \
  --set image.repository=quay.io/your-org/jira-mcp-server \
  --set jira.baseUrl=https://yourorg.atlassian.net \
  --set jira.email=bot@yourorg.com \
  --set jira.apiToken=your_api_token_here
```

#### 3. Install the chart

```bash
helm install jira-mcp ./chart \
  --namespace your-namespace \
  --create-namespace \
  --set image.repository=quay.io/your-org/jira-mcp-server \
  --set jira.baseUrl=https://yourorg.atlassian.net \
  --set jira.email=bot@yourorg.com \
  --set jira.apiToken=your_api_token_here
```

> **Tip — keep the token out of shell history.** Create a `values.secret.yaml` (git-ignored) and pass it with `-f`:
> ```yaml
> jira:
>   apiToken: your_api_token_here
> ```
> ```bash
> helm install jira-mcp ./chart -f values.secret.yaml \
>   --namespace your-namespace --create-namespace \
>   --set image.repository=quay.io/your-org/jira-mcp-server \
>   --set jira.baseUrl=https://yourorg.atlassian.net \
>   --set jira.email=bot@yourorg.com
> ```

#### 4. Verify the installation

```bash
helm status jira-mcp --namespace your-namespace
kubectl get pods,svc,route -n your-namespace -l app.kubernetes.io/instance=jira-mcp
```

The pod should reach `Running` and the Route (if enabled) will show the external hostname:

```bash
kubectl get route -n your-namespace -o jsonpath='{.items[0].spec.host}'
```

#### Using an existing Secret (Vault, Sealed Secrets, etc.)

If you inject the token via an external secret manager, skip `jira.apiToken` and point to the existing secret instead:

```bash
helm install jira-mcp ./chart \
  --namespace your-namespace \
  --create-namespace \
  --set image.repository=quay.io/your-org/jira-mcp-server \
  --set jira.baseUrl=https://yourorg.atlassian.net \
  --set jira.email=bot@yourorg.com \
  --set jira.existingSecret=vault-injected-secret \
  --set jira.existingSecretKey=JIRA_API_TOKEN
```

No `Secret` resource will be created by the chart.

#### Upgrade / uninstall

```bash
helm upgrade jira-mcp ./chart --reuse-values --set image.tag=1.1.0
helm uninstall jira-mcp --namespace your-namespace
```

#### Key values

| Value | Default | Description |
|---|---|---|
| `image.repository` | `your-registry/jira-mcp-server` | Image to deploy |
| `image.tag` | chart `appVersion` | Image tag |
| `image.pullPolicy` | `IfNotPresent` | Image pull policy |
| `replicaCount` | `1` | Number of replicas |
| `jira.baseUrl` | `""` | Jira Cloud URL (required) |
| `jira.email` | `""` | Service account email (required) |
| `jira.apiToken` | `""` | API token — creates a Secret |
| `jira.existingSecret` | `""` | Use a pre-existing Secret instead |
| `jira.existingSecretKey` | `JIRA_API_TOKEN` | Key inside the existing Secret |
| `jira.defaultProjectKey` | `""` | Default project for `create_issue` |
| `app.port` | `8080` | HTTP port the server listens on |
| `app.logLevel` | `info` | Log level: `debug` / `info` / `error` |
| `route.enabled` | `true` | Create an OpenShift Route |
| `route.host` | `""` | Custom hostname (auto-assigned if empty) |
| `route.tlsTermination` | `edge` | TLS mode: `edge` / `passthrough` / `reencrypt` |
| `route.insecureEdgeTerminationPolicy` | `Redirect` | HTTP behaviour: `Redirect` / `Allow` / `None` |

See `chart/values.yaml` for the full reference.

---

### Raw manifests (alternative)

```bash
oc apply -f deploy/openshift/configmap.yaml
oc create secret generic jira-mcp-server-secret \
  --from-literal=JIRA_API_TOKEN=your_api_token_here
oc apply -f deploy/openshift/deployment.yaml
oc apply -f deploy/openshift/service.yaml
oc apply -f deploy/openshift/route.yaml
```

---

## Workflow Examples

### Create a story and assign it

```
1. find_users { query: "alice" }           → accountId: "5b10a2..."
2. create_issue {
     projectKey: "PROJ",
     summary: "Add login flow",
     issueType: "Story",
     assigneeAccountId: "5b10a2..."
   }                                        → PROJ-42
```

### Move an issue through statuses

```
1. list_transitions { issueKey: "PROJ-42" } → [{ id: "21", name: "In Progress" }, ...]
2. transition_issue { issueKey: "PROJ-42", transitionId: "21" }
```

### Move issue to active sprint

```
1. get_boards { projectKey: "PROJ" }        → [{ id: 5, name: "PROJ board" }]
2. get_sprints { boardId: 5, state: "active" } → [{ id: 12, name: "Sprint 3" }]
3. move_to_sprint { sprintId: 12, issueKeys: ["PROJ-42"] }
```

---

## License

MIT
