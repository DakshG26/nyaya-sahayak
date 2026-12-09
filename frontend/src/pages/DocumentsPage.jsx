import { useState } from "react";
import { Download, FileText, Search } from "lucide-react";
import PageShell from "../components/layout/PageShell";
import GovCard from "../components/ui/GovCard";
import GovButton from "../components/ui/GovButton";
import { useTTS } from "../hooks/useTTS";

const TEMPLATES = [
  {
    id: "rti",
    title: "RTI Application Form (Form A)",
    act: "Right to Information Act, 2005 — Section 6(1)",
    summary: "Request official public records from any Central or State Public Information Officer (PIO).",
    filename: "RTI_Application_Template.txt",
    content: `APPLICATION FOR INFORMATION UNDER SECTION 6(1) OF THE RTI ACT, 2005

To,
The Public Information Officer (PIO),
[Name of Department / Office]
[Address]

1. Full Name of Applicant: ___________________________
2. Address: _________________________________________
3. Particulars of Information Required:
   (a) Subject matter: ______________________________
   (b) Period to which information relates: _________
   (c) Specific details: ____________________________
4. Application Fee: Rs. 10/- paid via IPO / DD / Online.
5. BPL Category: Yes / No (Attach proof if Yes).

Date: ______________          Signature: ______________`,
  },
  {
    id: "fir",
    title: "Police Complaint / Zero FIR Draft",
    act: "Bharatiya Nagarik Suraksha Sanhita, 2023 — Section 173",
    summary: "Written complaint format to report a cognizable offence at any police station.",
    filename: "Police_Complaint_FIR_Draft.txt",
    content: `To,
The Station House Officer (SHO),
[Police Station Name], [District]

Subject: Complaint regarding [brief nature of offence]

Respected Sir/Madam,
I, [Full Name], residing at [Address], Phone [Number], state as follows:
1. Date, time, and place of incident: _______________
2. Details of the incident: _________________________
3. Details of accused/witnesses (if known): _________

I request you to register an FIR under the appropriate provisions of law and provide a free copy of the FIR.

Date: ______________          Signature: ______________`,
  },
  {
    id: "consumer",
    title: "Consumer Complaint Format",
    act: "Consumer Protection Act, 2019 — Section 35",
    summary: "File a complaint before the District Consumer Disputes Redressal Commission.",
    filename: "Consumer_Complaint_Draft.txt",
    content: `BEFORE THE DISTRICT CONSUMER DISPUTES REDRESSAL COMMISSION AT [DISTRICT]

Complainant: [Name & Address]
Opposite Party: [Seller / Service Provider Name & Address]

Subject: Complaint for deficiency in service / defective goods

1. Details of purchase/service & invoice no.: _______
2. Grievance & date of cause of action: _____________
3. Relief sought (refund / replacement / compensation):

Date: ______________          Signature: ______________`,
  },
  {
    id: "legal-aid",
    title: "Free Legal Aid Application (NALSA)",
    act: "Legal Services Authorities Act, 1987 — Section 12",
    summary: "Apply for free legal representation through District/State Legal Services Authority.",
    filename: "NALSA_Legal_Aid_Application.txt",
    content: `APPLICATION FOR FREE LEGAL SERVICES

To,
The Secretary,
District Legal Services Authority (DLSA), [District]

1. Name & Age: _____________________________________
2. Address & Phone: ________________________________
3. Eligibility Category (Woman / Child / SC-ST / PwD / Low Income / Custody):
4. Brief description of legal matter: _______________

Date: ______________          Signature: ______________`,
  },
];

function downloadTemplate(template) {
  const blob = new Blob([template.content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = template.filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function DocumentsPage({ activeTab, onTabChange }) {
  const [query, setQuery] = useState("");
  const [previewId, setPreviewId] = useState(null);
  const { speak } = useTTS();

  const filtered = TEMPLATES.filter(
    (item) =>
      item.title.toLowerCase().includes(query.toLowerCase()) ||
      item.act.toLowerCase().includes(query.toLowerCase()) ||
      item.summary.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <PageShell showSidebar={true} activeTab={activeTab} onTabChange={onTabChange}>
      <div style={{ maxWidth: 1000, margin: "0 auto", padding: "12px 0 32px" }}>
        <div style={{ marginBottom: 20 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "var(--navy)", margin: 0 }}>
            Legal Documents & Templates
          </h1>
          <p style={{ color: "var(--text-secondary)", marginTop: 8 }}>
            Download ready-to-fill Indian legal application drafts for RTI, FIR, Consumer, and Free Legal Aid.
          </p>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
            padding: "10px 14px",
            borderRadius: 10,
            border: "1px solid var(--border)",
            backgroundColor: "var(--bg-surface)",
            marginBottom: 20,
          }}
        >
          <Search size={18} aria-hidden="true" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search templates (e.g., RTI, FIR, Consumer, NALSA)..."
            aria-label="Search legal templates"
            style={{
              flex: 1,
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: 14,
              color: "var(--text-primary)",
            }}
          />
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {filtered.map((item) => (
            <GovCard
              key={item.id}
              title={item.title}
              subtitle={item.act}
              icon={FileText}
              accentColor="#003580"
            >
              <p style={{ margin: "0 0 14px", color: "var(--text-secondary)", fontSize: 14 }}>
                {item.summary}
              </p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <GovButton
                  variant="primary"
                  onClick={() => {
                    downloadTemplate(item);
                    speak(`Downloading ${item.title}`);
                  }}
                >
                  <Download size={16} /> Download Template
                </GovButton>
                <GovButton
                  variant="secondary"
                  onClick={() => setPreviewId(previewId === item.id ? null : item.id)}
                >
                  {previewId === item.id ? "Hide Preview" : "Preview Draft"}
                </GovButton>
              </div>
              {previewId === item.id && (
                <pre
                  style={{
                    marginTop: 14,
                    padding: 14,
                    borderRadius: 8,
                    backgroundColor: "var(--bg-surface-2)",
                    border: "1px solid var(--border)",
                    fontSize: 13,
                    whiteSpace: "pre-wrap",
                    overflowX: "auto",
                  }}
                >
                  {item.content}
                </pre>
              )}
            </GovCard>
          ))}
        </div>
      </div>
    </PageShell>
  );
}
