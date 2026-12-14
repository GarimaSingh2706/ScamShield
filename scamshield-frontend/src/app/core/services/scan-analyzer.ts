import { Finding, RiskLevel, Severity, ScanType } from '../models/scan.models';

interface RuleResult {
  ruleCode: string;
  title: string;
  severity: Severity;
  description: string;
  scoreWeight: number;
}

interface AnalysisResult {
  findings: Finding[];
  riskScore: number;
  riskLevel: RiskLevel;
}

const URGENT_PATTERNS = [
  /\burgent\b/i, /\bimmediately\b/i, /\basap\b/i, /\bact now\b/i,
  /\bexpires?\b/i, /\bdeadline\b/i, /\bfinal (notice|warning)\b/i,
  /\bwithin \d+ (hour|minute|day)/i, /\blimited time\b/i, /\btonight\b/i,
];

const MONEY_PATTERNS = [
  /\b\$\d{2,}/i, /\b\d{3,}\s?(dollars|usd|naira|rand|cedis|shilling)/i,
  /\bpayment\b/i, /\btransfer\b/i, /\bwire\b/i, /\brefund\b/i,
  /\bprize\b/i, /\bwinn?ings?\b/i, /\blottery\b/i, /\bbonus\b/i,
  /\bfee\b/i, /\bshipping\b/i, /\bgift card/i, /\bcrypto/i, /\bbitcoin/i,
];

const CREDENTIAL_PATTERNS = [
  /\botp\b/i, /\bpassword\b/i, /\bpin\b/i, /\bcode\b/i,
  /\bverification code\b/i, /\blogin\b/i, /\baccount details\b/i,
  /\bcard number\b/i, /\bcvv\b/i, /\bexpire/i,
];

const IMPERSONATION_PATTERNS = [
  /\bbank\b/i, /\birs\b/i, /\b(n|z)ra\b/i, /\btax\b/i, /\bdhl\b/i,
  /\bfedex\b/i, /\bups\b/i, /\bpost(al)?\b/i, /\bdelivery\b/i,
  /\bcustoms\b/i, /\bpay ?pal\b/i, /\bamazon\b/i, /\bapple\b/i,
  /\bgoogle\b/i, /\bmicrosoft\b/i, /\bsupport\b/i, /\bagent\b/i,
];

const JOB_SCAM_PATTERNS = [
  /\bjob\b/i, /\boffer\b/i, /\bhiring\b/i, /\bemployment\b/i,
  /\bwork from home\b/i, /\bremote\b/i, /\bsalary\b/i, /\bweekly\b/i,
  /\bupfront\b/i, /\bregistration fee\b/i, /\btraining fee\b/i,
  /\bdata entry\b/i, /\bpersonal assistant\b/i,
];

const TRUST_PATTERNS = [
  /\bdear\b/i, /\b(valued|loyal) (customer|user|client)/i,
  /\bcongratulations?\b/i, /\bselected\b/i, /\bchosen\b/i,
  /\bguaranteed\b/i, /\b100%?\b/i, /\brisk.?free\b/i,
  /\bno strings attached\b/i,
];

const SUSPICIOUS_URL_PATTERNS = [
  /bit\.ly/i, /tinyurl/i, /t\.me/i, /goo\.gl/i, /ow\.ly/i, /is\.gd/i,
  /buff\.ly/i, /rebrand\.ly/i, /cutt\.ly/i, /shorturl/i,
];

const LOOKALIKE_DOMAINS = [
  'amazom', 'amaz0n', 'arnazon', 'g00gle', 'googel', 'paypai',
  'paypa1', 'app1e', 'arnazon', 'microsft', 'micros0ft', 'netflx',
  'faceb00k', 'facebo0k', 'lnstagram', 'instagrarn',
];

function matchPatterns(text: string, patterns: RegExp[]): string[] {
  const matched: string[] = [];
  for (const p of patterns) {
    const m = text.match(p);
    if (m) matched.push(m[0]);
  }
  return [...new Set(matched)];
}

function findLookalikeDomains(url: string): string[] {
  const lower = url.toLowerCase();
  const found: string[] = [];
  for (const d of LOOKALIKE_DOMAINS) {
    if (lower.includes(d)) found.push(d);
  }
  return found;
}

function hasSubdomainExcess(url: string): boolean {
  try {
    const hostname = new URL(url.startsWith('http') ? url : `https://${url}`).hostname;
    const parts = hostname.split('.');
    return parts.length > 4;
  } catch {
    return false;
  }
}

function hasIpAddressUrl(url: string): boolean {
  return /\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b/.test(url);
}

function isHttps(url: string): boolean {
  return /^https:\/\//i.test(url);
}

