"use client";

import React, { useState, useEffect } from "react";
import { Mail, Clock, Inbox, ChevronRight, User, Sparkles } from "lucide-react";
import styles from "./EmailDashboard.module.css";

interface EmailLog {
  id: string;
  to: string;
  subject: string;
  body: string;
  sentAt: string;
}

export default function EmailDashboard() {
  const [emails, setEmails] = useState<EmailLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEmail, setSelectedEmail] = useState<EmailLog | null>(null);

  const fetchEmails = async () => {
    try {
      const res = await fetch("/api/emails");
      if (res.ok) {
        const data = await res.json();
        setEmails(data.emails);
        if (data.emails.length > 0 && !selectedEmail) {
          setSelectedEmail(data.emails[0]);
        }
      }
    } catch (err) {
      console.error("Failed to fetch simulated emails:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmails();
  }, []);

  return (
    <div className="container animate-fade" style={{ paddingTop: "20px" }}>
      <div className={styles.header}>
        <div className={styles.headerTitle}>
          <Sparkles className={styles.sparkleIcon} size={24} />
          <h1>Simulated Email Outbox</h1>
        </div>
        <p>
          TalentFlow includes a simulated email notification outbox. Inspect emails triggered by registration, job applications, or status updates in real-time.
        </p>
      </div>

      {loading ? (
        <div className={styles.loadingContainer}>
          <div className={styles.spinner}></div>
          <p>Loading email logs...</p>
        </div>
      ) : emails.length === 0 ? (
        <div className={`${styles.emptyState} glass-panel`}>
          <Inbox size={48} className={styles.emptyIcon} />
          <h3>No Emails Sent Yet</h3>
          <p>Once users register, apply for jobs, or change applicant statuses, simulated email records will populate here instantly.</p>
        </div>
      ) : (
        <div className={styles.layout}>
          {/* Left list of emails */}
          <div className={`${styles.emailListCard} glass-panel`}>
            <div className={styles.listHeader}>
              <h3>Sent Mailbox ({emails.length})</h3>
              <button onClick={fetchEmails} className="btn btn-secondary btn-sm" style={{ padding: "6px 12px", fontSize: "0.85rem" }}>
                Refresh Outbox
              </button>
            </div>
            
            <div className={styles.emailList}>
              {emails.map((email) => {
                const isSelected = selectedEmail?.id === email.id;
                return (
                  <div
                    key={email.id}
                    className={`${styles.emailItem} ${isSelected ? styles.selectedItem : ""}`}
                    onClick={() => setSelectedEmail(email)}
                  >
                    <div className={styles.emailItemHeader}>
                      <span className={styles.recipient}>
                        <User size={14} />
                        {email.to}
                      </span>
                      <span className={styles.time}>
                        <Clock size={12} />
                        {new Date(email.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <h4 className={styles.subject}>{email.subject}</h4>
                    <p className={styles.preview}>{email.body.substring(0, 80)}...</p>
                    <ChevronRight className={styles.itemChevron} size={16} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right email details body */}
          <div className={`${styles.emailDetailCard} glass-panel`}>
            {selectedEmail ? (
              <div className={styles.detailContainer}>
                <div className={styles.detailHeader}>
                  <div className={styles.detailMetaRow}>
                    <span className={styles.detailLabel}>To:</span>
                    <strong style={{ color: "#fff" }}>{selectedEmail.to}</strong>
                  </div>
                  <div className={styles.detailMetaRow}>
                    <span className={styles.detailLabel}>Sent:</span>
                    <span style={{ fontSize: "0.9rem" }}>
                      {new Date(selectedEmail.sentAt).toLocaleString()}
                    </span>
                  </div>
                  <div className={styles.detailSubjectBox}>
                    <Mail size={18} className={styles.mailIcon} />
                    <h2>{selectedEmail.subject}</h2>
                  </div>
                </div>

                <div className={styles.detailBody}>
                  {selectedEmail.body.split("\n").map((line, idx) => (
                    <p key={idx} className={styles.bodyLine}>
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            ) : (
              <div className={styles.selectPrompt}>
                <Mail size={40} className={styles.promptIcon} />
                <p>Select an email from the left sidebar to view its complete header contents and body message.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
