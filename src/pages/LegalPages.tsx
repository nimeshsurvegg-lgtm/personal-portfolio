import { useState } from 'react';
import { FileCheck2 } from 'lucide-react';
import { ContactFormCard } from '../components/ContactFormCard';
import { LegalDocumentLayout } from '../components/LegalDocumentLayout';
import { LEGAL_DOCUMENTS } from '../data/legal';

const PERMISSION_PRESETS = [
  'Educational / research code usage',
  'Project collaboration',
  'Commercial licensing request',
  'Permission / reproduction request',
  'Attribution request',
  'Copyright / IP concern',
  'Privacy concern',
] as const;

export function PrivacyPage() {
  return <LegalDocumentLayout doc={LEGAL_DOCUMENTS.privacy} />;
}

export function TermsPage() {
  return <LegalDocumentLayout doc={LEGAL_DOCUMENTS.terms} />;
}

export function CopyrightPage() {
  return <LegalDocumentLayout doc={LEGAL_DOCUMENTS.copyright} />;
}

export function DisclaimerPage() {
  return <LegalDocumentLayout doc={LEGAL_DOCUMENTS.disclaimer} />;
}

export function PermissionsPage() {
  const [selectedPurpose, setSelectedPurpose] = useState<string>(PERMISSION_PRESETS[0]);

  return (
    <LegalDocumentLayout
      doc={LEGAL_DOCUMENTS.permissions}
      footerExtra={
        <section
          id="permission-request-form"
          aria-labelledby="permission-request-heading"
          className="rounded-3xl border border-[#E85D2A]/30 bg-[#E7E2D6] p-5 text-[#111317] shadow-2xl sm:p-8"
        >
          <div className="mb-5">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] font-semibold tracking-[0.2em] text-[#E85D2A]">
              <FileCheck2 className="h-3.5 w-3.5" />
              WRITTEN PERMISSION &amp; LEGAL REQUEST PORTAL
            </span>
            <h2
              id="permission-request-heading"
              className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#111317] sm:text-3xl"
            >
              REQUEST PERMISSION OR CLARIFICATION
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#525866] sm:text-sm">
              Choose a quick category below to pre-select the request purpose, or pick directly in
              the form. Messages submit securely through the Resend server contact system.
            </p>

            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Permission categories">
              {PERMISSION_PRESETS.map((preset) => {
                const active = selectedPurpose === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setSelectedPurpose(preset)}
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] transition ${
                      active
                        ? 'border-[#111317] bg-[#111317] font-semibold text-[#F4F1EA]'
                        : 'border-[#111317]/20 bg-white text-[#111317] hover:border-[#E85D2A]'
                    }`}
                  >
                    {preset}
                  </button>
                );
              })}
            </div>
          </div>

          <ContactFormCard source="permissions-portal" defaultReason={selectedPurpose} compact />
        </section>
      }
    />
  );
}
