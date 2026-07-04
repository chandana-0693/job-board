"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Briefcase, PlusCircle, Calendar, MapPin, Users, FileText, ChevronDown, ChevronUp, AlertCircle, Save, CheckCircle, Mail, DollarSign } from "lucide-react";
import styles from "./EmployerDashboard.module.css";

interface Job {
  id: string;
  title: string;
  location: string;
  salaryRange: string;
  jobType: string;
  experienceLevel: string;
  createdAt: string;
  _count?: {
    applications: number;
  };
}

interface Application {
  id: string;
  coverLetter: string;
  resumePath: string;
  status: string;
  createdAt: string;
  jobId: string;
  candidate: {
    email: string;
    profile: {
      fullName: string;
      title?: string;
      bio?: string;
      skills?: string;
    } | null;
  };
}

export default function EmployerDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"jobs" | "post">("jobs");
  
  // Job Post Form States
  const [title, setTitle] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [benefits, setBenefits] = useState("");
  const [location, setLocation] = useState("");
  const [salaryRange, setSalaryRange] = useState("");
  const [jobType, setJobType] = useState("FULL_TIME");
  const [experienceLevel, setExperienceLevel] = useState("Mid");
  
  const [formSuccess, setFormSuccess] = useState("");
  const [formError, setFormError] = useState("");
  const [submittingJob, setSubmittingJob] = useState(false);

  // Employer Data States
  const [jobs, setJobs] = useState<Job[]>([]);
  const [applications, setApplications] = useState<Application[]>([]);
  
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [loadingApps, setLoadingApps] = useState(true);
  
  // Expanded job ID for viewing applicants
  const [expandedJobId, setExpandedJobId] = useState<string | null>(null);

  // Auth Guard
  useEffect(() => {
    if (!loading && (!user || user.role !== "EMPLOYER")) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Set default company name from profile
  useEffect(() => {
    if (user?.profile?.companyName) {
      setCompanyName(user.profile.companyName);
    }
  }, [user]);

  // Load jobs and applications
  const loadDashboardData = async () => {
    if (!user || user.role !== "EMPLOYER") return;
    
    setLoadingJobs(true);
    setLoadingApps(true);

    try {
      // Fetch public jobs and filter client-side for simplicity,
      // or we can fetch applications directly and map jobs.
      const jobsRes = await fetch("/api/jobs");
      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        // Filter jobs posted by this employer
        const myJobs = jobsData.jobs.filter((j: any) => j.employerId === user.id);
        setJobs(myJobs);
      }

      const appsRes = await fetch("/api/applications");
      if (appsRes.ok) {
        const appsData = await appsRes.json();
        setApplications(appsData.applications);
      }
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoadingJobs(false);
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setFormSuccess("");
    setSubmittingJob(true);

    const jobData = {
      title,
      description,
      requirements,
      benefits: benefits || null,
      location,
      salaryRange,
      jobType,
      experienceLevel,
      companyName: companyName || user?.profile?.companyName || "Our Company",
    };

    try {
      const res = await fetch("/api/jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(jobData),
      });

      const data = await res.json();
      if (res.ok) {
        setFormSuccess("Job opening posted successfully!");
        // Reset form
        setTitle("");
        setDescription("");
        setRequirements("");
        setBenefits("");
        setLocation("");
        setSalaryRange("");
        setJobType("FULL_TIME");
        setExperienceLevel("Mid");
        
        // Refresh data and switch tabs
        await loadDashboardData();
        setActiveTab("jobs");
      } else {
        setFormError(data.error || "Failed to post job listing.");
      }
    } catch (err) {
      setFormError("Server connection failed.");
    } finally {
      setSubmittingJob(false);
    }
  };

  const handleUpdateStatus = async (appId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/applications/${appId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.ok) {
        // Refresh local applications state
        setApplications(prev =>
          prev.map(app =>
            app.id === appId ? { ...app, status: newStatus } : app
          )
        );
      } else {
        alert("Failed to update status.");
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  const toggleExpandJob = (jobId: string) => {
    if (expandedJobId === jobId) {
      setExpandedJobId(null);
    } else {
      setExpandedJobId(jobId);
    }
  };

  const getJobApplicants = (jobId: string) => {
    return applications.filter(app => app.jobId === jobId);
  };

  if (loading || !user) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading employer workspace...</p>
      </div>
    );
  }

  return (
    <div className="container animate-fade">
      {/* Dashboard Top Header */}
      <div className={styles.dashboardHeader}>
        <div>
          <h1>Employer Control Panel</h1>
          <p>
            Welcome, <strong>{user.profile?.companyName || user.email}</strong>. Post open roles and review received candidate applications.
          </p>
        </div>
      </div>

      {/* Tabs Menu */}
      <div className={styles.tabsContainer}>
        <button
          onClick={() => setActiveTab("jobs")}
          className={`${styles.tabBtn} ${activeTab === "jobs" ? styles.activeTab : ""}`}
        >
          <Briefcase size={18} />
          My Job Openings ({jobs.length})
        </button>
        <button
          onClick={() => setActiveTab("post")}
          className={`${styles.tabBtn} ${activeTab === "post" ? styles.activeTab : ""}`}
        >
          <PlusCircle size={18} />
          Post a Job Opening
        </button>
      </div>

      {/* Tab Panels */}
      <div className={styles.tabContent}>
        {activeTab === "jobs" ? (
          <div className="animate-slide-up">
            {loadingJobs ? (
              <div className={styles.spinnerContainer}><div className={styles.spinner}></div></div>
            ) : jobs.length === 0 ? (
              <div className={`${styles.emptyState} glass-panel`}>
                <Briefcase size={40} className={styles.emptyIcon} />
                <h3>No Jobs Posted Yet</h3>
                <p>You haven't posted any jobs. Click 'Post a Job Opening' to create your first listing!</p>
                <button onClick={() => setActiveTab("post")} className="btn btn-primary" style={{ marginTop: "16px" }}>
                  Post a Job
                </button>
              </div>
            ) : (
              <div className={styles.jobsList}>
                {jobs.map((job) => {
                  const jobApplicants = getJobApplicants(job.id);
                  const isExpanded = expandedJobId === job.id;

                  return (
                    <div key={job.id} className={`${styles.jobCollapseCard} glass-panel`}>
                      <div className={styles.jobCollapseHeader} onClick={() => toggleExpandJob(job.id)}>
                        <div style={{ flex: 1 }}>
                          <div className={styles.cardBadges}>
                            <span className="badge badge-interviewing">
                              {job.jobType.replace("_", " ")}
                            </span>
                            <span className="badge badge-pending">
                              {job.experienceLevel}
                            </span>
                          </div>
                          <h3>{job.title}</h3>
                          <div className={styles.jobCollapseMeta}>
                            <div className={styles.metaItem}>
                              <MapPin size={14} />
                              <span>{job.location}</span>
                            </div>
                            <div className={styles.metaItem}>
                              <Calendar size={14} />
                              <span>Posted {new Date(job.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>

                        <div className={styles.applicantsIndicator}>
                          <Users size={16} />
                          <span>{jobApplicants.length} Applicants</span>
                          {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </div>
                      </div>

                      {/* Expandable Applicants Drawer */}
                      {isExpanded && (
                        <div className={styles.applicantsDrawer}>
                          <h4 className={styles.drawerTitle}>Received Applications</h4>
                          {jobApplicants.length === 0 ? (
                            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", fontStyle: "italic", padding: "10px 0" }}>
                              No applications submitted for this job opening yet.
                            </p>
                          ) : (
                            <div className={styles.applicantCardsList}>
                              {jobApplicants.map((app) => (
                                <div key={app.id} className={`${styles.applicantCard} glass-panel`}>
                                  <div className={styles.applicantCardHeader}>
                                    <div>
                                      <h5>{app.candidate.profile?.fullName || "Unnamed Candidate"}</h5>
                                      <p className={styles.candidateSub}>{app.candidate.profile?.title || app.candidate.email}</p>
                                    </div>
                                    <div className={styles.statusControls}>
                                      <span className={styles.statusLabel}>Application Status:</span>
                                      <select
                                        className="form-select"
                                        style={{ padding: "6px 12px", width: "auto", fontSize: "0.85rem" }}
                                        value={app.status}
                                        onChange={(e) => handleUpdateStatus(app.id, e.target.value)}
                                      >
                                        <option value="PENDING">Pending Review</option>
                                        <option value="SHORTLISTED">Shortlist</option>
                                        <option value="INTERVIEWING">Invite to Interview</option>
                                        <option value="OFFERED">Extend Job Offer</option>
                                        <option value="REJECTED">Reject Application</option>
                                      </select>
                                    </div>
                                  </div>

                                  <div className={styles.candidateDetails}>
                                    {app.candidate.profile?.bio && (
                                      <p className={styles.candidateBio}>
                                        <strong>Bio:</strong> {app.candidate.profile.bio}
                                      </p>
                                    )}
                                    {app.candidate.profile?.skills && (
                                      <p className={styles.candidateSkills}>
                                        <strong>Skills:</strong> {app.candidate.profile.skills}
                                      </p>
                                    )}
                                    <div className={styles.coverLetterBox}>
                                      <strong>Cover Letter:</strong>
                                      <p>"{app.coverLetter}"</p>
                                    </div>
                                  </div>

                                  <div className={styles.applicantCardFooter}>
                                    <div className={styles.metaItem}>
                                      <Calendar size={14} />
                                      <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                                    </div>
                                    <a
                                      href={app.resumePath}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="btn btn-secondary btn-sm"
                                      style={{ display: "inline-flex", gap: "6px", padding: "8px 12px" }}
                                    >
                                      <FileText size={14} />
                                      Download Candidate Resume
                                    </a>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className="animate-slide-up">
            <div className={`${styles.formCard} glass-panel`}>
              <h2>Post a New Job Opening</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>
                Provide detailed requirements and description to find the best matching talent.
              </p>

              {formSuccess && (
                <div className={styles.successAlert}>
                  <CheckCircle size={18} />
                  <span>{formSuccess}</span>
                </div>
              )}

              {formError && (
                <div className={styles.errorAlert}>
                  <AlertCircle size={18} />
                  <span>{formError}</span>
                </div>
              )}

              <form onSubmit={handlePostJob} className={styles.form}>
                <div className={styles.formRow}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="job-title">Job Title</label>
                    <input
                      id="job-title"
                      type="text"
                      required
                      className="form-input"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Lead React Developer"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="company-name">Company Name</label>
                    <input
                      id="company-name"
                      type="text"
                      required
                      className="form-input"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Acme Inc"
                    />
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="job-location">Location</label>
                    <div className={styles.inputWrapper}>
                      <MapPin className={styles.inputIcon} size={16} />
                      <input
                        id="job-location"
                        type="text"
                        required
                        className="form-input"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="e.g. Remote or San Francisco, CA"
                        style={{ paddingLeft: "38px" }}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="job-salary">Salary Range</label>
                    <div className={styles.inputWrapper}>
                      <DollarSign className={styles.inputIcon} size={16} />
                      <input
                        id="job-salary"
                        type="text"
                        required
                        className="form-input"
                        value={salaryRange}
                        onChange={(e) => setSalaryRange(e.target.value)}
                        placeholder="e.g. $100,000 - $130,000"
                        style={{ paddingLeft: "38px" }}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.formRow}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="job-type">Job Type</label>
                    <select
                      id="job-type"
                      className="form-select"
                      value={jobType}
                      onChange={(e) => setJobType(e.target.value)}
                    >
                      <option value="FULL_TIME">Full Time</option>
                      <option value="PART_TIME">Part Time</option>
                      <option value="CONTRACT">Contract</option>
                      <option value="INTERNSHIP">Internship</option>
                      <option value="REMOTE">Remote Only</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="job-exp">Experience Level</label>
                    <select
                      id="job-exp"
                      className="form-select"
                      value={experienceLevel}
                      onChange={(e) => setExperienceLevel(e.target.value)}
                    >
                      <option value="Entry">Entry Level</option>
                      <option value="Mid">Mid Level</option>
                      <option value="Senior">Senior Level</option>
                      <option value="Lead">Lead / Management</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="job-desc">Job Description</label>
                  <textarea
                    id="job-desc"
                    required
                    rows={6}
                    className="form-input"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe the responsibilities, daily workflow, and team context..."
                    style={{ resize: "vertical" }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="job-reqs">Requirements (one per line)</label>
                  <textarea
                    id="job-reqs"
                    required
                    rows={5}
                    className="form-input"
                    value={requirements}
                    onChange={(e) => setRequirements(e.target.value)}
                    placeholder="e.g.&#10;3+ years of React experience&#10;Familiarity with SQLite & Prisma&#10;Excellent communication skills..."
                    style={{ resize: "vertical" }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="job-benefits">Benefits (one per line, optional)</label>
                  <textarea
                    id="job-benefits"
                    rows={4}
                    className="form-input"
                    value={benefits}
                    onChange={(e) => setBenefits(e.target.value)}
                    placeholder="e.g.&#10;Full healthcare package&#10;Remote work stipend&#10;Unlimited PTO..."
                    style={{ resize: "vertical" }}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: "16px", display: "inline-flex", gap: "8px", alignSelf: "flex-start" }} disabled={submittingJob}>
                  <Save size={18} />
                  {submittingJob ? "Posting..." : "Publish Job Opening"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
