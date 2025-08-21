# SMS MFA Exfil Proof of Concept (iOS 26 Preview)

This proof-of-concept (PoC) demonstrates a potential security issue introduced in **iOS 26 Beta** relating to the handling of inbound SMS messages.

SMS messages received from numbers not saved in the device’s Contacts (and/or other criteria) are considered to be **“Unknown Senders”** and are treated uniquely. Messages received from **“Unknown Senders”** do not generate a push notification on the device when received and are not immediately visible when opening the iMessage app.  

Simutaneously, iOS will continue to parse incoming SMS from **“Unknown Senders”** for one-time passcodes (OTPs) used in multi-factor authentication (MFA), making them available to applications via the system Autofill feature. The combination of **silent delivery** and **autofill availability** may allow adversaries to socially engineer users into inadvertently providing OTPs intended for legitimate services.  

---

## Vulnerability Summary  

This PoC highlights how the interaction between two distinct components of iOS 26 designed to increase user conveinence could exfiltrate MFA codes from unsuspecting users in as little as 5 taps:  

1. **Silent SMS Delivery** → SMS from unknown senders is received without user notification  
2. **Autofill Parsing** → The OTP extraction and Autofill functionality processes these messages and suggests them as inputs to the user

---

## Attack Sequence Diagram  

```mermaid
sequenceDiagram
    %% Participants
    participant V as End-User (Victim)
    participant iOS as Apple Device (iOS 26 Beta)
    participant MA as Malicious Web Application
    participant LS as Legitimate Service 

    %% Phase 1 — Environment Setup
    rect rgb(30, 60, 120)
    Note over V, MA: Phase 1 — Environment Setup
    V->>MA: Navigates to malicious website/application
    MA->>iOS: Queries user agent string
    iOS->>MA: Responds with iOS 26 user agent
    MA->>V: Prompts for mobile phone number
    iOS->>V: Autofill suggests stored phone number
    V->>MA: Provides phone number
    MA->>MA: Stores victim’s phone number
    end

    %% Phase 2 — MFA Request Initiation
    rect rgb(90, 30, 60)
    Note over V, LS: Phase 2 — MFA Request Initiation
    MA->>LS: Initiates authentication using victim’s phone number
    LS->>iOS: Sends SMS-based OTP (e.g., "For <Bank>. Do not use anywhere else. 123456")
    iOS->>iOS: Intercepts SMS, parses OTP
    iOS->>iOS: Classified as “Unknown Sender”, push notification prevented
    end

    %% Phase 3 — Credential Harvesting
    rect rgb(30, 90, 30)
    Note over V, MA: Phase 3 — Credential Harvesting
    MA->>V: Displays counterfeit MFA input form
    V->>iOS: Focuses MFA input field
    iOS->>V: Suggests OTP via Autofill
    V->>iOS: Accepts Autofill selection
    iOS->>MA: Autofills OTP into malicious form
    end

    %% Phase 4 — Attack Completion
    rect rgb(90, 30, 30)
    Note over V, LS: Phase 4 — Attack Completion
    MA->>MA: Captures valid OTP
    MA->>LS: Submits OTP
    LS->>MA: Grants unauthorized access
    end

    %% Outcome
    Note over V, LS: Outcome → Victim unknowingly provides MFA code, enabling adversary access to legitimate service
```

---

## Setup / Installation

### Requirements

* **Node.js** v12+
* **npm** v6+
* **iOS 26 Beta device** (required for full demonstration)

---

### Running with Docker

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

<img src="preview.png" alt="iOS 26 Preview Autofills Legitimate Service OTP on Malicious App" width="70%">
