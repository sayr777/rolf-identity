---
title: Attribute-Based Access Control
date: 2026-11-30
tags: [concept, access-control, abac]
---

# ABAC — Attribute-Based Access Control

**Tags:** #access-control #security #attributes #policies  
**Related:** [[concept-rbac]], [[concept-rebac]], [[concept-dac]], [[concept-mac]]

## Overview

**Attribute-Based Access Control (ABAC)** is a flexible access control model where access decisions are based on **attributes** of the subject, object, action, and environment.

Unlike RBAC which relies on roles, ABAC evaluates policies dynamically based on multiple attributes.

## Core Components

### 1. Subject Attributes
Properties of the user requesting access:
- `department`: "Finance", "Engineering", "HR"
- `role`: "Manager", "Developer", "Intern"
- `clearance_level`: 1-5
- `location`: "Moscow", "Remote", "Branch-Office"
- `time_of_day`: 08:00-18:00
- `device_type`: "corporate-laptop", "personal-phone"
- `security_clearance`: "Top Secret", "Confidential"

### 2. Object Attributes
Properties of the resource being accessed:
- `classification`: "Public", "Internal", "Confidential", "Top Secret"
- `owner`: "user@example.com"
- `department`: "Finance"
- `creation_date`: "2024-01-01"
- `tags`: ["project-alpha", "financial"]

### 3. Action Attributes
Properties of the operation:
- `type`: "read", "write", "delete", "share"
- `format`: "pdf", "excel", "view"
- `bulk`: true/false

### 4. Environment Attributes
Contextual properties:
- `ip_address`: "192.168.1.100"
- `time`: "09:00-17:00"
- `day_of_week`: "Monday-Friday"
- `network`: "corporate", "public-wifi"
- `threat_level`: "low", "medium", "high"

## How It Works

```
Policy Engine receives request:
┌─────────────────────────────────────────────────┐
│  Request: User=Ivan, Action=Read, Resource=DocX │
└─────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────┐
│  Evaluate Policies:                             │
│  1. IF subject.department == object.department  │
│     THEN allow                                  │
│  2. IF action.type == "delete" AND             │
│     object.classification == "Top Secret"       │
│     THEN deny                                   │
│  3. IF time < 08:00 OR time > 18:00            │
│     THEN deny                                   │
└─────────────────────────────────────────────────┘
              ↓
┌─────────────────────────────────────────────────┐
│  Decision: ALLOW / DENY / ADVICE               │
└─────────────────────────────────────────────────┘
```

## Policy Languages

### XACML (eXtensible Access Control Markup Language)
Standard XML-based language for access control policies.

```xml
<Policy PolicyId="finance-read" RuleCombiningAlgId="deny-overrides">
  <Rule RuleId="allow-finance" Effect="Permit">
    <Condition>
      <Apply FunctionId="string-equal">
        <AttributeDesignator AttributeId="subject.department"/>
        <AttributeValue>Finance</AttributeValue>
      </Apply>
    </Condition>
  </Rule>
</Policy>
```

### OPA (Open Policy Agent) — Rego
Modern policy language for cloud-native environments.

```rego
# Allow finance team to read financial documents
allow {
    input.user.department == "Finance"
    input.resource.classification == "Financial"
    input.action == "read"
}

# Deny delete after hours
deny {
    input.action == "delete"
    time.hour[now_time()] < 8
    time.hour[now_time()] > 18
}
```

## Advantages

| Pros | Description |
|------|-------------|
| **Granularity** | Extremely fine-grained access control |
| **Dynamic** | Decisions based on real-time attributes |
| **Scalability** | No role explosion problem |
| **Context-Aware** | Considers time, location, device, etc. |
| **Policy-Centric** | Centralized policy management |

## Disadvantages

| Cons | Description |
|------|-------------|
| **Complexity** | Harder to implement and understand |
| **Performance** | Policy evaluation can be slow |
| **Maintenance** | Policies can become complex and tangled |
| **Debugging** | Hard to trace why access was denied |
| **Learning Curve** | Requires policy language expertise |

## Real-World Examples

### Enterprise Document Management
```
IF user.department == document.department
AND user.clearance >= document.classification
AND current_time is within business_hours
THEN allow read
```

### Healthcare (HIPAA Compliance)
```
IF patient_record.patient_id == user.current_patient
AND user.role == "doctor"
AND user.shift == "on_duty"
THEN allow access
```

### Cloud Infrastructure
```
IF request.source_ip == corporate_network
AND request.mfa_verified == true
AND request.resource.owner == request.user
THEN allow write
```

## Implementation in Our Sandbox

Keycloak supports ABAC through:
- **User attributes** in realm/user profiles
- **Client scopes** for attribute mapping
- **Event listeners** for policy evaluation
- **Custom authenticators** for attribute-based decisions

```json
// Example Keycloak user attributes
{
  "department": "Finance",
  "role": "Manager",
  "clearance_level": "3",
  "location": "Moscow",
  "security_clearance": "Confidential"
}
```

## Relationship to Other Models

- **ABAC vs RBAC**: ABAC is more granular; RBAC is simpler
- **ABAC vs ReBAC**: ABAC uses attributes; ReBAC uses relationships
- **ABAC vs DAC**: ABAC is centralized; DAC is owner-controlled
- **ABAC vs MAC**: ABAC is flexible; MAC is strict labels

## Best Practices

1. **Start with RBAC** — add ABAC for specific needs
2. **Use policy engine** — OPA, Cedar, or similar
3. **Document policies** — maintain policy catalog
4. **Test extensively** — policy conflicts are common
5. **Monitor decisions** — log all policy evaluations
6. **Review regularly** — update policies as requirements change

## References

- [NIST ABAC Standard](https://csrc.nist.gov/pubs/sp/800-162/final)
- [XACML Specification](https://docs.oasis-open.org/xacml/)
- [Open Policy Agent](https://www.openpolicyagent.org/)
- [AWS Attribute-Based Access Control](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction_attribute-based-access-control.html)
