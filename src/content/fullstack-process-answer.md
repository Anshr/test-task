Nothing is more permanent than the temporary.

## TL;DR

For new products, I optimize for speed with good foundations.  
For existing products, I optimize for safe change and stability at scale.  
Same principles, different level of control depending on product maturity and business risk.

I really believe this when building products. Most startups start with a quick MVP, and if it works, things can scale very fast. Because of that, I try to move quickly but still make choices that will not hurt us 6 months later.

## My preferred approach to build a product/app from scratch

### 1) Process and methodology
- I like a **balanced MVP approach**: deliver fast, but keep the basics clean (code structure, API boundaries, and testing).
- I usually work in **dual-track Agile**:
  - Discovery track: understand the problem, validate assumptions, and define scope.
  - Delivery track: build in small increments and release continuously.
- In practice, I combine **Agile/Scrum** with **Lean thinking**: short iterations, fast feedback, and clear business outcomes.

### 2) Product development flow
1. Understand the business goal and what success looks like.
2. Define the smallest useful MVP (not the smallest possible feature set).
3. Set up a lightweight but scalable architecture.
4. Release in short cycles and collect feedback early.
5. Iterate based on usage data, not assumptions.

### 3) Preferred tools, platforms, and systems
- **Frontend:** React + Next.js + TypeScript.
- **Backend:** Node.js (usually NestJS/Express), with REST or GraphQL based on the product.
- **Cloud:** mostly AWS, using managed services early to avoid unnecessary ops work.
- **Data:** usually relational DB first (Postgres), with proper migrations and backups.
- **Delivery:** CI/CD, code reviews, and short-lived branches.
- **Reliability:** logging, metrics, tracing, and alerting from early stages.
- **Release safety:** feature flags and gradual rollouts for risky changes.

## Does the same apply to products already on the market?

Partly yes. The core mindset stays the same (iterate fast, stay close to users), but the way I execute changes when a product is already live and has real users.

### What stays the same
- Prioritize based on customer impact.
- Ship iteratively and measure results.
- Keep product, design, and engineering aligned.

### What changes for an existing product
- Risk management becomes much stricter: feature flags, canary releases, and rollback plans.
- Reliability becomes a product feature: SLOs, incident response, and performance monitoring matter a lot more.
- Architecture changes should be incremental, not big-bang rewrites.
- Data migrations and backward compatibility must be handled very carefully.

