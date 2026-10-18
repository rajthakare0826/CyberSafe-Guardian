import { Router } from 'express';

const router = Router();

const KNOWLEDGE_BRIEFINGS = [
  {
    id: 1,
    category: 'Phishing',
    title: 'Phishing & Social Engineering Countermeasures',
    readTime: '4 min read',
    summary: 'Recognize pretexting, urgent psychological triggers, and counterfeit domains before disclosing credentials.'
  },
  {
    id: 2,
    category: 'Credentials',
    title: 'Password Management & High-Entropy Passphrases',
    readTime: '3 min read',
    summary: 'Why password reuse creates cascading breaches and how to use passphrases and password vaults effectively.'
  },
  {
    id: 3,
    category: 'Credentials',
    title: 'Multi-Factor Authentication (MFA & Passkeys)',
    readTime: '4 min read',
    summary: 'Evaluating authentication tiers: Why hardware FIDO2 keys and TOTP apps defeat SMS interception.'
  },
  {
    id: 4,
    category: 'System Hardening',
    title: 'Suspicious Attachments & Drive-by Downloads',
    readTime: '3 min read',
    summary: 'Safely handling suspicious email attachments, double extensions, and weaponized macros.'
  },
  {
    id: 5,
    category: 'System Hardening',
    title: 'Safe Web Browsing & DNS Hygiene',
    readTime: '4 min read',
    summary: 'Understanding TLS/SSL certificates, DNS hijacking, and browser isolation techniques.'
  },
  {
    id: 6,
    category: 'System Hardening',
    title: 'Patch Management & Zero-Day Vulnerability Cycles',
    readTime: '3 min read',
    summary: 'How software vulnerabilities (CVEs) are exploited and why rapid patch application is premier defense.'
  },
  {
    id: 7,
    category: 'Credentials',
    title: 'Account Protection & Session Token Hijacking',
    readTime: '4 min read',
    summary: 'How infostealer malware extracts session cookies to bypass MFA, and how to revoke compromised sessions.'
  },
  {
    id: 8,
    category: 'Incident Response',
    title: 'First-Responder Incident Containment Playbook',
    readTime: '5 min read',
    summary: 'Immediate, disciplined steps to take when a workstation or account is suspected of being compromised.'
  }
];

router.get('/', (req, res) => {
  res.status(200).json(KNOWLEDGE_BRIEFINGS);
});

export default router;
