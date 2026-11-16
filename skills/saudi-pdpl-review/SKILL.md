---
name: saudi-pdpl-review
description: Reviews code, database schemas, APIs, logs, forms and data flows against Saudi Arabia's Personal Data Protection Law (PDPL) and its Implementing Regulation and Transfer Regulation, citing the article for each finding on SDAIA's official platform, and outputs findings with severity and a fix. Covers personal and sensitive data inventory, consent and withdrawal, purpose limitation and minimisation, privacy notice, data subject rights, retention and destruction, security, processors, breach notification, cross-border transfer and direct marketing. Use when the user asks for a privacy or PDPL review of a Saudi-facing product, a data protection checklist, a breach-readiness check, or says «نظام حماية البيانات الشخصية», «مراجعة الخصوصية», «سدايا», «نقل البيانات خارج المملكة», PDPL, SDAIA, Saudi privacy compliance.
---

# Saudi PDPL code and data review

> Arabic version: [SKILL.ar.md](SKILL.ar.md). Answer in the language the user writes in.

> **For guidance only, verify with the official source.** This is an engineering checklist built from the public texts on SDAIA's platform. It is not legal advice and does not replace a lawyer or the organisation's data protection officer. SDAIA amends and adds rules; the texts on its platform prevail over this summary.

## When to use

- Reviewing a repository, pull request, schema, API or analytics setup that processes personal data of people in Saudi Arabia.
- Preparing a privacy checklist before launch, or a breach-response runbook.
- Checking whether data leaves the Kingdom (cloud regions, third-party SDKs, support tools, AI APIs).

## When NOT to use

- Giving a legal opinion, deciding whether the law applies to a specific entity, or predicting penalties. Recommend counsel.
- Sector rules outside the PDPL (for example central bank, health or cybersecurity regulators). Mention that they may also apply; do not summarise them without a source.
- Anything you cannot tie to an article below. Say "not covered by this checklist" instead of inventing a rule.

## Sources

All on SDAIA's National Data Governance Platform (Knowledge Center: https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter).

| # | Text | Link |
|---|---|---|
| L | Personal Data Protection Law (Arts. 1-43); Royal Decree M/19 of 9/2/1443H, amended by Royal Decree M/148 of 5/9/1444H (as cited on the Implementing Regulation page) | https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL |
| IR | Implementing Regulation of the PDPL (Arts. 1-38) | https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL2 |
| TR | Regulation on Personal Data Transfer outside the Kingdom (Arts. 1-10), on the same page as IR | https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPL2 |
| G | SDAIA guide to the PDPL for controllers and processors (non-binding). States the law entered into force on 14 September 2023, with a one-year corrective period to 14 September 2024 | https://dgp.sdaia.gov.sa/wps/portal/pdp/knowledgecenter/details/PDPLCP |
| B | Personal data breach notification service | https://dgp.sdaia.gov.sa/wps/portal/pdp/services/personaldatabreachnotification |

Cite findings as `L Art. 11(3)`, `IR Art. 24(1)`, `TR Art. 5`.

## Key definitions to apply (L Art. 1)

- **Personal data**: any data, whatever its source or form, that may identify an individual directly or indirectly (L Art. 1(4)). In code this includes names, national ID or Iqama numbers, phone numbers, emails, IP addresses tied to an account, device IDs, location, photos, voice and free-text fields that may contain any of these.
- **Sensitive data** (L Art. 1(11)): racial or ethnic origin; religious, intellectual or political belief; criminal convictions and offences; biometric or genetic data used to identify a person; health data; and data showing that one or both parents are unknown.
- **Health data** (L Art. 1(13)): data about a person's physical, mental or psychological condition or the health services they received.
- **Anonymised data** is no longer personal data (IR Art. 9(2)); pseudonymised data still is. Definitions in IR Art. 1(7) and 1(8).

## Method

1. **Inventory.** Grep schemas, models, DTOs, logs, analytics events and third-party SDK calls. Build a table: field, category (personal / sensitive / not personal), source, purpose, storage location (region), retention, who receives it.
2. **Map each flow to a legal basis.** Consent is the default (L Art. 5). Exceptions without consent are listed in L Art. 6, including the controller's legitimate interest when no sensitive data is processed; legitimate interest needs its own assessment (IR Art. 16(3)). If you cannot name the basis, raise a finding; do not decide the legal question yourself.
3. **Run the checks below** area by area. For each problem write a finding in the output format.
4. **Check transfers.** Any processing or storage outside the Kingdom, including SaaS tools, logging, crash reporting, email providers, CDNs and AI APIs, goes through L Art. 29 and TR.
5. **Check breach readiness.** Can the team detect, assess and notify within 72 hours (IR Art. 24(1))?
6. **Report.** Findings sorted by severity, then a short "not assessed" list and the disclaimer.

## Checks by area

