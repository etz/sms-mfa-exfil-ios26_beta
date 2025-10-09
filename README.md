# SMS MFA Exfiltration Proof-of-Concept (iOS 26.0 Beta build 23A5326a)

## Overview

This proof-of-concept (PoC) demonstrates how changes introduced in **iOS 26 Beta** (identified in build 23A5326a) can inadvertently enable the exfiltration of SMS-based multi-factor authentication (MFA) codes. This vulnerability was patched with iOS 26.0 build 23A5336a.

In iOS 26 Beta:

* **Message Filtering**: SMS messages from numbers not in Contacts (and other criteria) are classified as **“Unknown Senders.”** These messages are silently delivered (no push notification) and are not immediately visible in the Messages app.
* **OTP Autofill**: Despite this silent treatment, iOS continues to parse OTPs in such messages and exposes them to applications via the system keyboard autofill feature.

When combined, these behaviors allow adversaries to social engineer victims into supplying valid MFA codes without the victim ever seeing the original SMS message.

---

## Vulnerability Summary

An attacker-controlled web application can harvest an MFA one-time passcode (OTP) from a victim in as few as **four interactions**:

1. Victim navigates to a malicious website or app.
2. Victim provides their phone number.
3. Victim focuses on an OTP input field displayed by the attacker.
4. Victim accepts the OTP suggestion provided by iOS Autofill.

The OTP is then transmitted directly into the attacker-controlled form and relayed to the legitimate service.

---

## Technical Details

1. **Environment Setup**

   * Victim visits a malicious web page or app.
   * Attacker fingerprinting detects the presence of iOS 26.
   * Victim is prompted for their mobile number; iOS Autofill may even suggest it.

2. **MFA Request Initiation**

   * Attacker uses the collected number to trigger an OTP challenge from a legitimate service.
   * The service sends an SMS OTP to the victim’s iOS device.
   * iOS parses the OTP silently (no user notification, message hidden under “Unknown Senders”).

3. **Credential Harvesting**

   * Attacker presents a counterfeit MFA input field.
   * Victim focuses on the input.
   * iOS Autofill offers the OTP to the victim.
   * Victim accepts the suggestion, which is autofilled into the attacker-controlled field.

4. **Attack Completion**

   * Attacker captures the OTP and submits it to the legitimate service.
   * The service validates the OTP and grants session access.

---

## Attack Sequence Diagram

```mermaid
sequenceDiagram
  actor Victim
  participant iOS as iOS Device (26 Beta)
  participant Attacker as Malicious WebApp
  participant Service as Legitimate Service

  Note over Victim, Attacker: Phase 1 — Setup
  Victim ->> Attacker: Opens malicious website
  Attacker ->> iOS: Queries user agent
  iOS ->> Attacker: Returns iOS 26 identifier
  Attacker ->> Victim: Prompts for phone number
  iOS ->> Victim: Suggests stored number via Autofill
  Victim ->> Attacker: Provides number

  Note over Victim, Service: Phase 2 — MFA Request
  Attacker ->> Service: Initiates login with victim’s number
  Service ->> iOS: Sends SMS OTP
  iOS ->> iOS: Parses OTP silently (Unknown Sender)

  Note over Victim, Attacker: Phase 3 — Harvesting
  Attacker ->> Victim: Displays counterfeit MFA input
  Victim ->> iOS: Focuses input field
  iOS ->> Victim: Offers OTP via Autofill
  Victim ->> iOS: Accepts suggestion
  iOS ->> Attacker: Autofills OTP into malicious form

  Note over Victim, Service: Phase 4 — Completion
  Attacker ->> Service: Submits OTP
  Service ->> Attacker: Grants session
  Note over Victim, Service: Outcome — Unauthorized access enabled
```

---

## Impact

* **Affected Platforms:** iOS 26 Beta (tested).
* **Attack Complexity:** Low; requires only social engineering and a malicious web application.
* **User Interaction:** Four taps from victim.
* **Impact:** Unauthorized account access at targeted services relying solely on SMS OTPs.

---

## Mitigations

* **For Users:**

  * Do not rely solely on SMS OTP for MFA. Prefer app-based authenticators or hardware tokens.
  * Be cautious when websites request re-entry of MFA codes outside expected flows.

* **For Developers / Services:**

  * Encourage phishing-resistant MFA (WebAuthn, authenticator apps, FIDO2 keys).
  * Warn users against entering OTPs into untrusted apps or sites.

* **For Apple:**

  * Consider suppressing OTP autofill for messages classified as “Unknown Senders.”
  * Provide users with clearer UI indications when OTP autofill originates from filtered messages.

---

## Ethical Use

This repository and proof-of-concept are provided **strictly for educational and research purposes.**
By using this repository, you agree to operate only in controlled environments for testing, analysis, and security awareness.

---

## References

* Apple: [Automatically fill in SMS passcodes on iPhone](https://support.apple.com/guide/iphone/automatically-fill-in-sms-passcodes-iphc89a3a3af/ios)
* Apple: [Block, filter, and report messages on iPhone](https://support.apple.com/guide/iphone/block-filter-and-report-messages-iph203ab0be4/ios)
* AppleInsider: [Message filtering in iOS 26 upsetting politicians](https://appleinsider.com/articles/25/07/29/message-filtering-in-ios-26-upsetting-politicians-that-want-to-annoy-iphone-customers)
* BetaWiki: [iOS 26.0 build 23A5326a](https://betawiki.net/wiki/IOS_26.0_build_23A5326a)

---
