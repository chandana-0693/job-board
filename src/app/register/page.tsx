"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Lock, Mail, User, Building, Globe, AlertCircle, ArrowRight } from "lucide-react";
import styles from "./RegisterPage.module.css";

export default function RegisterPage() {
  const { user, register, loading } = useAuth();
  const router = useRouter();
  
  const [role, setRole] = useState<"CANDIDATE" | "EMPLOYER">("CANDIDATE");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyWebsite, setCompanyWebsite] = useState("");
  
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (!loading && user) {
      if (user.role === "EMPLOYER") {
        router.push("/dashboard/employer");
      } else {
        router.push("/dashboard/candidate");
      }
    }
  }, [user, loading, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = {
      email,
      password,
      role,
      fullName,
      companyName: role === "EMPLOYER" ? companyName : undefined,
      companyWebsite: role === "EMPLOYER" ? companyWebsite : undefined,
    };

    try {
      const res = await register(formData);
      if (!res.success) {
        setError(res.error || "Registration failed. Please try again.");
        setSubmitting(false);
      }
    } catch (err) {
      setError("An unexpected error occurred. Please try again.");
      setSubmitting(false);
    }
  };

  if (loading || user) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.spinner}></div>
        <p>Checking session...</p>
      </div>
    );
  }

  return (
    <div className="container animate-fade" style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "85vh" }}>
      <div className={`${styles.authCard} glass-panel`}>
        <div className={styles.header}>
          <h2>Create Account</h2>
          <p>Join TalentFlow as a job seeker or employer</p>
        </div>

        {/* Role Selector Tabs */}
        <div className={styles.roleTabs}>
          <button
            type="button"
            className={`${styles.tab} ${role === "CANDIDATE" ? styles.activeTab : ""}`}
            onClick={() => setRole("CANDIDATE")}
          >
            Job Seeker
          </button>
          <button
            type="button"
            className={`${styles.tab} ${role === "EMPLOYER" ? styles.activeTab : ""}`}
            onClick={() => setRole("EMPLOYER")}
          >
            Employer
          </button>
        </div>

        {error && (
          <div className={styles.errorAlert}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className="form-group">
            <label className="form-label" htmlFor="fullName">Full Name</label>
            <div className={styles.inputWrapper}>
              <User className={styles.inputIcon} size={18} />
              <input
                id="fullName"
                type="text"
                required
                className="form-input"
                placeholder="John Doe"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                style={{ paddingLeft: "42px" }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="email">Email Address</label>
            <div className={styles.inputWrapper}>
              <Mail className={styles.inputIcon} size={18} />
              <input
                id="email"
                type="email"
                required
                className="form-input"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ paddingLeft: "42px" }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="password">Password</label>
            <div className={styles.inputWrapper}>
              <Lock className={styles.inputIcon} size={18} />
              <input
                id="password"
                type="password"
                required
                minLength={6}
                className="form-input"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingLeft: "42px" }}
              />
            </div>
          </div>

          {/* Employer Specific Fields */}
          {role === "EMPLOYER" && (
            <div className="animate-slide-up" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              <div className="form-group">
                <label className="form-label" htmlFor="companyName">Company Name</label>
                <div className={styles.inputWrapper}>
                  <Building className={styles.inputIcon} size={18} />
                  <input
                    id="companyName"
                    type="text"
                    required={role === "EMPLOYER"}
                    className="form-input"
                    placeholder="Acme Corporation"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="companyWebsite">Company Website</label>
                <div className={styles.inputWrapper}>
                  <Globe className={styles.inputIcon} size={18} />
                  <input
                    id="companyWebsite"
                    type="url"
                    className="form-input"
                    placeholder="https://acme.com"
                    value={companyWebsite}
                    onChange={(e) => setCompanyWebsite(e.target.value)}
                    style={{ paddingLeft: "42px" }}
                  />
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary"
            style={{ width: "100%", marginTop: "16px" }}
          >
            {submitting ? "Creating Account..." : "Create Account"}
            {!submitting && <ArrowRight size={18} />}
          </button>
        </form>

        <div className={styles.footerText}>
          Already have an account? <Link href="/login">Log in here</Link>
        </div>
      </div>
    </div>
  );
}
