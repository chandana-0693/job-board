"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { User, FileText, Upload, Briefcase, Calendar, Compass, AlertCircle, Save, CheckCircle } from "lucide-react";
import styles from "./CandidateDashboard.module.css";

interface Application {
  id: string;
  createdAt: string;
  status: string;
  resumePath: string;
  job: {
    id: string;
    title: string;
    companyName: string;
    location: string;
    salaryRange: string;
  };
}

export default function CandidateDashboard() {
  const { user, refreshUser, loading } = useAuth();
  const router = useRouter();

  const [activeTab, setActiveTab] = useState<"applications" | "profile">("applications");
  
  // Profile Form States
  const [fullName, setFullName] = useState("");
  const [title, setTitle] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [resumePath, setResumePath] = useState("");
  
  const [uploadingResume, setUploadingResume] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState("");
  const [profileError, setProfileError] = useState("");
  
  // Applications States
  const [applications, setApplications] = useState<Application[]>([]);
  const [loadingApps, setLoadingApps] = useState(true);

  // Auth Guard
  useEffect(() => {
    if (!loading && (!user || user.role !== "CANDIDATE")) {
      router.push("/login");
    }
  }, [user, loading, router]);

  // Sync profile state when user object loads
  useEffect(() => {
    if (user?.profile) {
      setFullName(user.profile.fullName || "");
      setTitle(user.profile.title || "");
      setBio(user.profile.bio || "");
      setSkills(user.profile.skills || "");
      setResumePath(user.profile.resumePath || "");
    }
  }, [user]);

  // Load applications
  useEffect(() => {
    if (user && user.role === "CANDIDATE") {
      async function fetchApps() {
        try {
          const res = await fetch("/api/applications");
          if (res.ok) {
            const data = await res.json();
            setApplications(data.applications);
          }
        } catch (err) {
          console.error("Failed to load applications:", err);
        } finally {
          setLoadingApps(false);
        }
      }
      fetchApps();
    }
  }, [user]);

  // Handle Resume file upload
  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    
    setUploadingResume(true);
    setProfileError("");
    setProfileSuccess("");

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      
      if (res.ok) {
        setResumePath(data.url);
        setProfileSuccess("Resume uploaded successfully! Click save to update your profile.");
      } else {
        setProfileError(data.error || "Failed to upload file.");
      }
    } catch (err) {
      setProfileError("File upload connection failed.");
    } finally {
      setUploadingResume(false);
    }
  };

  // Handle Profile Update submit
  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    setProfileSuccess("");

    try {
      const res = await fetch("/api/auth/me", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          title,
          bio,
          skills,
          resumePath,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setProfileSuccess("Profile updated successfully!");
        await refreshUser();
      } else {
        setProfileError(data.error || "Failed to update profile.");
      }
    } catch (err) {
      setProfileError("Failed to connect to server.");
    }
  };

  const getStatusBadge = (status: string) => {
    const s = status.toUpperCase();
    if (s === "SHORTLISTED") return <span className="badge badge-shortlisted">Shortlisted</span>;
    if (s === "REJECTED") return <span className="badge badge-rejected">Rejected</span>;
    if (s === "INTERVIEWING") return <span className="badge badge-interviewing">Interviewing</span>;
    if (s === "OFFERED") return <span className="badge badge-offered">Offer Extended</span>;
    return <span className="badge badge-pending">Applied</span>;
  };

  if (loading || !user) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Loading candidate dashboard...</p>
      </div>
    );
  }

  return (
    <div className="container animate-fade">
      {/* Dashboard Top Header */}
      <div className={styles.dashboardHeader}>
        <div>
          <h1>Candidate Workspace</h1>
          <p>Manage your professional profile and track your active job applications</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className={styles.tabsContainer}>
        <button
          onClick={() => setActiveTab("applications")}
          className={`${styles.tabBtn} ${activeTab === "applications" ? styles.activeTab : ""}`}
        >
          <Briefcase size={18} />
          My Applications ({applications.length})
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`${styles.tabBtn} ${activeTab === "profile" ? styles.activeTab : ""}`}
        >
          <User size={18} />
          Profile Settings
        </button>
      </div>

      {/* Tab Panels */}
      <div className={styles.tabContent}>
        {activeTab === "applications" ? (
          <div className="animate-slide-up">
            {loadingApps ? (
              <div className={styles.spinnerContainer}><div className={styles.spinner}></div></div>
            ) : applications.length === 0 ? (
              <div className={`${styles.emptyState} glass-panel`}>
                <Compass size={40} className={styles.emptyIcon} />
                <h3>No Applications Yet</h3>
                <p>You haven't submitted any applications. Search our job board for openings and start applying!</p>
                <button onClick={() => router.push("/jobs")} className="btn btn-primary" style={{ marginTop: "16px" }}>
                  Browse Jobs
                </button>
              </div>
            ) : (
              <div className={styles.appsList}>
                {applications.map((app) => (
                  <div key={app.id} className={`${styles.appCard} glass-panel`}>
                    <div className={styles.appCardHeader}>
                      <div>
                        <h3>{app.job.title}</h3>
                        <p className={styles.company}>{app.job.companyName}</p>
                      </div>
                      <div className={styles.statusBox}>
                        {getStatusBadge(app.status)}
                      </div>
                    </div>
                    
                    <div className={styles.appCardMeta}>
                      <div className={styles.metaItem}>
                        <Calendar size={14} />
                        <span>Applied: {new Date(app.createdAt).toLocaleDateString()}</span>
                      </div>
                      <div className={styles.metaItem}>
                        <FileText size={14} />
                        <a href={app.resumePath} target="_blank" rel="noopener noreferrer" className={styles.resumeLink}>
                          View Submitted Resume
                        </a>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="animate-slide-up">
            <div className={`${styles.profileFormCard} glass-panel`}>
              <h2>Edit Profile Details</h2>
              <p style={{ color: "var(--text-secondary)", fontSize: "0.9rem", marginBottom: "24px" }}>
                This details will be prefilled and shared with employers during the application process.
              </p>

              {profileSuccess && (
                <div className={styles.successAlert}>
                  <CheckCircle size={18} />
                  <span>{profileSuccess}</span>
                </div>
              )}

              {profileError && (
                <div className={styles.errorAlert}>
                  <AlertCircle size={18} />
                  <span>{profileError}</span>
                </div>
              )}

              <form onSubmit={handleProfileSubmit} className={styles.form}>
                <div className={styles.formRow}>
                  <div className="form-group">
                    <label className="form-label" htmlFor="fullName">Full Name</label>
                    <input
                      id="fullName"
                      type="text"
                      required
                      className="form-input"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. John Doe"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label" htmlFor="title">Professional Title</label>
                    <input
                      id="title"
                      type="text"
                      className="form-input"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Senior Frontend Engineer"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="bio">Professional Bio</label>
                  <textarea
                    id="bio"
                    rows={4}
                    className="form-input"
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Briefly describe your experience, career goals, and passions..."
                    style={{ resize: "vertical" }}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="skills">Key Skills</label>
                  <input
                    id="skills"
                    type="text"
                    className="form-input"
                    value={skills}
                    onChange={(e) => setSkills(e.target.value)}
                    placeholder="React, TypeScript, CSS, Node.js (Comma-separated)"
                  />
                </div>

                {/* Default Resume Upload */}
                <div className="form-group" style={{ marginTop: "10px" }}>
                  <label className="form-label">Default Resume</label>
                  <div className={styles.resumeWidget}>
                    {resumePath ? (
                      <div className={styles.resumeActive}>
                        <FileText size={24} className={styles.activeFileIcon} />
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: 600, fontSize: "0.95rem" }}>Default Resume Set</p>
                          <a href={resumePath} target="_blank" rel="noopener noreferrer" className={styles.resumeLink}>
                            View current resume file
                          </a>
                        </div>
                      </div>
                    ) : (
                      <div className={styles.resumeEmpty}>
                        No resume file uploaded yet.
                      </div>
                    )}

                    <div className={styles.uploadBtnWrapper}>
                      <button type="button" className="btn btn-secondary" style={{ display: "inline-flex", gap: "8px" }} disabled={uploadingResume}>
                        <Upload size={16} />
                        {uploadingResume ? "Uploading..." : "Upload Resume"}
                      </button>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={handleResumeUpload}
                        className={styles.hiddenFileInput}
                        disabled={uploadingResume}
                      />
                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: "20px", display: "inline-flex", gap: "8px", alignSelf: "flex-start" }}>
                  <Save size={18} />
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
