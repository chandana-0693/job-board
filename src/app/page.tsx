"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Search, MapPin, Briefcase, ChevronRight, TrendingUp, Users, Building2, ShieldCheck } from "lucide-react";
import styles from "./HomePage.module.css";

interface Job {
  id: string;
  title: string;
  companyName: string;
  location: string;
  salaryRange: string;
  jobType: string;
  createdAt: string;
}

export default function HomePage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [location, setLocation] = useState("");
  const [featuredJobs, setFeaturedJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch latest 6 jobs
  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await fetch("/api/jobs");
        if (res.ok) {
          const data = await res.json();
          // Take first 6 as featured
          setFeaturedJobs(data.jobs.slice(0, 6));
        }
      } catch (err) {
        console.error("Failed to load featured jobs:", err);
      } finally {
        setLoading(false);
      }
    }
    loadJobs();
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const query = [];
    if (q) query.push(`q=${encodeURIComponent(q)}`);
    if (location) query.push(`location=${encodeURIComponent(location)}`);
    router.push(`/jobs${query.length > 0 ? "?" + query.join("&") : ""}`);
  };

  const categories = [
    { name: "Software Engineering", count: "124 Jobs", icon: <Briefcase size={22} /> },
    { name: "Product Design", count: "45 Jobs", icon: <Briefcase size={22} /> },
    { name: "Marketing & Sales", count: "68 Jobs", icon: <Briefcase size={22} /> },
    { name: "Data Science", count: "38 Jobs", icon: <Briefcase size={22} /> },
  ];

  return (
    <div className="animate-fade">
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className="container">
          <div className={styles.heroContent}>
            <h1>Discover Your Next <span className={styles.gradientText}>Dream Career</span></h1>
            <p>Connect with top employers posting verified job openings worldwide. Build your profile, apply in one click, and track applications easily.</p>

            {/* Interactive Search Bar */}
            <form onSubmit={handleSearchSubmit} className={`${styles.searchBox} glass-panel`}>
              <div className={styles.searchField}>
                <Search className={styles.searchIcon} size={20} />
                <input
                  type="text"
                  placeholder="Job title, keywords, or company..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>
              <div className={styles.divider}></div>
              <div className={styles.searchField}>
                <MapPin className={styles.searchIcon} size={20} />
                <input
                  type="text"
                  placeholder="City, state, or remote..."
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Search Jobs
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className={styles.statsSection}>
        <div className="container">
          <div className={styles.statsGrid}>
            <div className={`${styles.statCard} glass-panel`}>
              <div className={styles.statIcon}><TrendingUp size={24} /></div>
              <div>
                <h3>1,200+</h3>
                <p>Daily Active Openings</p>
              </div>
            </div>
            <div className={`${styles.statCard} glass-panel`}>
              <div className={styles.statIcon}><Users size={24} /></div>
              <div>
                <h3>8,500+</h3>
                <p>Talented Job Seekers</p>
              </div>
            </div>
            <div className={`${styles.statCard} glass-panel`}>
              <div className={styles.statIcon}><Building2 size={24} /></div>
              <div>
                <h3>450+</h3>
                <p>Verified Employers</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Popular Categories</h2>
            <p>Explore jobs by departments and specialized industries</p>
          </div>
          <div className={styles.categoriesGrid}>
            {categories.map((cat, idx) => (
              <div
                key={idx}
                className={`${styles.categoryCard} glass-panel`}
                onClick={() => router.push(`/jobs?q=${encodeURIComponent(cat.name)}`)}
              >
                <div className={styles.categoryIcon}>{cat.icon}</div>
                <div>
                  <h4>{cat.name}</h4>
                  <span>{cat.count}</span>
                </div>
                <ChevronRight className={styles.categoryChevron} size={18} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className={styles.section} style={{ background: "rgba(255, 255, 255, 0.01)" }}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <h2>Featured Job Openings</h2>
            <p>Find some of the latest jobs posted on our board</p>
          </div>

          {loading ? (
            <div className={styles.loadingGrid}>
              {[1, 2, 3].map((n) => (
                <div key={n} className={`${styles.skeletonCard} glass-panel`}></div>
              ))}
            </div>
          ) : featuredJobs.length === 0 ? (
            <div className={styles.emptyState}>
              <p>No job openings found. Check back later or post a new job!</p>
              <Link href="/register" className="btn btn-secondary" style={{ marginTop: "16px" }}>
                Post a Job Now
              </Link>
            </div>
          ) : (
            <div className={styles.jobsGrid}>
              {featuredJobs.map((job) => (
                <div key={job.id} className={`${styles.jobCard} glass-panel`}>
                  <div className={styles.jobCardHeader}>
                    <div>
                      <span className="badge badge-interviewing" style={{ marginBottom: "10px" }}>
                        {job.jobType.replace("_", " ")}
                      </span>
                      <h3>{job.title}</h3>
                      <p className={styles.companyName}>{job.companyName}</p>
                    </div>
                  </div>
                  <div className={styles.jobCardBody}>
                    <div className={styles.jobInfoItem}>
                      <MapPin size={16} />
                      <span>{job.location}</span>
                    </div>
                    <div className={styles.jobInfoItem}>
                      <Briefcase size={16} />
                      <span>{job.salaryRange}</span>
                    </div>
                  </div>
                  <div className={styles.jobCardFooter}>
                    <span className={styles.jobDate}>
                      Posted {new Date(job.createdAt).toLocaleDateString()}
                    </span>
                    <Link href={`/jobs/${job.id}`} className={styles.detailsLink}>
                      View Details
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "center", marginTop: "40px" }}>
            <Link href="/jobs" className="btn btn-secondary">
              View All Job Openings
            </Link>
          </div>
        </div>
      </section>

      {/* Safety Section */}
      <section className={styles.section}>
        <div className="container">
          <div className={`${styles.safetyPanel} glass-panel`}>
            <div className={styles.safetyIcon}><ShieldCheck size={36} /></div>
            <div>
              <h3>TalentFlow Security Guarantee</h3>
              <p>We review every employer registration and job posting to prevent scams and ensure safety. Your resume uploads are protected, and applications are securely routed directly to hiring teams.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
