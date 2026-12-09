import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, BookOpen, CheckCircle2, MessageSquare } from "lucide-react";
import PageShell from "../components/layout/PageShell";
import GovCard from "../components/ui/GovCard";
import GovButton from "../components/ui/GovButton";
import { LEGAL_TOPICS } from "../constants/legalTopics";
import { useTTS } from "../hooks/useTTS";

const TOPIC_GUIDES = {
  rti: {
    steps: [
      "Write a simple application on plain paper or use the RTI Form A template.",
      "Address it to the Public Information Officer (PIO) of the concerned department.",
      "Pay Rs. 10 fee via Indian Postal Order, Demand Draft, or online RTI portal (exempt for BPL).",
      "Receive reply within 30 days (48 hours if life or liberty is involved).",
    ],
    sampleQuestion: "How do I file an RTI application and what if I don't get a reply in 30 days?",
  },
  property: {
    steps: [
      "Verify title deed, encumbrance certificate, and mutation records at the sub-registrar office.",
      "Ensure sale/gift/lease agreements are stamped and registered under the Registration Act.",
      "For tenant/landlord disputes, keep rent receipts and written notices.",
    ],
    sampleQuestion: "What documents are needed to verify property ownership before buying?",
  },
  consumer: {
    steps: [
      "Collect invoice, warranty card, and written complaint/email sent to the seller.",
      "File a complaint online via e-Daakhil (edaakhil.nic.in) or District Consumer Commission.",
      "Claims up to Rs. 50 lakh go to District Commission; no lawyer is mandatory.",
    ],
    sampleQuestion: "How can I file a consumer complaint for a defective product or refund?",
  },
  family: {
    steps: [
      "Gather marriage certificate, identity/address proof, and relevant records.",
      "For maintenance or domestic violence, approach Family Court or Protection Officer.",
      "Free mediation and legal aid are available through District Legal Services Authority (1516).",
    ],
    sampleQuestion: "What are the legal rights for maintenance and protection in family disputes?",
  },
  labour: {
    steps: [
      "Keep appointment letter, salary slips, attendance, and bank statements.",
      "For unpaid wages or wrongful termination, file a complaint with the Labour Commissioner.",
      "Minimum wages, PF, and gratuity rights are enforceable under central/state labour laws.",
    ],
    sampleQuestion: "What can an employee do if an employer withholds salary or terminates unfairly?",
  },
  disability: {
    steps: [
      "Apply for UDID card (swavlambancard.gov.in) with medical board disability certificate.",
      "RPWD Act, 2016 guarantees 4% reservation in government jobs and 5% in higher education.",
      "Report accessibility or discrimination violations to the State Commissioner for PwDs.",
    ],
    sampleQuestion: "What rights and reservations are guaranteed under the RPWD Act 2016?",
  },
  schemes: {
    steps: [
      "Keep Aadhaar, bank passbook, income/caste/ration card ready.",
      "Check eligibility on myscheme.gov.in or nearest Common Service Centre (CSC).",
      "Track DBT payments and file grievances on CPGRAMS if benefits are delayed.",
    ],
    sampleQuestion: "How do I check eligibility and apply for PM government welfare schemes?",
  },
  fir: {
    steps: [
      "Report any cognizable offence at the nearest police station; Zero FIR can be filed anywhere.",
      "Police must register FIR under BNSS Section 173 and give you a free copy immediately.",
      "If police refuse, send the complaint in writing to the Superintendent of Police (SP) or Magistrate.",
    ],
    sampleQuestion: "What can I do if police refuse to register my FIR?",
  },
};

export default function TopicDetailPage({ activeTab, onTabChange, onQuickAsk }) {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const { speak } = useTTS();

  const topic = LEGAL_TOPICS.find((t) => t.id === topicId) || LEGAL_TOPICS[0];
  const guide = TOPIC_GUIDES[topic.id] || TOPIC_GUIDES.rti;

  return (
    <PageShell showSidebar={true} activeTab={activeTab} onTabChange={onTabChange}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "12px 0 32px" }}>
        <button
          type="button"
          onClick={() => navigate("/")}
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            background: "transparent",
            border: "none",
            color: "var(--navy)",
            cursor: "pointer",
            fontWeight: 600,
            marginBottom: 16,
            padding: 0,
          }}
        >
          <ArrowLeft size={16} /> Back to Dashboard
        </button>

        <GovCard
          title={`${topic.labelHindi} · ${topic.labelEnglish}`}
          subtitle={topic.act}
          icon={BookOpen}
          accentColor="#003580"
        >
          <p style={{ margin: "0 0 18px", color: "var(--text-secondary)", fontSize: 15, lineHeight: 1.7 }}>
            {topic.description || `Step-by-step citizen guide under ${topic.act}.`}
          </p>

          <h2 style={{ fontSize: 16, fontWeight: 700, color: "var(--navy)", margin: "0 0 12px" }}>
            Key Steps & Citizen Rights
          </h2>
          <ul style={{ margin: "0 0 22px", paddingLeft: 0, listStyle: "none", display: "grid", gap: 10 }}>
            {guide.steps.map((step, idx) => (
              <li
                key={idx}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  gap: 10,
                  padding: "10px 12px",
                  borderRadius: 8,
                  backgroundColor: "var(--bg-surface-2)",
                  border: "1px solid var(--border)",
                  fontSize: 14,
                }}
              >
                <CheckCircle2 size={18} style={{ color: "#046A38", flexShrink: 0, marginTop: 2 }} />
                <span>{step}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <GovButton
              variant="primary"
              onClick={() => onQuickAsk?.(guide.sampleQuestion)}
            >
              <MessageSquare size={16} /> Ask AI about {topic.labelEnglish}
            </GovButton>
            <GovButton
              variant="secondary"
              onClick={() => speak(`${topic.labelEnglish}. ${guide.steps.join(" ")}`)}
            >
              Read Aloud
            </GovButton>
            <GovButton variant="secondary" onClick={() => navigate("/documents")}>
              View Templates
            </GovButton>
          </div>
        </GovCard>
      </div>
    </PageShell>
  );
}
