import { Component } from '@angular/core';
import { IconComponent } from '../../shared/components/icon/icon.component';
import { RouterLink } from '@angular/router';
import { BookOpen,
  Zap,
  KeyRound,
  Link2,
  Briefcase,
  Building2,
  Search,
  ScanSearch,
  ArrowRight, } from 'lucide-angular';
import { PageHeaderComponent } from '../../shared/components/page-header/page-header.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';

interface GuideSection {
  id: string;
  title: string;
  icon: typeof BookOpen;
  description: string;
  examples: string[];
  tips: string[];
}

@Component({
  selector: 'app-safety-guide',
  imports: [IconComponent, RouterLink, PageHeaderComponent, DisclaimerComponent],
  templateUrl: './safety-guide.component.html',
  styleUrl: './safety-guide.component.scss',
})
export class SafetyGuideComponent {
  bookIcon = BookOpen;
  zapIcon = Zap;
  keyIcon = KeyRound;
  linkIcon = Link2;
  briefcaseIcon = Briefcase;
  buildingIcon = Building2;
  searchIcon = Search;
  scanIcon = ScanSearch;
  arrowIcon = ArrowRight;

  sections: GuideSection[] = [
    {
      id: 'urgency',
      title: 'Urgent messages and pressure tactics',
      icon: Zap,
      description:
        'Scammers create false urgency to make you act before you have time to think or verify. Genuine organisations give you reasonable time to make decisions.',
      examples: [
        '"Your account will be suspended within 24 hours unless you verify now."',
        '"This offer expires tonight — respond immediately to claim your prize."',
        '"Final notice: legal action will be taken if you do not pay today."'
  ],
      tips: [
        'Slow down. Urgency is a tactic, not a deadline.',
        'Contact the organisation independently using details from their official website.',
        'Do not let threats or pressure rush you into sharing information or making payments.'
  ],
    },
    {
      id: 'credentials',
      title: 'OTP, password, and payment requests',
      icon: KeyRound,
      description:
        'Legitimate organisations never ask for your password, one-time passcode (OTP), PIN, or full card details via SMS, email, or social media.',
      examples: [
        '"We sent you a code. Please reply with it to confirm your identity."',
        '"Your card has been flagged. Confirm your CVV and card number to unlock it."',
        '"Enter your password to prevent account closure."'
  ],
      tips: [
        'Never share an OTP or verification code with anyone — not even someone claiming to be from your bank.',
        'No legitimate service will ask for your full password or card details by message.',
        'If you shared credentials, change your password immediately and contact the organisation.'
  ],
    },
    {
      id: 'domains',
      title: 'Suspicious domains and misleading links',
      icon: Link2,
      description:
        'Scammers register lookalike domains, use link shorteners, and hide destinations to trick you into visiting fake websites that steal your information.',
      examples: [
        'A link that looks like "amazom-secure.com" instead of "amazon.com".',
        'Shortened links (e.g. bit.ly/abc123) that hide the real destination.',
        'A link that shows "your-bank.com" as text but actually points somewhere else.'
  ],
      tips: [
        'Type a known website address directly into your browser instead of clicking links in messages.',
        'Check spelling carefully — scammers swap letters (e.g. "o" for "0", "m" for "rn").',
        'HTTPS (the padlock icon) does not guarantee a site is legitimate — scammers use it too.'
  ],
    },
    {
      id: 'job-scams',
      title: 'Fake job offers and upfront-fee requests',
      icon: Briefcase,
      description:
        'Employment scams promise high pay for minimal work and often demand an upfront fee for training, equipment, or registration. Real employers do not charge you to work.',
      examples: [
        '"Earn $500/day working from home — pay a $50 registration fee to start."',
        '"You have been selected for a data entry role. Send $100 for training materials."',
        '"We need a personal assistant. We will send you a check to buy equipment."'
  ],
      tips: [
        'Never pay a fee to get a job — legitimate employers do not ask for upfront payments.',
        'Be wary of offers that promise high pay for minimal work or no interview.',
        'Research the company independently and verify the job posting on official channels.'
  ],
    },
    {
      id: 'impersonation',
      title: 'Impersonation of banks, employers, and delivery services',
      icon: Building2,
      description:
        'Scammers pretend to be trusted organisations — your bank, a delivery service, your employer, or a government agency — to exploit that trust.',
      examples: [
        '"DHL: Your package is on hold. Pay a customs fee to release it."',
        '"Your bank: Suspicious activity detected. Click here to verify your account."',
        '"HR Department: Please review the attached document urgently."'
  ],
      tips: [
        'Verify by contacting the organisation through independently obtained official details — never use the contact information in the suspicious message.',
        'Delivery services do not charge customs fees via SMS with payment links.',
        'Banks will never ask you to transfer money to a "safe account".'
  ],
    },
    {
      id: 'verify',
      title: 'How to verify a message independently',
      icon: Search,
      description:
        'The single most effective defence against scams is independent verification — confirming a message through a channel you trust, not the one the message provides.',
      examples: [
        'If a message claims to be from your bank, call the number on the back of your card.',
        'If a delivery notification appears, check your order status in the original app or website.',
        'If an email claims to be from your employer, contact your IT or HR team directly.'
  ],
      tips: [
        'Always use contact details you obtained independently — from an official website, card, or document.',
        'Do not call phone numbers or click links provided in the suspicious message itself.',
        'When in doubt, do nothing. A legitimate organisation will understand your caution.'
  ],
    }
  ];
}
