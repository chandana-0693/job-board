"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { Briefcase, Mail, Menu, X, User, LogOut } from "lucide-react";
import styles from "./Navbar.module.css";

export default function Navbar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <nav className={`${styles.navbar} glass-panel`}>
      <div className={`${styles.navContainer} container`}>
        {/* Brand Logo */}
        <Link href="/" className={styles.logo}>
          <Briefcase className={styles.logoIcon} size={28} />
          <span>Talent<span className={styles.accentLogo}>Flow</span></span>
        </Link>

        {/* Desktop Menu */}
        <div className={styles.desktopLinks}>
          <Link href="/jobs" className={styles.navLink}>
            Find Jobs
          </Link>
          <Link href="/dashboard/emails" className={styles.navLink}>
            <span className={styles.emailLinkContent}>
              <Mail size={16} />
              Email Log
            </span>
          </Link>

          {user ? (
            <div className={styles.userSection}>
              {user.role === "EMPLOYER" ? (
                <Link href="/dashboard/employer" className={styles.dashboardLink}>
                  Employer Panel
                </Link>
              ) : (
                <Link href="/dashboard/candidate" className={styles.dashboardLink}>
                  Candidate Panel
                </Link>
              )}
              <div className={styles.userInfo}>
                <User size={16} />
                <span>{user.profile?.fullName || user.email}</span>
              </div>
              <button onClick={logout} className="btn btn-secondary btn-sm" style={{ padding: "8px 14px", display: "inline-flex", gap: "6px" }}>
                <LogOut size={16} />
                Logout
              </button>
            </div>
          ) : (
            <div className={styles.authButtons}>
              <Link href="/login" className={styles.navLink}>
                Login
              </Link>
              <Link href="/register" className="btn btn-primary">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button className={styles.mobileMenuButton} onClick={toggleMenu} aria-label="Toggle navigation">
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu Panel */}
      {isOpen && (
        <div className={`${styles.mobileMenu} glass-panel`}>
          <Link href="/jobs" className={styles.mobileNavLink} onClick={toggleMenu}>
            Find Jobs
          </Link>
          <Link href="/dashboard/emails" className={styles.mobileNavLink} onClick={toggleMenu}>
            Email Log
          </Link>

          {user ? (
            <div className={styles.mobileUserSection}>
              {user.role === "EMPLOYER" ? (
                <Link href="/dashboard/employer" className={styles.mobileNavLink} onClick={toggleMenu}>
                  Employer Panel
                </Link>
              ) : (
                <Link href="/dashboard/candidate" className={styles.mobileNavLink} onClick={toggleMenu}>
                  Candidate Panel
                </Link>
              )}
              <div className={styles.mobileUserInfo}>
                <User size={18} />
                <span>{user.profile?.fullName || user.email}</span>
              </div>
              <button
                onClick={() => {
                  logout();
                  toggleMenu();
                }}
                className="btn btn-danger"
                style={{ width: "100%", justifyContent: "center" }}
              >
                Logout
              </button>
            </div>
          ) : (
            <div className={styles.mobileAuthButtons}>
              <Link href="/login" className="btn btn-secondary" style={{ width: "100%", justifyContent: "center" }} onClick={toggleMenu}>
                Login
              </Link>
              <Link href="/register" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} onClick={toggleMenu}>
                Get Started
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
