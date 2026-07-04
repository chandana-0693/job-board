const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  console.log("Starting database seeding...");

  // Clean existing database records
  await prisma.emailLog.deleteMany({});
  await prisma.application.deleteMany({});
  await prisma.job.deleteMany({});
  await prisma.profile.deleteMany({});
  await prisma.user.deleteMany({});
  
  console.log("Database cleared.");

  // Password hashes
  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Create Employer Account
  const employer = await prisma.user.create({
    data: {
      email: "employer@talentflow.com",
      passwordHash,
      role: "EMPLOYER",
      profile: {
        create: {
          fullName: "Sarah Jenkins",
          companyName: "Acme Labs Inc.",
          companyWebsite: "https://acmelabs.io",
          bio: "Acme Labs is a leading developer-first tooling company building open source libraries for the web.",
        },
      },
    },
  });
  console.log("Created employer account: employer@talentflow.com");

  // 2. Create Candidate Account
  const candidate = await prisma.user.create({
    data: {
      email: "candidate@talentflow.com",
      passwordHash,
      role: "CANDIDATE",
      profile: {
        create: {
          fullName: "John Doe",
          title: "Full Stack Engineer",
          bio: "Passionate TypeScript developer with 3+ years of experience building responsive React applications and REST APIs.",
          skills: "React, Node.js, TypeScript, Next.js, Express, CSS Grid, SQLite",
          resumePath: "/uploads/demo-resume.pdf",
        },
      },
    },
  });
  console.log("Created candidate account: candidate@talentflow.com");

  // 3. Create Sample Jobs
  const jobs = [
    {
      title: "Senior React & TypeScript Developer",
      companyName: "Acme Labs Inc.",
      location: "Remote (US/Canada)",
      salaryRange: "$130,000 - $160,000",
      jobType: "FULL_TIME",
      experienceLevel: "Senior",
      description: "We are seeking a talented Senior React developer to lead the rewrite of our core analytics dashboard. You will work closely with design and backend teams to deliver high-performance user interfaces.",
      requirements: "5+ years of software engineering experience.\nExpertise in React, TypeScript, and modern CSS modules.\nFamiliarity with state management libraries and build tooling like Vite.\nStrong collaborative skills and experience working in agile environments.",
      benefits: "100% remote workspace freedom.\nComprehensive dental and health insurance.\n$2,500 annual training and equipment budget.\nUnlimited paid vacation days.",
      employerId: employer.id,
    },
    {
      title: "Backend Node.js API Engineer",
      companyName: "Acme Labs Inc.",
      location: "San Francisco, CA (Hybrid)",
      salaryRange: "$140,000 - $175,000",
      jobType: "FULL_TIME",
      experienceLevel: "Senior",
      description: "Join our API platform team to build secure, robust, and highly scalable Node.js microservices. You will orchestrate databases, cache layers, and event streaming systems.",
      requirements: "4+ years of backend engineering in Node.js.\nExperience with relational databases (PostgreSQL/MySQL/SQLite).\nUnderstanding of RESTful design principles and token authentication (JWT).\nFamiliarity with containerization (Docker) and AWS infrastructure is a plus.",
      benefits: "Competitive base salary + equity packages.\nWeekly team lunches and free office snacks.\nFully sponsored health benefits.\nFlexible hybrid workspace hours.",
      employerId: employer.id,
    },
    {
      title: "Product UX/UI Designer",
      companyName: "CreativeCrafts",
      location: "Remote (Global)",
      salaryRange: "$95,000 - $120,000",
      jobType: "CONTRACT",
      experienceLevel: "Mid",
      description: "We are looking for a creative UI/UX designer to build prototypes, user flows, and interface assets for our upcoming iOS and Web SaaS products.",
      requirements: "3+ years of digital product design experience.\nA stunning portfolio demonstrating clean aesthetics and user-centric flows.\nMastery of Figma, component libraries, and interactive prototyping.\nBasic understanding of HTML/CSS is highly preferred.",
      benefits: "Flexible project deadlines.\nOpportunity to convert to full-time employment.\nDirect contact with executive stakeholders.",
      employerId: employer.id,
    },
    {
      title: "Junior Full-Stack Web Intern",
      companyName: "Acme Labs Inc.",
      location: "Remote Only",
      salaryRange: "$45,000 - $60,000",
      jobType: "INTERNSHIP",
      experienceLevel: "Entry",
      description: "Kickstart your career with our 6-month developer internship program. You will receive dedicated mentorship while contributing to real production code in React and Node.js.",
      requirements: "Basic understanding of HTML, CSS, JavaScript, and React.\nPersonal project portfolio showing functional web applications.\nEagerness to learn, ask questions, and collaborate with mid/senior peers.\nEnrolled in or recently graduated from a CS degree or boot camp.",
      benefits: "Paid internship stipend.\nDedicated senior engineer mentor.\nPotential return offer for full-time junior positions.\nCompany-provided Macbook Pro.",
      employerId: employer.id,
    },
  ];

  for (const job of jobs) {
    await prisma.job.create({
      data: job,
    });
    console.log(`Created job listing: "${job.title}"`);
  }

  console.log("Database seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