| Area | What to look for in code and config | Source |
|---|---|---|
| Collection and minimisation | Fields collected "just in case"; optional fields marked required; full date of birth where age band would do; ID number stored where only verification was needed | L Art. 11(3); IR Art. 19 |
| Purpose | Data reused for a new purpose (for example support data used for marketing or model training) without a new basis or notice | L Art. 10, 11(1); IR Arts. 4(6), 18 |
| Privacy notice | Notice missing at the point of collection, or missing identity of controller, purpose, retention, whether providing the data is mandatory | IR Art. 4(1); data from third parties IR Art. 4(3) |
| Consent | Pre-ticked boxes; one consent bundling several purposes; consent not recorded (who, when, which text version); consent from someone without full legal capacity | IR Art. 11(1) |
| Explicit consent | Sensitive data, credit data, or fully automated decisions processed without explicit consent | IR Art. 11(2) |
| Withdrawal | No way to withdraw, or withdrawal harder than giving consent; processing continues after withdrawal; recipients not informed | L Art. 5(2); IR Art. 12 |
| Data subject rights | No path for access, copy in a readable format, correction, destruction; no identity check; no tracking of the 30-day response window | L Art. 4; IR Arts. 3, 5-8 |
| Retention and destruction | No retention period; soft-delete only; backups and replicas ignored when destroying | L Art. 18; IR Art. 8 |
| Security | Plaintext personal data at rest or in transit; personal data in logs, URLs, error messages or analytics; broad access; no audit trail. IR Art. 23 points to National Cybersecurity Authority controls | L Art. 19; IR Art. 23 |
| Health data access | Medical data readable by more staff than needed for the service | L Art. 23 |
| Processors | Vendors without a contract covering purpose, data types, duration and breach notification; sub-processors not controlled | IR Art. 17 |
| Breach response | No incident runbook; no owner; no template with the required content; no way to tell affected users | L Art. 20; IR Art. 24 |
| Impact assessment | Sensitive data at scale, large-scale monitoring, or automated decision-making without an assessment | IR Art. 25 |
| Records of processing | No written record of processing activities; records not kept for the processing period plus five years | IR Art. 33 |
| DPO | Organisation may fall in the cases requiring a data protection officer; flag for legal review | IR Art. 32 |
| Direct marketing | Marketing messages without prior consent or without an easy opt-out; sender not identified; marketing continues after opt-out | L Arts. 25, 26; IR Art. 29 |
| Cross-border transfer | Storage or processing abroad (cloud region, SaaS, AI API) without an adequacy decision, an appropriate safeguard (binding common rules, standard contractual clauses, certification, binding code of conduct) or an exemption; no transfer risk assessment where required; more data sent than needed | L Art. 29; TR Arts. 3-8 |

## Severity scale (an engineering triage, not a legal rating)

| Severity | Use when |
|---|---|
| Critical | Sensitive data exposed or processed with no basis; active leak; no ability to notify a breach within 72 hours |
| High | Personal data leaves the Kingdom with no assessed transfer mechanism; consent missing for a core flow; no deletion path |
| Medium | Notice incomplete; retention undefined; processor contract terms missing; logs contain personal data |
| Low | Documentation gaps, unclear wording, inconsistent records |
| Info | Good practice worth keeping, or an item needing a legal decision |

## Output format

```
### [SEVERITY] Short title
- Where: path/to/file.ts:42 (or system / vendor)
- What: one or two sentences on what the code does.
- Why it matters: the rule, with citation (e.g. IR Art. 11(1)(e): separate consent for each purpose).
- Fix: concrete change (code, config, process).
- Confidence: high / medium / low (low = needs legal confirmation)
```

End every report with: "Not assessed: ..." and "For guidance only, verify with the official source (SDAIA platform). Not legal advice."

## Checklist

- [ ] Data inventory with category, purpose, location, retention, recipients
- [ ] Legal basis named for every flow; legitimate interest never used for sensitive data
- [ ] Privacy notice at collection with the IR Art. 4(1) items
- [ ] Consent recorded per purpose with text version and timestamp; explicit consent where IR Art. 11(2) applies
- [ ] Withdrawal as easy as consent, and processing stops
- [ ] Rights requests: access, copy, correction, destruction, identity check, 30-day tracking
- [ ] Retention periods defined; destruction covers backups
- [ ] Encryption, least privilege, no personal data in logs or URLs
- [ ] Processor contracts with IR Art. 17 terms
- [ ] Breach runbook: detect, assess, notify SDAIA within 72 hours via the platform service, notify data subjects without undue delay
- [ ] Transfers abroad listed, each with mechanism and risk assessment where required
- [ ] Marketing consent and opt-out
- [ ] Every finding cites an article

## Do / Don't

| Do | Don't |
|---|---|
| Cite the article for every finding | Invent fines, deadlines or obligations |
| Mark legal judgements as "needs legal confirmation" | Tell the user they are "compliant" |
| Look at third-party SDKs and logs, not only the database | Stop at the main database |
| Recommend minimising before encrypting | Treat encryption as a substitute for not collecting |
| Note that SDAIA texts change and link to them | Quote an old version from memory |

## Examples

**Finding: analytics SDK sends emails abroad**

```
### [HIGH] User email sent to a foreign analytics service
- Where: src/analytics/track.ts:18 (identify(user.email))
- What: every page view sends the user's email to an analytics vendor hosted outside the Kingdom.
- Why it matters: transfer outside the Kingdom needs a basis under L Art. 29 and the Transfer Regulation (adequacy, a TR Art. 5 safeguard, or a TR Art. 6 exemption), limited to the minimum data needed. Email is not needed for page analytics (L Art. 11(3)).
- Fix: send a random pseudonymous ID instead of the email; list the vendor in the transfer register with its mechanism; check whether a TR Art. 8 risk assessment is required.
- Confidence: medium (transfer mechanism needs legal confirmation)
```

**Finding: bundled consent**

```
### [MEDIUM] One checkbox covers terms, marketing and data sharing
- Where: app/(auth)/signup/page.tsx:77
- Why it matters: IR Art. 11(1) requires consent for clear purposes and separately for each purpose; marketing needs prior consent and an easy opt-out (L Art. 25; IR Art. 29).
- Fix: separate, unticked checkboxes for marketing and for sharing; store consent records {userId, purpose, textVersion, grantedAt, withdrawnAt}.
```

**Code pattern: keep personal data out of logs**

```ts
// Before
logger.info(`OTP sent to ${user.phone} for ${user.nationalId}`);
// After
logger.info('otp_sent', { userId: user.id, channel: 'sms' });
```

## References

Sources table above. For guidance only, verify with the official source.
