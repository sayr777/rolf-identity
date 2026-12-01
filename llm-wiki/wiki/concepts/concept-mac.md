---
title: Mandatory Access Control
date: 2026-11-30
tags: [concept, access-control, mac]
---

# MAC — Mandatory Access Control

**Tags:** #access-control #security #labels #classification  
**Related:** [[concept-rbac]], [[concept-abac]], [[concept-rebac]], [[concept-dac]]

## Overview

**Mandatory Access Control (MAC)** is a strict access control model where access decisions are made by a **central authority** based on **security labels** and **clearance levels**.

Users cannot change permissions — only the security administrator can define and modify access policies.

## Core Concepts

### 1. Security Labels
Every resource has a classification label:
- `Public` — available to everyone
- `Internal` — employees only
- `Confidential` — authorized personnel only
- `Secret` — high-clearance personnel only
- `Top Secret` — highest level clearance

### 2. Clearance Levels
Every user has a security clearance:
- Level 1: Public
- Level 2: Internal
- Level 3: Confidential
- Level 4: Secret
- Level 5: Top Secret

### 3. Access Rules
Strict rules govern access:
- **Read Rule**: `user_clearance >= resource_classification`
- **Write Rule**: `user_clearance == resource_classification` (to prevent leakage)
- **No Delegation**: Users cannot share or transfer access

### 4. Central Authority
Only security administrators can:
- Assign security labels to resources
- Grant clearance levels to users
- Modify access policies
- Audit all access decisions

## How It Works

```
Access Request: User → Resource → Action
              ↓
┌─────────────────────────────────────────┐
│  Check Security Labels:                 │
│  User clearance: Level 3 (Confidential) │
│  Resource classification: Level 4 (Secret) │
└─────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────┐
│  Compare Levels:                        │
│  3 < 4 → INSUFFICIENT CLEARANCE         │
└─────────────────────────────────────────┘
              ↓
    Decision: DENY
```

## MAC Models

### Bell-LaPadula Model (Confidentiality)
- **Simple Security**: No read up (cannot read higher classification)
- **\*-Property**: No write down (cannot write to lower classification)
- Prevents information leakage

### Biba Model (Integrity)
- **Simple Integrity**: No read down (cannot read lower integrity)
- **\*-Property**: No write up (cannot write to higher integrity)
- Prevents corruption

### Clark-Wilson Model (Commercial Integrity)
- Focuses on well-formed transactions
- Requires separation of duties
- Ensures auditability

## Real-World Examples

### Military Systems
```
Classification Levels:
  Unclassified → Everyone
  Confidential → Level 3+
  Secret → Level 4+
  Top Secret → Level 5+
  SCI → Special compartmented info (additional clearance)
```

### Government Systems
```
US Government:
  Confidential → Limited harm if disclosed
  Secret → Serious damage if disclosed
  Top Secret → Exceptionally grave damage if disclosed
  Sensitive Compartmented Information → Need-to-know + clearance
```

### Linux SELinux
```
# SELinux security contexts
system_u:object_r:admin_home_t:s0    # Admin home directory
system_u:object_r:httpd_sys_content_t:s0  # Web content
system_u:object_r:shadow_t:s0         # Password file

# Policy rules
allow admin_t admin_home_t:dir { read write };
allow httpd_t httpd_sys_content_t:file { read };
```

### Windows MAC
```
# Integrity levels
Low (browser)
Medium (standard user)
High (administrator)
System (OS kernel)
Process Integrity Level (PIL) prevents low-from-writing-to-high
```

## Advantages

| Pros | Description |
|------|-------------|
| **Maximum Security** | Highest level of access control |
| **No User Interference** | Users cannot change permissions |
| **Consistent** | Policies applied uniformly |
| **Audit Trail** | All access decisions logged |
| **Compliance** | Meets strict regulatory requirements |

## Disadvantages

| Cons | Description |
|------|-------------|
| **Inflexibility** | Cannot accommodate business needs |
| **Complexity** | Hard to implement and maintain |
| **Performance** | Label checking adds overhead |
| **User Frustration** | Users cannot share resources easily |
| **Administrative Burden** | Requires dedicated security team |
| **Not Scalable** | Difficult in large, dynamic organizations |

## MAC vs Other Models

| Aspect | MAC | RBAC | ABAC | DAC |
|--------|-----|------|------|-----|
| **Control** | Central authority | Admin/Policy | Policy engine | Resource owner |
| **Flexibility** | Very Low | Medium | Very High | High |
| **Security** | Very High | Medium | High | Low |
| **Labels** | Required | Optional | Optional | No |
| **User Control** | None | Limited | None | Full |
| **Use case** | Military | Enterprise | Cloud | Personal |

## Implementation in Our Sandbox

Keycloak supports MAC-like patterns through:
- **Realm Policies** — global access restrictions
- **Client Policies** — application-level restrictions
- **Event Listeners** — audit all access decisions
- **Custom Authenticators** — enforce clearance checks

```json
// Example MAC configuration
{
  "security_levels": {
    "user": {
      "clearance": "confidential",
      "level": 3
    },
    "resource": {
      "classification": "secret",
      "level": 4
    }
  },
  "access_rule": "user.level >= resource.level"
}
```

## Best Practices

1. **Define clear levels** — document each classification
2. **Train administrators** — MAC requires skilled staff
3. **Automate labeling** — use metadata or AI for classification
4. **Regular audits** — verify clearance levels are current
5. **Combine with RBAC** — use MAC for sensitive, RBAC for general
6. **Monitor violations** — alert on access attempts

## References

- [Bell-LaPadula Model](https://en.wikipedia.org/wiki/Bell%E2%80%93LaPadula_model)
- [Biba Integrity Model](https://en.wikipedia.org/wiki/Biba_integrity_model)
- [SELinux Documentation](https://selinuxproject.org/page/Main_Page)
- [NIST MAC Overview](https://csrc.nist.gov/glossary/term/mandatory_access_control)