function analyzeMessage(content: string): RuleResult[] {
  const results: RuleResult[] = [];
  const text = content.trim();

  if (text.length === 0) return results;

  const urgent = matchPatterns(text, URGENT_PATTERNS);
  if (urgent.length > 0) {
    results.push({
      ruleCode: 'URGENT_LANGUAGE',
      title: 'Urgency or pressure language detected',
      severity: urgent.length >= 2 ? 'HIGH' : 'MEDIUM',
      description: `The message uses urgency terms (${urgent.slice(0, 3).join(', ')}). Scammers create false urgency to prevent you from thinking critically or verifying independently.`,
      scoreWeight: urgent.length >= 2 ? 22 : 14,
    });
  }

  const money = matchPatterns(text, MONEY_PATTERNS);
  if (money.length > 0) {
    results.push({
      ruleCode: 'FINANCIAL_REQUEST',
      title: 'Financial or payment references detected',
      severity: money.length >= 2 ? 'HIGH' : 'MEDIUM',
      description: `The message references money or payments (${money.slice(0, 3).join(', ')}). Be cautious of unsolicited financial requests, prize notifications, or demands for advance fees.`,
      scoreWeight: money.length >= 2 ? 20 : 12,
    });
  }

  const credentials = matchPatterns(text, CREDENTIAL_PATTERNS);
  if (credentials.length > 0) {
    results.push({
      ruleCode: 'CREDENTIAL_REQUEST',
      title: 'Request for sensitive credentials detected',
      severity: 'HIGH',
      description: `The message may be asking for sensitive information (${credentials.slice(0, 3).join(', ')}). Legitimate organisations never ask for passwords, OTPs, or full card details via message.`,
      scoreWeight: 25,
    });
  }

  const impersonation = matchPatterns(text, IMPERSONATION_PATTERNS);
  if (impersonation.length > 0) {
    results.push({
      ruleCode: 'IMPERSONATION',
      title: 'Possible organisation impersonation',
      severity: impersonation.length >= 2 ? 'HIGH' : 'MEDIUM',
      description: `The message references known organisations or services (${impersonation.slice(0, 3).join(', ')}). Always verify by contacting the organisation through independently obtained official channels.`,
      scoreWeight: impersonation.length >= 2 ? 18 : 10,
    });
  }

  const job = matchPatterns(text, JOB_SCAM_PATTERNS);
  if (job.length >= 2) {
    results.push({
      ruleCode: 'JOB_SCAM_PATTERN',
      title: 'Job offer pattern detected',
      severity: 'MEDIUM',
      description: `The message resembles a job offer (${job.slice(0, 3).join(', ')}). Be wary of offers that require upfront fees, promise high pay for minimal work, or ask for personal details before any interview.`,
      scoreWeight: 15,
    });
  }

  const trust = matchPatterns(text, TRUST_PATTERNS);
  if (trust.length >= 2) {
    results.push({
      ruleCode: 'FALSE_TRUST_SIGNALS',
      title: 'Flattery or false trust signals detected',
      severity: 'LOW',
      description: `The message uses flattery or trust-building language (${trust.slice(0, 3).join(', ')}). This is a common tactic to make recipients feel special and lower their guard.`,
      scoreWeight: 8,
    });
  }

  if (/https?:\/\//i.test(text) || /www\./i.test(text) || /[a-z0-9-]+\.(com|net|org|co|io|cc|tk|xyz|info|biz)/i.test(text)) {
    const urlMatches = text.match(/(https?:\/\/[^\s]+|www\.[^\s]+|[a-z0-9-]+\.(?:com|net|org|co|io|cc|tk|xyz|info|biz)[^\s]*)/gi) ?? [];
    if (urlMatches.length > 0) {
      results.push({
        ruleCode: 'EMBEDDED_LINK',
        title: 'Link found within the message',
        severity: 'MEDIUM',
        description: 'The message contains a link. Do not click links in suspicious messages. If you need to visit a site, type the known address directly into your browser.',
        scoreWeight: 10,
      });
      const lookalike = findLookalikeDomains(urlMatches.join(' '));
      if (lookalike.length > 0) {
        results.push({
          ruleCode: 'LOOKALIKE_DOMAIN',
          title: 'Possible lookalike domain detected',
          severity: 'HIGH',
          description: `A domain in the message closely resembles a well-known brand but may be spoofed (${lookalike.slice(0, 2).join(', ')}). Check spelling carefully before interacting.`,
          scoreWeight: 20,
        });
      }
    }
  }

  if (/[A-Z]{4,}/.test(text) && (text.match(/[A-Z]/g)?.length ?? 0) / text.length > 0.2) {
    results.push({
      ruleCode: 'EXCESSIVE_CAPS',
      title: 'Excessive capitalisation detected',
      severity: 'LOW',
      description: 'Heavy use of capital letters is a common attention-grabbing tactic in scam messages. Legitimate organisations typically write in normal case.',
      scoreWeight: 6,
    });
  }

  return results;
}

