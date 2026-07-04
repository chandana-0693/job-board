"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import Link from "next/link";
import { MapPin, Briefcase, Calendar, Building, DollarSign, ArrowLeft, Send, CheckCircle, FileText, AlertCircle } from "lucide-react";
import styles from "./JobDetailPage.module.css";

interface Job {
  id: string;
  title: string;
  description: string;
  requirements: string;
  benefits: string | null;
  location: string;
  salaryRange: string;
  jobType: string;
  experienceLevel: string;
  companyName: string;
  employer: {
    email: string;
    profile: {
      companyName?: string;
      companyWebsite?: string;
    } | null;
  };
  createdAt: string;
}

export default function JobDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();

  const [job, setJob] = useState<Job | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Application Modal States
  const [showModal, setShowModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [applySuccess, setApplySuccess] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);

  // Load job details
  useEffect(() => {
    async function loadJob() {
      try {
        const res = await fetch(`/api/jobs/${id}`);
        if (res.ok) {
          const data = await res.json();
          setJob(data.job);
        } else {
          setError("Job not found");
        }
      } catch (err) {
        setError("Failed to connect to server");
      } finally {
        setLoading(false);
      }
    }
    loadJob();
  }, [id]);

  // Check if candidate already applied to this job
  useEffect(() => {
    if (user && user.role === "CANDIDATE") {
      async function checkApplied() {
        try {
          const res = await fetch("/api/applications");
          if (res.ok) {
            const data = await res.json();
            const alreadyApplied = data.applications.some(
              (app: any) => app.jobId === id
            );
            setHasApplied(alreadyApplied);
          }
        } catch (err) {
          console.error("Failed to fetch applications:", err);
        }
      }
      checkApplied();
    }
  }, [id, user]);

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApplyError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("jobId", id);
    formData.append("coverLetter", coverLetter);
    if (resumeFile) {
      formData.append("resume", resumeFile);
    }

    try {
      const res = await fetch("/api/applications", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setApplySuccess(true);
        setHasApplied(true);
        setCoverLetter("");
        setResumeFile(null);
      } else {
        setApplyError(data.error || "Failed to submit application.");
      }
    } catch (err) {
      setApplyError("An unexpected error occurred. Please check your network.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="container" style={{ padding: "80px 0", textAlign: "center" }}>
        <h2>Job Opening Not Found</h2>
        <p style={{ color: "var(--text-secondary)", margin: "16px 0" }}>{error || "The job posting you are looking for does not exist or has expired."}</p>
        <Link href="/jobs" className="btn btn-primary">
          Back to Listings
        </Link>
      </div>
    );
  }

  return (
    <div className="container animate-fade" style={{ paddingTop: "20px" }}>
      {/* Back Button */}
      <Link href="/jobs" className={styles.backLink}>
        <ArrowLeft size={16} />
        Back to Job Search
      </Link>

      <div className={styles.layout}>
        {/* Main Details Panel */}
        <section className={styles.mainContent}>
          {/* Header Card */}
          <div className={`${styles.headerCard} glass-panel`}>
            <div className={styles.badges}>
              <span className="badge badge-interviewing">
                {job.jobType.replace("_", " ")}
              </span>
              <span className="badge badge-pending">
                {job.experienceLevel}
              </span>
            </div>
            <h1>{job.title}</h1>
            <div className={styles.companyInfo}>
              <Building size={18} />
              <span className={styles.companyName}>{job.companyName}</span>
              {job.employer.profile?.companyWebsite && (
                <a
                  href={job.employer.profile.companyWebsite}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.websiteLink}
                >
                  Visit Website
                </a>
              )}
            </div>

            <div className={styles.headerDetails}>
              <div className={styles.headerDetailItem}>
                <MapPin size={16} />
                <span>{job.location}</span>
              </div>
              <div className={styles.headerDetailItem}>
                <DollarSign size={16} />
                <span>{job.salaryRange}</span>
              </div>
              <div className={styles.headerDetailItem}>
                <Calendar size={16} />
                <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Job Description */}
          <div className={`${styles.detailCard} glass-panel`}>
            <h2>Job Description</h2>
            <div className={styles.richText}>
              {job.description.split("\n").map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>

          {/* Job Requirements */}
          <div className={`${styles.detailCard} glass-panel`}>
            <h2>Requirements</h2>
            <div className={styles.richText}>
              {job.requirements.split("\n").map((req, idx) => (
                <p key={idx}>{req}</p>
              ))}
            </div>
          </div>

          {/* Job Benefits */}
          {job.benefits && (
            <div className={`${styles.detailCard} glass-panel`}>
              <h2>Benefits & Compensation</h2>
              <div className={styles.richText}>
                {job.benefits.split("\n").map((ben, idx) => (
                  <p key={idx}>{ben}</p>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Sidebar Summary & Call To Action */}
        <aside className={styles.sidebar}>
          <div className={`${styles.actionCard} glass-panel`}>
            <h3>Job Overview</h3>
            
            <div className={styles.overviewList}>
              <div className={styles.overviewItem}>
                <div className={styles.overviewIcon}><DollarSign size={18} /></div>
                <div>
                  <span>Salary Range</span>
                  <strong>{job.salaryRange}</strong>
                </div>
              </div>
              <div className={styles.overviewItem}>
                <div className={styles.overviewIcon}><MapPin size={18} /></div>
                <div>
                  <span>Location</span>
                  <strong>{job.location}</strong>
                </div>
              </div>
              <div className={styles.overviewItem}>
                <div className={styles.overviewIcon}><Briefcase size={18} /></div>
                <div>
                  <span>Job Type</span>
                  <strong>{job.jobType.replace("_", " ")}</strong>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            {hasApplied ? (
              <div className={styles.appliedSuccessNotice}>
                <CheckCircle size={20} />
                <span>Application Submitted!</span>
              </div>
            ) : user ? (
              user.role === "CANDIDATE" ? (
                <button
                  onClick={() => {
                    setApplySuccess(false);
                    setApplyError("");
                    setShowModal(true);
                  }}
                  className="btn btn-primary"
                  style={{ width: "100%", padding: "14px", fontSize: "1rem" }}
                >
                  Apply Now
                </button>
              ) : (
                <button
                  disabled
                  className="btn btn-secondary"
                  style={{ width: "100%", cursor: "not-allowed" }}
                >
                  Cannot Apply (Employer Account)
                </button>
              )
            ) : (
              <Link
                href={`/login?redirect=/jobs/${job.id}`}
                className="btn btn-primary"
                style={{ width: "100%", padding: "14px", fontSize: "1rem", textAlign: "center" }}
              >
                Sign In to Apply
              </Link>
            )}
          </div>
        </aside>
      </div>

      {/* Application Modal Popup */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={`${styles.modalCard} glass-panel animate-slide-up`}>
            {applySuccess ? (
              <div className={styles.modalSuccess}>
                <CheckCircle className={styles.successIcon} size={64} />
                <h2>Application Sent!</h2>
                <p>Your application for <strong>{job.title}</strong> has been successfully submitted to <strong>{job.companyName}</strong>.</p>
                <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", margin: "10px 0 24px 0" }}>
                  A confirmation email has been logged in your outbox.
                </p>
                <button
                  onClick={() => setShowModal(false)}
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                >
                  Close Window
                </button>
              </div>
            ) : (
              <div>
                <div className={styles.modalHeader}>
                  <h2>Apply for {job.title}</h2>
                  <p>Submit your application details to {job.companyName}</p>
                </div>

                {applyError && (
                  <div className={styles.errorAlert}>
                    <AlertCircle size={18} />
                    <span>{applyError}</span>
                  </div>
                )}

                <form onSubmit={handleApplySubmit} className={styles.modalForm}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="coverLetter">Cover Letter</label>
                    <textarea
                      id="coverLetter"
                      required
                      rows={5}
                      className="form-input"
                      placeholder="Write a brief cover letter explaining why you are a great fit for this role..."
                      value={coverLetter}
                      onChange={(e) => setCoverLetter(e.target.value)}
                      style={{ resize: "vertical" }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="resume">
                      Resume Upload (PDF / Word)
                    </label>
                    <div className={styles.fileUploadContainer}>
                      <FileText size={24} className={styles.fileIcon} />
                      <input
                        id="resume"
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => {
                          if (e.target.files && e.target.files.length > 0) {
                            setResumeFile(e.target.files[0]);
                          }
                        }}
                      />
                      <span className={styles.fileInstructions}>
                        {resumeFile ? resumeFile.name : "Click to upload a new resume file"}
                      </span>
                    </div>
                    {user?.profile?.resumePath && !resumeFile && (
                      <p className={styles.profileResumeNotice}>
                        No file chosen? We will use your default profile resume.
                      </p>
                    )}
                  </div>

                  <div className={styles.modalActions}>
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="btn btn-secondary"
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-primary"
                      disabled={submitting}
                    >
                      {submitting ? (
                        "Submitting..."
                      ) : (
                        <>
                          Submit Application
                          <Send size={16} />
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
