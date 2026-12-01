---
title: Relationship-Based Access Control
date: 2026-11-30
tags: [concept, access-control, rebac]
---

# ReBAC — Relationship-Based Access Control

**Tags:** #access-control #security #relationships #social  
**Related:** [[concept-rbac]], [[concept-abac]], [[concept-dac]], [[concept-mac]]

## Overview

**Relationship-Based Access Control (ReBAC)** determines access based on the **relationships between subjects and objects** rather than roles or attributes.

Common in social networks, collaborative platforms, and document sharing systems where access depends on connections between entities.

## Core Concepts

### 1. Relationships
Connections between entities:
- `owner` — who created/owns the resource
- `member` — who is part of a group/team
- `collaborator` — who is working on the same project
- `follower` — who follows another user
- `friend` — mutual connection between users
- `manager` — hierarchical reporting relationship
- `viewer` — who has been granted viewing access

### 2. Context
Relationships can have context:
- `project-alpha:collaborator` — collaborator on specific project
- `finance-team:member` — member of specific team
- `document-123:editor` — editor of specific document

### 3. Graph Structure
Access decisions are made by traversing relationship graphs:

```
User A ──owner──→ Document X ──shared_with──→ User B
                                    │
                                    └──→ User C
                                    
User B can access Document X because of shared_with relationship
User C can access Document X because of shared_with relationship
User D cannot access (no relationship)
```

## How It Works

```
Access Request: User → Resource → Action
              ↓
    Check Relationship Graph:
    ┌─────────────────────────────┐
    │  User has relationship?     │
    │  with Resource?             │
    │  of required type?          │
    └─────────────────────────────┘
              ↓
    Decision: ALLOW / DENY
```

## Real-World Examples

### Google Drive
```
Owner → Full access
Editor → Can edit
Commenter → Can comment
Viewer → Can view
```

### GitHub
```
Owner → Full repository access
Maintainer → Can merge, manage issues
Contributor → Can push to allowed branches
Reader → Can clone and view
```

### Facebook
```
Friend → See friend's posts
Family → See family-only posts
Public → Anyone can see
Private → Only user can see
```

### Salesforce
```
Owner → Full access to record
Role Hierarchy → Manager sees subordinate records
Sharing Rules → Explicit sharing with users/groups
```

## Advantages

| Pros | Description |
|------|-------------|
| **Flexibility** | Dynamic access based on changing relationships |
| **Intuitive** | Matches real-world collaboration patterns |
| **Scalable** | No role explosion problem |
| **Granular** | Can define fine-grained access per relationship |
| **Social** | Perfect for collaborative platforms |

## Disadvantages

| Cons | Description |
|------|-------------|
| **Complexity** | Graph traversal can be expensive |
| **Performance** | Deep relationship chains slow down decisions |
| **Cascading** | Relationship changes can affect many users |
| **Debugging** | Hard to trace access through complex graphs |
| **Consistency** | Maintaining relationship data is challenging |

## Implementation Patterns

### Token-Based ReBAC
Include relationships in JWT tokens:

```json
{
  "sub": "user-123",
  "relationships": {
    "project-alpha": ["owner", "collaborator"],
    "finance-team": ["member"],
    "document-456": ["editor"]
  }
}
```

### Database Query Pattern
```sql
-- Check if user has access to document
SELECT EXISTS (
  SELECT 1 FROM relationships
  WHERE subject_id = $1
    AND object_id = $2
    AND relationship_type IN ('owner', 'editor', 'viewer')
)
```

### Zanzibar-Style (Google)
```
User → object:permission → Object
```

## Relationship Types Matrix

| Relationship | Description | Typical Access |
|-------------|-------------|----------------|
| `owner` | Created/owns resource | Full control |
| `admin` | Administrative role | Near-full control |
| `editor` | Can modify content | Read + Write |
| `commenter` | Can add comments | Read + Comment |
| `viewer` | Can view only | Read only |
| `collaborator` | Working together | Varies by context |
| `member` | Part of group | Group-based access |
| `follower` | Following user | Limited access |
| `friend` | Mutual connection | Social access |

## Integration with Other Models

### ReBAC + RBAC
```
Role determines baseline access:
  Manager → can view all team documents
  
Relationships grant additional access:
  Document shared with → can edit specific docs
```

### ReBAC + ABAC
```
Relationship grants baseline:
  Owner → can manage document
  
Attributes refine access:
  IF time is business_hours AND device is corporate
  THEN allow external sharing
```

### ReBAC + MAC
```
Security label sets upper bound:
  Top Secret → only clearance-5 users
  
Relationships determine within bounds:
  Owner → full access within clearance level
```

## Implementation in Our Sandbox

Keycloak supports ReBAC through:
- **Groups** — user group memberships
- **Organization feature** — organizational relationships
- **Custom attributes** — store relationship data in user profiles
- **Client scopes** — map relationships to token claims

```json
// Example Keycloak user with relationships
{
  "username": "ivan@example.com",
  "groups": ["finance-team", "project-alpha"],
  "attributes": {
    "owned_documents": ["doc-1", "doc-2"],
    "collaborating_projects": ["proj-a", "proj-b"]
  }
}
```

## Best Practices

1. **Limit relationship depth** — avoid deep traversal chains
2. **Cache relationships** — store in fast lookup (Redis)
3. **Use indexes** — optimize relationship queries
4. **Audit relationships** — track who shares with whom
5. **Set expiration** — relationships can be time-limited
6. **Combine with RBAC** — use roles for baseline, relationships for extras

## References

- [Google Zanzibar: Google's Consistent, Global Access Control System](https://research.google/pubs/google-zanzibars-google-access-control-system/)
- [AWS IAM Access Analyzer](https://docs.aws.amazon.com/IAM/latest/UserGuide/access-analyzer.html)
- [GitHub Fine-grained Personal Access Tokens](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/creating-a-personal-access-token)
