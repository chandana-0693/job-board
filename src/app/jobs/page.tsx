"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Search, MapPin, Briefcase, ChevronRight, SlidersHorizontal, Calendar, Info } from "lucide-react";
import styles from "./JobsPage.module.css";

interface Job {
  id: string;
  title: string;
  description: string;
  companyName: string;
  location: string;
  salaryRange: string;
  jobType: string;
  experienceLevel: string;
  createdAt: string;
}

function JobsListContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Load initial states from URL params
  const [q, setQ] = useState(searchParams.get("q") || "");
  const [location, setLocation] = useState(searchParams.get("location") || "");
  const [jobType, setJobType] = useState(searchParams.get("jobType") || "ALL");
  const [experienceLevel, setExperienceLevel] = useState(searchParams.get("experienceLevel") || "ALL");
  
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // Sync state with URL params
  useEffect(() => {
    setQ(searchParams.get("q") || "");
    setLocation(searchParams.get("location") || "");
    setJobType(searchParams.get("jobType") || "ALL");
    setExperienceLevel(searchParams.get("experienceLevel") || "ALL");
  }, [searchParams]);

  // Fetch jobs when search params change
  useEffect(() => {
    async function fetchJobs() {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (q) queryParams.set("q", q);
        if (location) queryParams.set("location", location);
        if (jobType && jobType !== "ALL") queryParams.set("jobType", jobType);
        if (experienceLevel && experienceLevel !== "ALL") queryParams.set("experienceLevel", experienceLevel);

        const res = await fetch(`/api/jobs?${queryParams.toString()}`);
        if (res.ok) {
          const data = await res.json();
          setJobs(data.jobs);
        }
      } catch (err) {
        console.error("Failed to load jobs:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchJobs();
  }, [q, location, jobType, experienceLevel]);

  const handleFilterChange = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value && value !== "ALL") {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    router.push(`/jobs?${params.toString()}`);
  };

  const clearFilters = () => {
    router.push("/jobs");
  };

  return (
    <div className="container animate-fade">
      <div className={styles.header}>
        <h1>Find Your Next Opportunity</h1>
        <p>Browse through hundreds of modern tech, business, and creative job openings.</p>
      </div>

      <div className={styles.layout}>
        {/* Left Sidebar Filters */}
        <aside className={`${styles.filterSidebar} glass-panel`}>
          <div className={styles.filterTitle}>
            <SlidersHorizontal size={18} />
            <h3>Filter Jobs</h3>
            {(q || location || jobType !== "ALL" || experienceLevel !== "ALL") && (
              <button onClick={clearFilters} className={styles.clearBtn}>
                Clear All
              </button>
            )}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="sidebar-q">Keywords</label>
            <div className={styles.inputWrapper}>
              <Search className={styles.inputIcon} size={16} />
              <input
                id="sidebar-q"
                type="text"
                className="form-input"
                placeholder="Job title or company..."
                value={q}
                onChange={(e) => handleFilterChange("q", e.target.value)}
                style={{ paddingLeft: "38px" }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="sidebar-location">Location</label>
            <div className={styles.inputWrapper}>
              <MapPin className={styles.inputIcon} size={16} />
              <input
                id="sidebar-location"
                type="text"
                className="form-input"
                placeholder="City, state, or remote..."
                value={location}
                onChange={(e) => handleFilterChange("location", e.target.value)}
                style={{ paddingLeft: "38px" }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="sidebar-job-type">Job Type</label>
            <select
              id="sidebar-job-type"
              className="form-select"
              value={jobType}
              onChange={(e) => handleFilterChange("jobType", e.target.value)}
            >
              <option value="ALL">All Types</option>
              <option value="FULL_TIME">Full Time</option>
              <option value="PART_TIME">Part Time</option>
              <option value="CONTRACT">Contract</option>
              <option value="INTERNSHIP">Internship</option>
              <option value="REMOTE">Remote Only</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="sidebar-exp-level">Experience Level</label>
            <select
              id="sidebar-exp-level"
              className="form-select"
              value={experienceLevel}
              onChange={(e) => handleFilterChange("experienceLevel", e.target.value)}
            >
              <option value="ALL">All Levels</option>
              <option value="Entry">Entry Level</option>
              <option value="Mid">Mid Level</option>
              <option value="Senior">Senior Level</option>
              <option value="Lead">Lead / Management</option>
            </select>
          </div>
        </aside>

        {/* Right Job Card Grid */}
        <section className={styles.jobsList}>
          <div className={styles.resultsHeader}>
            <p className={styles.resultsCount}>
              {loading ? "Searching..." : `${jobs.length} job openings found`}
            </p>
          </div>

          {loading ? (
            <div className={styles.loadingGrid}>
              {[1, 2, 3].map((n) => (
                <div key={n} className={`${styles.skeletonCard} glass-panel`}></div>
              ))}
            </div>
          ) : jobs.length === 0 ? (
            <div className={`${styles.emptyState} glass-panel`}>
              <Info size={36} className={styles.emptyIcon} />
              <h3>No Jobs Match Your Filters</h3>
              <p>Try modifying your keywords, location, or expanding your criteria to discover more openings.</p>
              <button onClick={clearFilters} className="btn btn-secondary" style={{ marginTop: "16px" }}>
                Reset Filters
              </button>
            </div>
          ) : (
            <div className={styles.jobsGrid}>
              {jobs.map((job) => (
                <div key={job.id} className={`${styles.jobCard} glass-panel`}>
                  <div className={styles.jobCardHeader}>
                    <div>
                      <div className={styles.cardBadges}>
                        <span className="badge badge-interviewing">
                          {job.jobType.replace("_", " ")}
                        </span>
                        <span className="badge badge-pending">
                          {job.experienceLevel}
                        </span>
                      </div>
                      <h2 className={styles.jobTitle}>{job.title}</h2>
                      <p className={styles.companyName}>{job.companyName}</p>
                    </div>
                  </div>
                  
                  <p className={styles.jobDescription}>
                    {job.description.length > 200
                      ? `${job.description.substring(0, 200)}...`
                      : job.description}
                  </p>

                  <div className={styles.jobCardDetails}>
                    <div className={styles.detailItem}>
                      <MapPin size={16} />
                      <span>{job.location}</span>
                    </div>
                    <div className={styles.detailItem}>
                      <Briefcase size={16} />
                      <span>{job.salaryRange}</span>
                    </div>
                    <div className={styles.detailItem}>
                      <Calendar size={16} />
                      <span>{new Date(job.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className={styles.jobCardFooter}>
                    <Link href={`/jobs/${job.id}`} className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>
                      View Opening Details
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default function JobsPage() {
  return (
    <Suspense fallback={
      <div className="container" style={{ padding: "40px 0", textAlign: "center" }}>
        <p>Loading job board...</p>
      </div>
    }>
      <JobsListContent />
    </Suspense>
  );
}
