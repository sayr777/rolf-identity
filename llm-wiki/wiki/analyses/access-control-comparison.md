---
title: Access Control Model Comparison
date: 2026-11-30
tags: [analysis, access-control]
---

# Access Control Models — Comparison

**Tags:** #access-control #comparison #security  
**Related:** [[concept-rbac]], [[concept-abac]], [[concept-rebac]], [[concept-dac]], [[concept-mac]]

## Overview

Comparison of five major access control models used in modern systems.

## Quick Comparison

| Feature | RBAC | ABAC | ReBAC | DAC | MAC |
|---------|------|------|-------|-----|-----|
| **Who decides** | Admin/Policy | Policy engine | Relationship graph | Resource owner | Security admin |
| **Flexibility** | Medium | Very High | High | High | Very Low |
| **Security** | Medium | High | Medium | Low | Very High |
| **Complexity** | Low-Medium | High | Medium | Low | Very High |
| **Scalability** | Good | Excellent | Good | Poor | Poor |
| **Performance** | Fast | Slow | Medium | Fast | Slow |
| **Best for** | Enterprises | Cloud | Social/Collab | Personal | Military/Gov |
| **Learning curve** | Easy | Steep | Medium | Easy | Very Steep |
| **Maintenance** | Moderate | High | Moderate | Low | Very High |

## Decision Matrix

### When to Use Each Model

| Scenario | Recommended Model | Why |
|----------|------------------|-----|
| Simple team permissions | **RBAC** | Easy to manage, clear roles |
| Multi-tenant SaaS | **ABAC** | Dynamic, attribute-based decisions |
| Social network | **ReBAC** | Relationship-driven access |
| Personal file sharing | **DAC** | Owner controls access |
| Government/military | **MAC** | Maximum security, strict labels |
| Healthcare (HIPAA) | **ABAC + RBAC** | Context-aware + role-based |
| Cloud infrastructure | **ABAC** | Dynamic attributes (time, IP, MFA) |
| Document collaboration | **ReBAC + RBAC** | Relationships + roles |

## Combined Approaches

### RBAC + ABAC (Most Common)
```
Base access determined by role:
  Manager → can view all team reports
  
Attributes refine access:
  IF time is business_hours AND device is corporate
  THEN allow remote access
```

### ReBAC + RBAC
```
Role gives baseline:
  Team member → can read team docs
  
Relationships add access:
  Document shared with you → can edit
```

### ABAC + MAC
```
MAC sets upper bound:
  Top Secret → only clearance-5 users
  
ABAC refines within bounds:
  IF MFA verified AND IP is corporate
  THEN allow access to specific documents
```

## Implementation Complexity

| Model | Setup Time | Ongoing Cost | Admin Skills Needed |
|-------|-----------|--------------|-------------------|
| RBAC | 1-2 days | Low | Basic |
| ABAC | 2-4 weeks | High | Advanced |
| ReBAC | 1-2 weeks | Medium | Intermediate |
| DAC | 1 day | Low | Basic |
| MAC | 1-3 months | Very High | Expert |

## Security Strength

```
Security Level (highest to lowest):

MAC ████████████████████ Very High
ABAC ████████████████░░ High
RBAC ████████████░░░░░░ Medium
ReBAC ████████████░░░░░░ Medium
DAC ████████░░░░░░░░░░░░ Low
```

## Performance Characteristics

| Model | Decision Time | Scalability | Cache Friendly |
|-------|--------------|-------------|----------------|
| RBAC | < 1ms | Excellent | Yes |
| ABAC | 10-100ms | Excellent | Partial |
| ReBAC | 5-50ms | Good | Yes |
| DAC | < 1ms | Poor | Yes |
| MAC | 10-50ms | Poor | Partial |

## Real-World Hybrid Examples

### Google Workspace
```
RBAC: Admin, User, Viewer roles
ABAC: Time-based access, device compliance
ReBAC: Document sharing relationships
```

### AWS
```
RBAC: IAM roles and policies
ABAC: Tag-based access control
ReBAC: Resource sharing across accounts
```

### GitHub
```
RBAC: Owner, Maintainer, Contributor, Reader
ReBAC: Repository collaboration, organization membership
ABAC: IP restrictions, time-based access
```

## Migration Path

### Starting Small
```
Phase 1: DAC (personal files)
Phase 2: RBAC (team permissions)
Phase 3: ABAC (dynamic policies)
Phase 4: MAC (sensitive data)
```

### Enterprise Evolution
```
Year 1: RBAC for basic access
Year 2: ABAC for cloud resources
Year 3: ReBAC for collaboration
Year 4: MAC for regulated data
```

## Key Takeaways

1. **No single model fits all** — use combinations
2. **Start simple** — RBAC or DAC, add complexity as needed
3. **Consider performance** — ABAC and MAC can be slow
4. **Plan for maintenance** — complex models need dedicated admin
5. **Audit regularly** — all models need periodic review
6. **Document policies** — especially for ABAC and MAC

## References

- [NIST Access Control Models](https://csrc.nist.gov/publications/detail/sp/800-203/final)
- [OWASP Access Control Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Access_Control_Cheat_Sheet.html)
- [AWS ABAC Documentation](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction_attribute-based-access-control.html)
