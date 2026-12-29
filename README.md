# Awesome Agent Identity [![Awesome](https://awesome.re/badge.svg)](https://awesome.re)

Who is your AI agent, what may it do, and on whose behalf? Standards, open-source tools, cloud features and platforms for the identity of AI agents and other non-human identities: workloads, service accounts, API keys and tokens.

[![Link check](https://github.com/LF3551/awesome-agent-identity/actions/workflows/links.yml/badge.svg)](https://github.com/LF3551/awesome-agent-identity/actions/workflows/links.yml)

⭐ If this list saves you time, star it: stars help other people find it. For the maintainer's other lists and new ones, [follow @LF3551](https://github.com/LF3551).

Software now acts on its own: CI pipelines, services and, increasingly, AI agents that read mail, query databases and open pull requests for a person. Each one needs an identity, short-lived credentials, the least privilege that works, a person it answers to, and a way to be stopped. This list collects what you need to build that, and tracks the standards still being written. Links are checked every week.

**[Search the list, see the standards tracker, and sort open-source projects by GitHub activity](https://lf3551.github.io/awesome-agent-identity/)**, or take everything as [entries.json](https://lf3551.github.io/awesome-agent-identity/entries.json).

## Contents

- [Start here](#start-here)
- [Use the data](#use-the-data)
- [Standards and specifications](#standards-and-specifications)
- [Standards in progress](#standards-in-progress)
- [Cloud workload identity](#cloud-workload-identity)
- [Workload identity and certificates](#workload-identity-and-certificates)
- [Secrets management](#secrets-management)
- [Authorization and policy](#authorization-and-policy)
- [OAuth and identity providers](#oauth-and-identity-providers)
- [Secret scanning](#secret-scanning)
- [Agent access to tools and APIs](#agent-access-to-tools-and-apis)
- [Identity platforms for AI agents](#identity-platforms-for-ai-agents)
- [Non-human identity security](#non-human-identity-security)
- [Guides and research](#guides-and-research)
- [Communities](#communities)

## Start here

Four reads that cover the problem, in this order.

- [OWASP Non-Human Identities Top 10](https://owasp.org/www-project-non-human-identities-top-10/) - The ten most common risks of service accounts, keys and tokens, from improper offboarding to long-lived secrets.
- [OWASP Top 10 for Agentic Applications](https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/) - Risks specific to autonomous AI agents, including identity and privilege abuse.
- [Identity Management for Agentic AI](https://openid.net/new-whitepaper-tackles-ai-agent-identity-challenges/) - OpenID Foundation whitepaper on where today's identity frameworks fall short for autonomous agents.
- [Solving the Bottom Turtle](https://spiffe.io/book/) - Free book on workload identity and SPIFFE, from the people who built it.

## Use the data

Every week the list is published with live data: GitHub stars, last commit, license and archive state for each repository, and the current revision and status of each draft standard from the IETF Datatracker.

```js
const { entries } = await (await fetch('https://lf3551.github.io/awesome-agent-identity/entries.json')).json();
const drafts = entries.filter((e) => e.ietf).map((e) => `${e.name}: ${e.ietf.status}, revision ${e.ietf.rev}`);
```

The searchable list registers a WebMCP tool, `search_agent_identity`, so AI agents in the browser can query it too.

## Standards and specifications

- [A2A Protocol](https://a2a-protocol.org/latest/specification/) - Agent2Agent protocol specification, including how agents declare and use authentication schemes.
- [MCP Authorization](https://modelcontextprotocol.io/specification/latest/basic/authorization) - How Model Context Protocol clients obtain OAuth tokens for MCP servers.
- [RFC 10070: JWT Client Authentication Updates](https://www.rfc-editor.org/rfc/rfc10070) - Updates RFC 7523 for JWT client authentication and assertion-based grants.
- [RFC 10092: OAuth Identity and Authorization Chaining Across Domains](https://www.rfc-editor.org/rfc/rfc10092) - Keeps identity and authorization when a call crosses trust domains.
- [RFC 7523: JWT Profile for OAuth 2.0](https://www.rfc-editor.org/rfc/rfc7523) - JSON Web Tokens as authorization grants and for client authentication.
- [RFC 7591: Dynamic Client Registration](https://www.rfc-editor.org/rfc/rfc7591) - Lets clients, such as agents, register with an authorization server at run time.
- [RFC 8414: Authorization Server Metadata](https://www.rfc-editor.org/rfc/rfc8414) - Discovery of an OAuth authorization server's endpoints and capabilities.
- [RFC 8693: OAuth 2.0 Token Exchange](https://www.rfc-editor.org/rfc/rfc8693) - Exchanging one token for another, the basis of delegation and acting on behalf of a user.
- [RFC 8705: Mutual-TLS Client Authentication](https://www.rfc-editor.org/rfc/rfc8705) - Client authentication and certificate-bound tokens with mutual TLS.
- [RFC 9068: JWT Access Tokens](https://www.rfc-editor.org/rfc/rfc9068) - Interoperable format for OAuth access tokens as JSON Web Tokens.
- [RFC 9396: Rich Authorization Requests](https://www.rfc-editor.org/rfc/rfc9396) - Fine-grained authorization details in OAuth requests, beyond scopes.
- [RFC 9449: DPoP](https://www.rfc-editor.org/rfc/rfc9449) - Sender-constrained OAuth tokens that a thief cannot replay without the private key.
- [RFC 9700: OAuth 2.0 Security Best Current Practice](https://www.rfc-editor.org/rfc/rfc9700) - The IETF's current security advice for OAuth deployments.
- [RFC 9728: Protected Resource Metadata](https://www.rfc-editor.org/rfc/rfc9728) - Lets a resource server advertise how to obtain tokens for it; used by MCP servers.
- [Shared Signals Framework](https://openid.net/wg/sharedsignals/) - OpenID standards (CAEP, RISC) for sharing security events such as revoked sessions between systems.
- [SPIFFE](https://spiffe.io/) - Standard for issuing workloads a cryptographic identity, independent of platform.

## Standards in progress

IETF drafts that will shape agent and workload identity. The searchable list shows each one's current revision and status, refreshed weekly from the IETF Datatracker.

- [Agent Authorization Envelope (AAE)](https://datatracker.ietf.org/doc/draft-kroehl-agentic-trust-aae/) - A W3C Verifiable Credential that states what an AI agent may do on a principal's behalf, with blocks for the mandate, its constraints and its validity.
- [OAuth 2.0 Attestation-Based Client Authentication](https://datatracker.ietf.org/doc/draft-ietf-oauth-attestation-based-client-auth/) - Client authentication backed by an attestation of the client instance.
- [OAuth 2.1](https://datatracker.ietf.org/doc/draft-ietf-oauth-v2-1/) - Consolidates OAuth 2.0 and its security best practices into one specification.
- [OAuth Client ID Metadata Document](https://datatracker.ietf.org/doc/draft-ietf-oauth-client-id-metadata-document/) - A URL as client ID, pointing to the client's metadata; MCP uses it as an alternative to dynamic registration.
- [Token Status List](https://datatracker.ietf.org/doc/draft-ietf-oauth-status-list/) - Compact lists for checking whether issued tokens and credentials are revoked.
- [Transaction Tokens](https://datatracker.ietf.org/doc/draft-ietf-oauth-transaction-tokens/) - Short-lived tokens that carry user and workload context through a chain of internal calls.
- [WIMSE Architecture](https://datatracker.ietf.org/doc/draft-ietf-wimse-arch/) - Architecture for workload identity across multiple systems.
- [WIMSE Workload Credentials](https://datatracker.ietf.org/doc/draft-ietf-wimse-workload-creds/) - Credential formats for workloads in the WIMSE architecture.
- [WIMSE Workload Proof Token](https://datatracker.ietf.org/doc/draft-ietf-wimse-wpt/) - A token that proves a workload holds the key its credential is bound to.
- [WIMSE Workload-to-Workload with HTTP Signatures](https://datatracker.ietf.org/doc/draft-ietf-wimse-http-signature/) - Workload authentication using HTTP message signatures.
- [WIMSE Workload-to-Workload with Mutual TLS](https://datatracker.ietf.org/doc/draft-ietf-wimse-mutual-tls/) - Workload authentication using mutual TLS.

## Cloud workload identity

Built-in ways to give workloads short-lived credentials instead of stored keys.

- [Amazon EKS Pod Identity](https://docs.aws.amazon.com/eks/latest/userguide/pod-identities.html) - Per-pod AWS credentials for Kubernetes workloads on EKS.
- [AWS IAM OIDC Identity Providers](https://docs.aws.amazon.com/IAM/latest/UserGuide/id_roles_providers_create_oidc.html) - Trusting an external OpenID Connect issuer, such as a CI system, to assume IAM roles.
- [AWS IAM Roles Anywhere](https://docs.aws.amazon.com/rolesanywhere/latest/userguide/introduction.html) - Temporary AWS credentials for workloads outside AWS, based on X.509 certificates.
- [GitHub Actions OpenID Connect](https://docs.github.com/en/actions/concepts/security/openid-connect) - Short-lived cloud credentials for workflows, without stored secrets.
- [Google Cloud Workload Identity Federation](https://cloud.google.com/iam/docs/workload-identity-federation) - Access to Google Cloud for external workloads without service account keys.
- [Kubernetes Service Accounts](https://kubernetes.io/docs/concepts/security/service-accounts/) - Workload identity inside Kubernetes, with projected short-lived tokens.
- [Microsoft Entra Workload ID Federation](https://learn.microsoft.com/en-us/entra/workload-id/workload-identity-federation) - Access to Entra-protected resources from external workloads without secrets.
- [Workload Identity Federation for GKE](https://cloud.google.com/kubernetes-engine/docs/concepts/workload-identity) - Kubernetes service accounts on GKE that act as Google Cloud identities.

## Workload identity and certificates

- [cert-manager](https://github.com/cert-manager/cert-manager) - Issues and renews X.509 certificates for Kubernetes workloads.
- [go-spiffe](https://github.com/spiffe/go-spiffe) - Go library for SPIFFE identities and the Workload API.
- [Istio](https://github.com/istio/istio) - Service mesh that gives every workload a SPIFFE identity and mutual TLS.
- [Sigstore Fulcio](https://github.com/sigstore/fulcio) - Certificate authority that issues short-lived signing certificates from OIDC identities, including CI workloads.
- [smallstep certificates](https://github.com/smallstep/certificates) - Private certificate authority and ACME server for X.509 and SSH certificates.
- [SPIRE](https://github.com/spiffe/spire) - Production implementation of SPIFFE: attests workloads and issues their identities.
- [Teleport](https://github.com/gravitational/teleport) - Infrastructure access platform with short-lived certificates for people and machines.

## Secrets management

For credentials that cannot be replaced by identity yet.

- [AWS Workload Credentials Provider](https://github.com/aws/aws-workload-credentials-provider) - Client-side agent that standardizes how workloads fetch AWS secrets and credentials, formerly the Secrets Manager Agent.
- [Bank-Vaults](https://github.com/bank-vaults/bank-vaults) - Tooling to initialize, unseal and configure Vault, with a Kubernetes operator and secret injection.
- [External Secrets Operator](https://github.com/external-secrets/external-secrets) - Syncs secrets from cloud secret managers and Vault into Kubernetes.
- [Infisical](https://github.com/Infisical/infisical) - Open-source platform for secrets, certificates and machine identities.
- [OpenBao](https://github.com/openbao/openbao) - Open-source fork of Vault for secrets, certificates and keys, under the Linux Foundation.
- [Secretless Broker](https://github.com/cyberark/secretless-broker) - Proxy that connects applications to services so the applications never hold the credentials.
- [SOPS](https://github.com/getsops/sops) - Encrypts secrets in files with cloud KMS, age or PGP keys.
- [SPIKE](https://github.com/spiffe/spike) - Lightweight secrets store that uses SPIFFE as its identity control plane.
- [Vault](https://github.com/hashicorp/vault) - Secrets management, encryption as a service and dynamic, short-lived credentials.

## Authorization and policy

Deciding what an identity may do, at run time.

- [Cedar](https://github.com/cedar-policy/cedar) - Policy language and engine for fine-grained authorization, with formal analysis.
- [Cerbos](https://github.com/cerbos/cerbos) - Authorization service with policies as code, for applications and agent actions.
- [Open Policy Agent](https://github.com/open-policy-agent/opa) - General-purpose policy engine with the Rego language.
- [OpenFGA](https://github.com/openfga/openfga) - Relationship-based authorization engine inspired by Google Zanzibar.
- [SpiceDB](https://github.com/authzed/spicedb) - Database for fine-grained, relationship-based permissions, inspired by Google Zanzibar.
- [Tessera](https://github.com/lexagor/tessera) - Enforces per-action policies for AI agents, mints scoped credentials, and records EIP-712 signed action receipts that verify offline.

## OAuth and identity providers

- [Keycloak](https://github.com/keycloak/keycloak) - Open-source identity and access management with OAuth, OpenID Connect and token exchange.
- [Ory Hydra](https://github.com/ory/hydra) - OpenID Certified OAuth 2.1 and OpenID Connect provider.
- [Workers OAuth Provider](https://github.com/cloudflare/workers-oauth-provider) - Library to add an OAuth provider, for example in front of an MCP server, on Cloudflare Workers.

## Secret scanning

Finding the keys and tokens that leak before attackers do.

- [detect-secrets](https://github.com/Yelp/detect-secrets) - Detects secrets in code and blocks new ones from being committed.
- [Gitleaks](https://github.com/gitleaks/gitleaks) - Scans git repositories, files and directories for secrets.
- [TruffleHog](https://github.com/trufflesecurity/trufflehog) - Finds leaked credentials and checks whether they are still valid.

## Agent access to tools and APIs

Open-source projects that let agents call third-party APIs with per-user OAuth instead of shared keys.

- [Arcade MCP](https://github.com/ArcadeAI/arcade-mcp) - Framework for MCP servers whose tools declare the OAuth scopes they need; tokens are handled per user and never reach the model.
- [Composio](https://github.com/ComposioHQ/composio) - Toolkits for agents with managed authentication to external apps.
- [Nango](https://github.com/NangoHQ/nango) - Integrations platform that handles OAuth and API credentials for agents and apps.
- [Pomerium](https://github.com/pomerium/pomerium) - Identity- and context-aware access proxy, also for MCP servers.

## Identity platforms for AI agents

Commercial platforms with features built for agents and MCP. Listed alphabetically; no endorsement.

- [Aembit](https://aembit.io/) - Runtime access control for AI agents and workloads that keeps downstream credentials out of the agent.
- [Agentel](https://github.com/agentel-tech/agentel-connection-kit) - TypeScript SDK for registering persistent agent identities and managing relationships between agents on the Agentel network.
- [Arcade](https://www.arcade.dev/) - MCP gateway with authorization, integrations and run-time policies.
- [Auth0 for AI Agents](https://auth0.com/ai) - Authentication, user consent and token management for AI agents.
- [Descope](https://www.descope.com/) - Identity platform for customers, partners, AI agents and MCP servers.
- [DEUSPROOF](https://deusproof.com/) - Open registry that gives AI agents a did:key identity proven by challenge-response, with RFC 3161 timestamps and a witness-cosigned log.
- [Keycard](https://www.keycard.ai/) - Runtime authorization that gives each agent its own identity and policy-bound access.
- [Microsoft Entra Agent ID](https://learn.microsoft.com/en-us/entra/agent-id/) - Identities, access control and governance for AI agents in Microsoft Entra.
- [Scalekit](https://www.scalekit.com/) - Agent integrations and an MCP gateway with per-user OAuth, scoped tool calls and audit logs.
- [Stytch MCP Authorization](https://stytch.com/docs/guides/connected-apps/mcp-server-overview) - OAuth authorization for MCP servers with Stytch Connected Apps.
- [WorkOS AuthKit for MCP](https://workos.com/docs/authkit/mcp) - OAuth authorization for MCP servers with AuthKit.

## Non-human identity security

Commercial platforms that discover, govern and protect service accounts, keys, tokens and agent identities. Listed alphabetically; no endorsement.

- [Astrix Security](https://astrix.security/) - Discovery and security of non-human identities and AI agents across SaaS, cloud and code.
- [Clutch Security](https://www.clutch.security/) - Visibility and governance for non-human identities, AI agents and secrets.
- [GitGuardian](https://www.gitguardian.com/) - Secret detection and governance of credentials across code and infrastructure.
- [Oasis Security](https://www.oasis.security/) - Lifecycle management and security for non-human and AI identities.
- [Silverfort](https://www.silverfort.com/) - Identity security platform with inline protection for service accounts and AI agents.
- [Token Security](https://www.token.security/) - Discovery and governance of AI agents and non-human identities.
- [Veza](https://veza.com/) - Identity security platform that maps what human and non-human identities can do across systems.

## Guides and research

- [Best Practices for Workload Identity Federation](https://cloud.google.com/iam/docs/best-practices-for-using-workload-identity-federation) - Google Cloud's guidance on attribute conditions, mapping and pool design.
- [Building Workload Identity Federation for AI Agents on Kubernetes](https://webofmike.com/workload-identity-federation-agents/) - How an agent pod trades a Kubernetes service account token for a resource-scoped credential, with no shared secret or long-lived key.
- [How to Retire an AI Agent](https://sundown.sairintechnology.com/how-to-retire-an-ai-agent.html) - Worked example of removing an agent's keys, service account and schedules when a live agent shares them, with read-only commands for AWS, Google Cloud, Microsoft Graph and Kubernetes.
- [LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) - OWASP on agents with more functions, permissions or autonomy than they need.
- [MCP Server Security Best Practices](https://www.alekseialeinikov.com/en/blog/topics/security/mcp-server-security-best-practices-oauth-2026) - Audit of public MCP endpoints with authentication and OAuth guidance; written by this list's maintainer.
- [State of Secrets Sprawl](https://www.gitguardian.com/state-of-secrets-sprawl-report-2025) - Yearly measurement of secrets leaked on GitHub and how long they stay valid.
- [Workload Identity Federation on GCP](https://www.alekseialeinikov.com/en/blog/topics/security/kill-service-account-keys-workload-identity-federation-2026) - Removing service account keys with keyless GitHub Actions and a zero-downtime migration; written by this list's maintainer.

## Communities

- [IETF WIMSE Working Group](https://datatracker.ietf.org/wg/wimse/about/) - Where workload identity across systems is being standardized.
- [OpenID AI Identity Management Community Group](https://openid.net/cg/artificial-intelligence-identity-management-community-group/) - OpenID Foundation group on identity and access management for AI agents.

## Contributing

Contributions are welcome. Read the [contribution guidelines](CONTRIBUTING.md) first: one entry per pull request, in alphabetical order, with a neutral description, and say so if you work for the vendor or wrote the resource. Pull requests that pass the automated check are merged automatically.

More lists by the same maintainer: [Awesome WebMCP Sites](https://github.com/LF3551/awesome-webmcp-sites), [Awesome WireGuard](https://github.com/LF3551/awesome-wireguard) and [Awesome GCP](https://github.com/LF3551/awesome-gcp). Maintained by [Aleksei Aleinikov](https://www.alekseialeinikov.com).
