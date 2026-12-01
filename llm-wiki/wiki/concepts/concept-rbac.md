---
title: Role-Based Access Control
date: 2026-11-30
tags: [concept, access-control, rbac]
---

# RBAC — Role-Based Access Control

**Tags:** #access-control #security #permissions  
**Related:** [[concept-abac]], [[concept-rebac]], [[concept-dac]], [[concept-mac]]

## Overview

**Role-Based Access Control (RBAC)** is a method of regulating access to computer or network resources based on the roles of individual users within your organization.

Users are assigned roles, and roles are assigned permissions. This creates a many-to-many relationship between users and permissions.

## Core Components

### 1. Users
Individuals who need access to systems or resources.

### 2. Roles
Job functions or positions (e.g., "Admin", "Editor", "Viewer").

### 3. Permissions
Specific operations or actions that can be performed (e.g., "read", "write", "delete").

### 4. Sessions
User-role mappings that are active during a work period.

## How It Works

```
Users ──┐
         ├──→ Roles ──→ Permissions ──→ Resources
Users ──┘
```

1. **User** is assigned one or more **Roles**
2. **Roles** have predefined **Permissions**
3. **Permissions** grant access to **Resources**
4. When user performs action, system checks if their role has permission

## Types of RBAC

### Classic RBAC (CRBAC)
- Basic role-user-permission model
- No constraints or hierarchies

### Hierarchical RBAC (HRBAC)
- Roles can inherit permissions from parent roles
- Example: "Manager" inherits all "Employee" permissions
- Reduces administrative overhead

### Constraint RBAC (CRBAC)
- Adds constraints to roles and permissions
- Example: Separation of Duty (SoD)
- Example: Role cardinality limits

### Symmetric RBAC (SRBAC)
- User-role and role-permission assignments can be undone symmetrically
- Useful for temporary access scenarios

## Advantages

| Pros | Description |
|------|-------------|
| **Simplicity** | Easy to understand and implement |
| **Scalability** | Manage large user bases efficiently |
| **Maintenance** | Change permissions by updating roles, not individual users |
| **Compliance** | Easy to audit who has what access |
| **Least Privilege** | Users get only necessary permissions for their role |

## Disadvantages

| Cons | Description |
|------|-------------|
| **Role Explosion** | Too many granular roles become unmanageable |
| **Rigidity** | Hard to handle dynamic or context-aware access |
| **Blunt Instrument** | Cannot handle fine-grained, attribute-based decisions |
| **No Context** | Doesn't consider time, location, device, etc. |

## Real-World Examples

### Keycloak RBAC
- **Realms** contain users and roles
- **Client Roles** are specific to applications
- **Composite Roles** combine multiple roles
- **Role Mapping** assigns roles to users/groups

### Kubernetes RBAC
- **Roles** define permissions in a namespace
- **ClusterRoles** define cluster-wide permissions
- **RoleBindings** link roles to users/groups
- **ClusterRoleBindings** link cluster roles cluster-wide

### Enterprise RBAC
- **AD Groups** → Windows Active Directory
- **AWS IAM Roles** → Cloud resource access
- **GitHub Teams** → Repository permissions

## Implementation in Our Sandbox

In our Keycloak-based sandbox:

```yaml
# Example Keycloak role structure
roles:
  admin:
    permissions:
      - manage_users
      - manage_roles
      - view_audit
  editor:
    permissions:
      - create_content
      - edit_content
      - delete_own_content
  viewer:
    permissions:
      - read_content
```

## Relationship to Other Models

- **RBAC vs ABAC**: RBAC uses roles; ABAC uses attributes (more granular)
- **RBAC vs ReBAC**: RBAC is role-centric; ReBAC is relationship-centric
- **RBAC vs DAC**: RBAC is centralized; DAC is owner-controlled
- **RBAC vs MAC**: RBAC is organizational; MAC is security-label based

## Best Practices

1. **Start simple** — begin with few broad roles
2. **Use hierarchy** — leverage role inheritance
3. **Apply SoD** — separate conflicting duties
4. **Review regularly** — audit role assignments
5. **Document clearly** — maintain role catalog
6. **Automate provisioning** — use SCIM or similar

## References

- [NIST RBAC Standard (FIPS 193)](https://csrc.nist.gov/publications/detail/fips/193/final)
- [Keycloak Roles Documentation](https://www.keycloak.org/docs/latest/authorization_services/)
- [RBAC: Design for a Role-Based Access Control](https://www.rsa.com/content/dam/rsa/designer/rbac-paper.pdf)
