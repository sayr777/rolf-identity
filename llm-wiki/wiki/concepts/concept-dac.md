---
title: Discretionary Access Control
date: 2026-11-30
tags: [concept, access-control, dac]
---

# DAC — Discretionary Access Control

**Tags:** #access-control #security #ownership #permissions  
**Related:** [[concept-rbac]], [[concept-abac]], [[concept-rebac]], [[concept-mac]]

## Overview

**Discretionary Access Control (DAC)** is an access control model where the **resource owner** decides who can access their resources and what permissions to grant.

The owner has full discretion over access — they can grant, modify, or revoke permissions at any time.

## Core Concepts

### 1. Ownership
Each resource has a designated owner who controls access:
- File owner (Unix/Linux `chown`)
- Document creator (Google Docs, Notion)
- Database row creator
- API endpoint creator

### 2. Owner Discretion
Owner can:
- Grant access to specific users
- Modify existing permissions
- Revoke access completely
- Delegate permissions to others

### 3. Access Control Lists (ACLs)
Each resource maintains a list of users and their permissions:

```
File: project-report.xlsx
Owner: ivan@example.com
ACL:
  - ivan@example.com: read, write, delete, share
  - maria@example.com: read, write
  - alex@example.com: read
  - team@example.com: read
```

## How It Works

```
Resource Creation:
  User creates resource → becomes owner

Owner Grants Access:
  Owner → selects user → chooses permissions → grants

Access Check:
  Request → check ACL → if user in list → allow/deny

Owner Revokes Access:
  Owner → removes user from ACL → access denied
```

## Real-World Examples

### Unix/Linux File System
```bash
# Check permissions
ls -l project.txt
# -rw-r--r-- 1 ivan staff 4096 Jan 1 12:00 project.txt
# Owner (ivan): read+write
# Group (staff): read
# Others: read

# Change ownership
chown maria:project group-report.txt

# Change permissions
chmod 640 confidential.txt
# Owner: rw-, Group: r--, Others: ---
```

### Windows File System
```
File: budget.xlsx
Owner: Ivan
Permissions:
  Ivan: Full Control
  Maria: Modify
  Team: Read & Execute
  Everyone: Special
```

### Google Drive
```
Document: Q4-Report.docx
Owner: Ivan
Sharing:
  Ivan: Editor
  Maria: Editor
  Team: Commenter
  Public: Restricted
```

### GitHub Repositories
```
Repo: my-project
Owner: ivan-github
Collaborators:
  ivan: Admin
  maria: Write
  alex: Read
```

## Advantages

| Pros | Description |
|------|-------------|
| **Flexibility** | Owners can grant access quickly |
| **Simplicity** | Easy to understand — owner decides |
| **Decentralized** | No central authority needed |
| **User Empowerment** | Users control their own resources |
| **Granular** | Per-user permissions possible |

## Disadvantages

| Cons | Description |
|------|-------------|
| **No Enforcement** | Owners can grant excessive permissions |
| **Scalability** | Hard to manage in large organizations |
| **Security Risk** | Owners may not understand security implications |
| **Audit Difficulty** | Hard to track all permission changes |
| **No Consistency** | Each owner makes different decisions |
| **Privilege Creep** | Permissions accumulate over time |

## DAC vs Other Models

| Aspect | DAC | RBAC | ABAC | MAC |
|--------|-----|------|------|-----|
| **Who decides** | Resource owner | Admin/Policy | Policy engine | Security admin |
| **Flexibility** | High | Medium | Very High | Low |
| **Security** | Low | Medium | High | Very High |
| **Complexity** | Low | Medium | High | Very High |
| **Scalability** | Poor | Good | Excellent | Poor |
| **Use case** | Personal files | Enterprise | Cloud | Military |

## Security Concerns

### 1. Privilege Escalation
Users can be granted more permissions than needed:
```
User needs: read document
Gets: read, write, delete, share
```

### 2. Permission Inheritance Issues
Permissions can cascade unexpectedly:
```
Folder has: Everyone = Read
File inherits: Everyone = Read (even if owner wants private)
```

### 3. Orphaned Resources
When owner leaves, resources may become inaccessible:
```
Employee leaves company → their files have no owner → no one can access
```

### 4. Audit Complexity
Tracking all permission changes is difficult:
```
1000 users × 100 files = 100,000 ACL entries to audit
```

## Best Practices

1. **Regular audits** — review permissions periodically
2. **Principle of least privilege** — grant minimum necessary access
3. **Automated provisioning** — use SCIM or similar
4. **Owner training** — educate users on security
5. **Re-ownership policies** — auto-assign owners when users leave
6. **Combine with RBAC** — use DAC for personal, RBAC for organizational

## Implementation in Our Sandbox

Keycloak supports DAC-like patterns through:
- **Client Scopes** — owners can define custom claims
- **User Attributes** — store ownership information
- **Authorization Services** — fine-grained permissions
- **Event Listeners** — track permission changes

```json
// Example DAC in Keycloak
{
  "user": "ivan@example.com",
  "owned_resources": {
    "documents": ["doc-1", "doc-2"],
    "projects": ["proj-a"]
  },
  "granted_access": {
    "doc-1": {
      "maria@example.com": ["read", "write"]
    }
  }
}
```

## References

- [NIST DAC Overview](https://csrc.nist.gov/glossary/term/discretionary_access_control)
- [Unix Permissions Guide](https://linuxize.com/post/linux-file-permissions/)
- [Windows ACL Documentation](https://docs.microsoft.com/en-us/windows/win32/secauthz/access-control-lists)
