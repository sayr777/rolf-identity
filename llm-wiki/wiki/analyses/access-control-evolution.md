---
title: Evolution of Access Control Models
date: 2026-11-30
tags: [analysis, access-control, history]
---

# Access Control Evolution

**Tags:** #access-control #history #evolution  
**Related:** [[concept-rbac]], [[concept-abac]], [[concept-rebac]], [[concept-dac]], [[concept-mac]]

## Overview

Evolution of access control models from simple to complex, reflecting changing security needs.

## Timeline

```
1960s ──→ 1970s ──→ 1980s ──→ 1990s ──→ 2000s ──→ 2010s ──→ 2020s
  │          │          │          │          │          │          │
  DAC        MAC        RBAC      ABAC       ReBAC      Hybrid     AI/ML
```

## Phase 1: Discretionary (1960s-1970s)

### DAC — Discretionary Access Control
- First models implemented in multics and unix
- Owner controls access
- Simple but insecure

**Key Innovation:** Resource ownership concept

### MAC — Mandatory Access Control
- Developed for military systems
- Bell-LaPadula model (1973)
- Security labels and clearance levels

**Key Innovation:** Centralized control, no user discretion

## Phase 2: Role-Based (1980s-1990s)

### RBAC — Role-Based Access Control
- Sandhu, Ferraiolo, Kuhn (1996)
- NIST standard (FIPS 193, 2004)
- Enterprise adoption explodes

**Key Innovation:** Roles as abstraction between users and permissions

**Why it Won:**
- Solves scalability problem of DAC
- Easy to understand and implement
- Matches organizational structures

## Phase 3: Attribute-Based (2000s-2010s)

### ABAC — Attribute-Based Access Control
- NIST standard (SP 800-162, 2014)
- XACML standard (OASIS, 2003)
- Cloud computing drives adoption

**Key Innovation:** Dynamic, context-aware decisions

**Drivers:**
- Multi-tenant SaaS
- Cloud infrastructure
- Regulatory compliance (HIPAA, GDPR)

### ReBAC — Relationship-Based Access Control
- Social networks emerge (Facebook, LinkedIn)
- Collaborative platforms (Google Drive, GitHub)
- Zanzibar paper (Google, 2019)

**Key Innovation:** Access based on relationships, not roles

## Phase 4: Hybrid & Intelligent (2020s)

### Hybrid Models
- Combine strengths of multiple models
- RBAC + ABAC for enterprise
- ReBAC + RBAC for collaboration
- ABAC + MAC for regulated data

### AI/ML Enhanced
- Anomaly detection in access patterns
- Predictive permission assignment
- Automated policy optimization

### Zero Trust
- Never trust, always verify
- Continuous authentication
- Micro-segmentation

## Current Trends

### 1. Policy as Code
```
# OPA Rego example
allow {
    input.user.mfa_verified
    input.user.clearance >= input.resource.classification
    time.hour[now_time()] between 8 and 18
}
```

### 2. Decentralized Identity
- Self-sovereign identity
- Verifiable credentials
- Blockchain-based access

### 3. Context-Aware Access
- Device posture
- Location intelligence
- Behavioral analytics

### 4. Automated Compliance
- Continuous monitoring
- Automated remediation
- Real-time audit trails

## Future Directions

### Predictive Access Control
- ML models predict access needs
- Proactive permission assignment
- Anomaly-based denial

### Quantum-Secure Access
- Post-quantum cryptography
- Quantum key distribution
- Future-proof security labels

### Universal Access Policies
- Cross-platform policy enforcement
- Interoperable access control
- Global identity federation

## Lessons Learned

1. **Simplicity wins** — RBAC dominated because it's understandable
2. **Flexibility matters** — ABAC needed for dynamic environments
3. **Relationships are key** — ReBAC for collaborative work
4. **Security vs usability** — trade-off is constant
5. **No silver bullet** — hybrid approaches are the future

## References

- [NIST RBAC Standard (FIPS 193)](https://csrc.nist.gov/publications/detail/fips/193/final)
- [NIST ABAC Standard (SP 800-162)](https://csrc.nist.gov/publications/detail/sp/800-162/final)
- [Google Zanzibar Paper](https://research.google/pubs/google-zanzibars-google-access-control-system/)
- [Bell-LaPadula Model](https://en.wikipedia.org/wiki/Bell%E2%80%93LaPadula_model)
