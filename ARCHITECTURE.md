# Architecture Diagram

## Frontend Workspace & Runtime

```mermaid
flowchart TD
    V((Workspace user)) -->|chooses| SEL[Workspace selector<br/>app/page.tsx]

    SEL -->|HR| HRS[HrShell]
    SEL -->|Candidate| CS[CandidateShell]

    subgraph HR[HR workspace]
      HRS --> HO[Hiring overview]
      HRS --> HJ[Job management]
      HJ --> HJN[Job creation]
      HRS --> HC[Candidate management]
      HRS --> HI[Interview management]
      HI --> IM[Interview editor modal]
      HRS --> HOF[Offer management]
      HRS --> HA[Hiring analytics]
      HRS --> AI[AI assistant]
    end

    subgraph CAND[Candidate workspace]
      CS --> CJ[Job discovery]
      CJ --> CJD[Job details]
      CS --> CA[Applications]
      CS --> CH[Candidate dashboard]
      CS --> CP[Profile]
      CS --> CI[Insights]
      CS --> CSET[Settings]
    end

    subgraph CORE[Shared runtime]
      Q[useRecruitmentQueries]
      MD[mockData.ts]
      PD[jobPostingData.ts]
      PA[postAnalytics.ts]
      TY[types/recruitment.ts]
      PC[PreferencesContext]
    end

    subgraph ENG[Logic engines]
      RA[resumeAnalyzer.ts]
      CE[chatbotEngine.ts]
    end

    HO & HJ & HC & HI & HOF & HA --> Q
    CJ & CA & CH & CI --> Q
    Q --> MD
    Q --> PD
    MD --> PA
    HA & CI --> PA
    CJ --> RA
    AI --> CE
    AI --> Q
    CSET & HRS --> PC
```

## Full-Stack / Backend Architecture

```mermaid
flowchart LR
    subgraph FE[Next.js frontend]
      PAGES[Pages and shells] --> HOOKS[React Query hooks<br/>useRecruitmentQueries]
      HOOKS --> APIC[Typed API client]
      PAGES --> UI[Shared UI and theme]
    end

    APIC -->|HTTPS /api/v1<br/>httpOnly cookies| API[API server<br/>NestJS]
    APIC -.->|signed URL| S3[(S3 files)]

    API --> AUTH[Auth and RBAC]
    API --> SVC[Services<br/>jobs, candidates,<br/>applications, interviews,<br/>offers, analytics]
    SVC --> PG[(PostgreSQL)]
    SVC --> RD[(Redis cache and queue)]
    SVC --> RES[Resume analysis service]
    SVC --> AIS[Assistant service]
    RD --> WK[Worker]
    WK --> OS[(OpenSearch)]
    WK --> MAIL[Email]
    API --> OS
```
