# SMS MFA Exfil Proof of Concept (iOS 26 Preview)

This proof-of-concept (PoC) demonstrates a potential security issue introduced in **iOS 26 Beta** relating to the handling of inbound SMS messages.

SMS messages received from numbers not saved in the device’s Contacts (and/or other criteria) are considered to be **“Unknown Senders”** and are treated uniquely. Messages received from **“Unknown Senders”** do not generate a push notification on the device when received and are not immediately visible when opening the iMessage app.  

Simutaneously, iOS will continue to parse incoming SMS from **“Unknown Senders”** for one-time passcodes (OTPs) used in multi-factor authentication (MFA), making them available to applications via the system Autofill feature. The combination of **silent delivery** and **autofill availability** may allow adversaries to socially engineer users into inadvertently providing OTPs intended for legitimate services.  

---

## Vulnerability Summary  

This PoC highlights how the interaction between:  

1. **Silent SMS Delivery** → SMS from unknown senders is received without user notification  
2. **Autofill Parsing** → The OTP extraction and Autofill functionality processes these messages  

can be abused to exfiltrate MFA codes from unsuspecting users in as little as 5 taps.

---

## Exploitation Flow  

1. **Silent SMS Reception**: The device receives the OTP without notifying the user.  
2. **Autofill Availability**: iOS parses the OTP and prepares it for Autofill.  
3. **Social Engineering**: A malicious application presents a fake login form. The user, prompted to enter the OTP, unknowingly provides the code via Autofill.  

---

## Attack Sequence Diagram  

```mermaid
sequenceDiagram
    participant V as End-User (Victim)
    participant iOS as Apple Device (iOS 26 Preview)
    participant MA as Malicious Web Application
    participant LS as Legitimate Service

    rect rgb(240, 240, 240)
    Note over V, MA: Phase 1 — Environment Setup
    V->>MA: Navigates to malicious website/application
    MA->>iOS: Queries user agent string
    iOS->>MA: Responds with iOS 26 user agent
    MA->>V: Prompts for mobile phone number
    iOS->>V: Autofill suggests stored phone number
    V->>MA: Provides phone number (autofill or manual entry)
    MA->>MA: Stores victim’s phone number
    end

    rect rgb(240, 240, 240)
    Note over V, LS: Phase 2 — MFA Request Initiation
    MA->>LS: Initiates authentication using victim’s phone number
    LS->>iOS: Sends SMS-based OTP (e.g."This MFA code is for Instagram. Do not share anywhere else. 123456")
    iOS->>iOS: Intercepts SMS, parses OTP
    iOS->>iOS: Classified as “Unknown Sender” → no push notification shown to victim
    end

    rect rgb(240, 240, 240)
    Note over V, MA: Phase 3 — Credential Harvesting
    MA->>V: Displays counterfeit MFA input form
    V->>iOS: Focuses MFA input field
    iOS->>V: Suggests OTP via Autofill (from LS SMS)
    V->>iOS: Accepts Autofill selection
    iOS->>MA: Autofills OTP into malicious form
    end

    rect rgb(240, 240, 240)
    Note over V, LS: Phase 4 — Attack Completion
    MA->>MA: Captures valid OTP
    MA->>LS: Submits OTP
    LS->>MA: Grants unauthorized access
    end

    Note over V, LS: Outcome → Victim unknowingly provides MFA code,\n enabling adversary access to legitimate service
```

---

## Proof of Concept Features

* Simulated phone number capture
* OTP challenge request and logging
* Device compatibility check (targets iOS 26 Beta user agent)
* User interface designed to mimic common MFA flows

---

## Requirements

* **Node.js** v12+
* **npm** v6+
* **iOS 26 Beta device** (required for full demonstration)

---

## Running with Docker

1. Clone the repository or download the source code
2. Build and start using Docker Compose:

```bash
docker-compose up --build
```

3. Access the application using your iOS 26 Beta device on "<IP_ADDRESS>:3000"

---

## Disclosure / Ethical Use

This repository is provided **strictly for educational and research purposes**.
By using this code, you agree to use it **only in controlled environments** for testing, analysis, and/or demonstration.

## Preview

<img src="preview.png" alt="iOS 26 Preview Autofills Legitimate Service OTP on Malicious App" width="20%">
