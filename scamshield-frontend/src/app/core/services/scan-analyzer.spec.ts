import { analyzeContent, buildRecommendation } from './scan-analyzer';
import { ScanType } from '../models/scan.models';

describe('analyzeContent', () => {
  describe('MESSAGE type', () => {
    it('should return LOW risk for a benign message', () => {
      const result = analyzeContent('MESSAGE', 'Hi, are we still meeting tomorrow at 10am?');
      expect(result.riskLevel).toBe('LOW');
      expect(result.riskScore).toBeLessThan(25);
    });

    it('should detect urgent language', () => {
      const result = analyzeContent(
        'MESSAGE',
        'URGENT: Your account expires in 24 hours. Act now to avoid suspension!',
      );
      expect(result.findings.some((f) => f.ruleCode === 'URGENT_LANGUAGE')).toBe(true);
      expect(result.riskScore).toBeGreaterThanOrEqual(25);
    });

    it('should detect credential requests', () => {
      const result = analyzeContent(
        'MESSAGE',
        'Please send your OTP and password to verify your account.',
      );
      expect(result.findings.some((f) => f.ruleCode === 'CREDENTIAL_REQUEST')).toBe(true);
      expect(result.riskLevel).not.toBe('LOW');
    });

    it('should detect financial requests', () => {
      const result = analyzeContent(
        'MESSAGE',
        'Congratulations! You won $5000. Pay a $50 processing fee to claim your prize.',
      );
      expect(result.findings.some((f) => f.ruleCode === 'FINANCIAL_REQUEST')).toBe(true);
      expect(result.riskLevel).not.toBe('LOW');
    });

    it('should detect impersonation', () => {
      const result = analyzeContent(
        'MESSAGE',
        'This is your bank. Contact our agent immediately regarding your account.',
      );
      expect(result.findings.some((f) => f.ruleCode === 'IMPERSONATION')).toBe(true);
    });

    it('should detect job scam patterns', () => {
      const result = analyzeContent(
        'MESSAGE',
        'Work from home job offer! Earn $500 weekly. Pay a registration fee to start.',
      );
      expect(result.findings.some((f) => f.ruleCode === 'JOB_SCAM_PATTERN')).toBe(true);
    });

    it('should detect embedded links', () => {
      const result = analyzeContent(
        'MESSAGE',
        'Click here to verify: http://amazom-secure.com/verify',
      );
      expect(result.findings.some((f) => f.ruleCode === 'EMBEDDED_LINK')).toBe(true);
      expect(result.findings.some((f) => f.ruleCode === 'LOOKALIKE_DOMAIN')).toBe(true);
    });

    it('should return no findings for empty content', () => {
      const result = analyzeContent('MESSAGE', '');
      expect(result.findings.length).toBe(0);
    });

    it('should cap risk score at 100', () => {
      const result = analyzeContent(
        'MESSAGE',
        'URGENT! FINAL WARNING! Your bank account is suspended. Send your OTP, password, and $500 immediately via Bitcoin to amazom-secure.com/bitcoin or your funds will be locked forever. Act now! Pay the processing fee! Congratulations you have been selected!',
      );
      expect(result.riskScore).toBeLessThanOrEqual(100);
    });
  });

  describe('URL type', () => {
    it('should flag non-HTTPS URLs', () => {
      const result = analyzeContent('URL', 'http://example.com');
      expect(result.findings.some((f) => f.ruleCode === 'NO_HTTPS')).toBe(true);
    });

    it('should not flag HTTPS URLs for no-HTTPS', () => {
      const result = analyzeContent('URL', 'https://example.com');
      expect(result.findings.some((f) => f.ruleCode === 'NO_HTTPS')).toBe(false);
    });

    it('should detect URL shorteners', () => {
      const result = analyzeContent('URL', 'https://bit.ly/abc123');
      expect(result.findings.some((f) => f.ruleCode === 'URL_SHORTENER')).toBe(true);
    });

    it('should detect lookalike domains', () => {
      const result = analyzeContent('URL', 'https://amazom-login.com');
      expect(result.findings.some((f) => f.ruleCode === 'LOOKALIKE_DOMAIN')).toBe(true);
    });

    it('should detect IP address URLs', () => {
      const result = analyzeContent('URL', 'http://192.168.1.5/login');
      expect(result.findings.some((f) => f.ruleCode === 'IP_ADDRESS_URL')).toBe(true);
    });

    it('should return NO_MAJOR_INDICATORS for a clean HTTPS URL', () => {
      const result = analyzeContent('URL', 'https://example.com');
      expect(result.findings.some((f) => f.ruleCode === 'NO_MAJOR_INDICATORS')).toBe(true);
      expect(result.riskLevel).toBe('LOW');
    });
  });

  describe('risk level thresholds', () => {
    it('should classify scores 0-24 as LOW', () => {
      const result = analyzeContent('MESSAGE', 'hello there');
      expect(result.riskLevel).toBe('LOW');
    });

    it('should classify scores 75+ as VERY_HIGH', () => {
      const result = analyzeContent(
        'URL',
        'http://bit.ly/redirect-to-amazom-login.tk@192.168.1.5',
      );
      expect(result.riskScore).toBeGreaterThanOrEqual(75);
      expect(result.riskLevel).toBe('VERY_HIGH');
    });
  });
});

describe('buildRecommendation', () => {
  it('should return strong warning for VERY_HIGH', () => {
    const rec = buildRecommendation('VERY_HIGH', 'MESSAGE');
    expect(rec).toContain('Do not respond');
  });

  it('should return verification guidance for HIGH', () => {
    const rec = buildRecommendation('HIGH', 'MESSAGE');
    expect(rec).toContain('independent verification');
  });

  it('should return cautionary guidance for MEDIUM', () => {
    const rec = buildRecommendation('MEDIUM', 'MESSAGE');
    expect(rec).toContain('caution');
  });

  it('should include non-guarantee language for LOW', () => {
    const rec = buildRecommendation('LOW', 'MESSAGE');
    expect(rec).toContain('does not prove');
  });
});