function analyzeUrl(content: string): RuleResult[] {
  const results: RuleResult[] = [];
  const url = content.trim();

  if (url.length === 0) return results;

  if (!isHttps(url)) {
    results.push({
      ruleCode: 'NO_HTTPS',
      title: 'Connection is not encrypted (no HTTPS)',
      severity: 'MEDIUM',
      description: 'This URL does not use HTTPS. While HTTPS alone does not guarantee safety, its absence means data between you and the site is not encrypted. Avoid entering any personal information.',
      scoreWeight: 12,
    });
  }

  const shortened = matchPatterns(url, SUSPICIOUS_URL_PATTERNS);
  if (shortened.length > 0) {
    results.push({
      ruleCode: 'URL_SHORTENER',
      title: 'Shortened URL detected',
      severity: 'MEDIUM',
      description: `This URL uses a link shortening service (${shortened[0]}). Shortened links hide the true destination, making them popular in phishing campaigns.`,
      scoreWeight: 15,
    });
  }

  const lookalike = findLookalikeDomains(url);
  if (lookalike.length > 0) {
    results.push({
      ruleCode: 'LOOKALIKE_DOMAIN',
      title: 'Possible lookalike domain detected',
      severity: 'HIGH',
      description: `This domain closely resembles a well-known brand but may be spoofed (${lookalike.slice(0, 2).join(', ')}). Scammers register misspelled domains to trick visitors.`,
      scoreWeight: 28,
    });
  }

  if (hasIpAddressUrl(url)) {
    results.push({
      ruleCode: 'IP_ADDRESS_URL',
      title: 'URL uses a raw IP address',
      severity: 'HIGH',
      description: 'This URL points to a raw IP address instead of a domain name. Legitimate websites almost always use domain names. This is a strong indicator of a suspicious site.',
      scoreWeight: 22,
    });
  }

  if (hasSubdomainExcess(url)) {
    results.push({
      ruleCode: 'EXCESSIVE_SUBDOMAINS',
      title: 'Unusually long subdomain chain',
      severity: 'MEDIUM',
      description: 'This URL has an unusually deep subdomain structure. Scammers use this to hide the real domain inside a long string that looks legitimate at a glance.',
      scoreWeight: 12,
    });
  }

  const suspiciousTld = /\.(tk|xyz|cc|top|gq|ml|cf|info|biz)$/i.test(url);
  if (suspiciousTld) {
    results.push({
      ruleCode: 'SUSPICIOUS_TLD',
      title: 'Top-level domain often abused',
      severity: 'LOW',
      description: 'This URL ends in a top-level domain that is frequently used in scam campaigns because it is cheap or free to register. This alone does not prove the site is malicious.',
      scoreWeight: 8,
    });
  }

  if (/@/.test(url) || /data:/i.test(url)) {
    results.push({
      ruleCode: 'URL_WITH_CREDENTIALS_OR_DATA',
      title: 'URL contains embedded credentials or data scheme',
      severity: 'HIGH',
      description: 'This URL contains an @ symbol or a data: scheme, which can be used to obscure the real destination or embed malicious content directly.',
      scoreWeight: 20,
    });
  }

  if (results.length === 0) {
    results.push({
      ruleCode: 'NO_MAJOR_INDICATORS',
      title: 'No major warning signs detected',
      severity: 'LOW',
      description: 'No significant heuristic warning signs were found. This does not prove the URL is safe. Always confirm you reached the site through a trusted source.',
      scoreWeight: 0,
    });
  }

  return results;
}

export function analyzeContent(type: ScanType, content: string): AnalysisResult {
  const rules = type === 'MESSAGE' ? analyzeMessage(content) : analyzeUrl(content);
  const findings: Finding[] = rules.map((r) => ({
    ruleCode: r.ruleCode,
    title: r.title,
    severity: r.severity,
    description: r.description,
  }));

  let rawScore = rules.reduce((sum, r) => sum + r.scoreWeight, 0);
  // Add small baseline so empty-looking content still registers
  if (rawScore === 0 && content.trim().length > 0) rawScore = 5;
  const riskScore = Math.min(100, Math.max(0, Math.round(rawScore)));

  let riskLevel: RiskLevel;
  if (riskScore >= 75) riskLevel = 'VERY_HIGH';
  else if (riskScore >= 50) riskLevel = 'HIGH';
  else if (riskScore >= 25) riskLevel = 'MEDIUM';
  else riskLevel = 'LOW';

  return { findings, riskScore, riskLevel };
}

export function buildRecommendation(riskLevel: RiskLevel, type: ScanType): string {
  if (riskLevel === 'VERY_HIGH') {
    return 'Do not respond, click any links, or share any information. Delete the message and report it to your local cybercrime authority or telecom provider.';
  }
  if (riskLevel === 'HIGH') {
    return 'Do not act on this message without independent verification. Contact the organisation using details from their official website or a trusted source — not the contact details in this message.';
  }
  if (riskLevel === 'MEDIUM') {
    return 'Proceed with caution. Verify any claims independently before taking action. Never share credentials, OTPs, or payment details in response to an unsolicited message.';
  }
  return 'Few warning signs were detected. A low-risk result does not prove the message is safe. Stay alert and verify through official channels when in doubt.';
}
