"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  BrainCircuit,
  CheckCircle2,
  Database,
  ExternalLink,
  GraduationCap,
  LineChart,
  Menu,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Wifi,
  X,
  XCircle,
} from "lucide-react";

/* ============================================================
   TYPES
   ============================================================ */

type ChartProps = {
  src: string;
  alt: string;
  caption?: string;
};

type StorySectionProps = {
  id?: string;
  eyebrow: string;
  title: ReactNode;
  copy?: ReactNode;
  children?: ReactNode;
  shaded?: boolean;
};

type FindingProps = {
  number: string;
  statistic: string;
  statisticColor: string;
  title: string;
  copy: string;
  image: string;
  imageAlt: string;
  imageFirst?: boolean;
  note?: string;
};

/* ============================================================
   CONTENT
   ============================================================ */

const startingQuestions = [
  {
    number: "01",
    title: "Access",
    question: "Who gains exposure to formal education?",
    copy:
      "The basic-education dataset established how formal-education exposure expanded over time and where access gaps remained.",
  },
  {
    number: "02",
    title: "Participation",
    question: "How does participation vary by level?",
    copy:
      "Gender-enrolment data added a supporting participation lens across primary, secondary and tertiary education.",
  },
  {
    number: "03",
    title: "Learning",
    question: "Does schooling become effective learning?",
    copy:
      "Learning-adjusted schooling revealed major differences in the amount of effective learning achieved across countries.",
  },
  {
    number: "04",
    title: "Exclusion",
    question: "Who remains outside the system?",
    copy:
      "Out-of-school data showed that global improvement still coexists with substantial exclusion burdens.",
  },
];

const externalDimensions = [
  {
    icon: Target,
    label: "Exclusion severity",
  },
  {
    icon: GraduationCap,
    label: "Lower-secondary retention",
  },
  {
    icon: Users,
    label: "Qualified-teacher pressure",
  },
  {
    icon: BarChart3,
    label: "Education spending",
  },
  {
    icon: Wifi,
    label: "Digital readiness",
  },
  {
    icon: TrendingUp,
    label: "Economic capacity",
  },
];

const findings = [
  {
    number: "Finding 01",
    statistic: "-0.84",
    statisticColor: "#ef7878",
    title: "Exclusion and weak learning move together.",
    copy:
      "Across matched observations, countries with higher out-of-school rates generally achieved fewer learning-adjusted years.",
    image: "/images/analysis/exclusion-rate-vs-learning.png",
    imageAlt:
      "Scatter plot showing out-of-school rate against learning-adjusted schooling",
    note:
      "This is a strong association, not proof that one variable directly causes the other.",
  },
  {
    number: "Finding 02",
    statistic: "+0.77",
    statisticColor: "#37c98b",
    title: "Getting learners in is only half the challenge.",
    copy:
      "Higher lower-secondary completion was strongly associated with stronger effective learning, placing retention at the centre of the intervention problem.",
    image: "/images/analysis/retention-vs-learning.png",
    imageAlt:
      "Scatter plot showing lower-secondary completion against learning-adjusted schooling",
    imageFirst: true,
  },
  {
    number: "Finding 03",
    statistic: "+0.20",
    statisticColor: "#f5c451",
    title: "More spending does not automatically mean more learning.",
    copy:
      "Government education expenditure showed only a weak positive relationship with learning. Countries spending similar shares of GDP achieved widely different outcomes.",
    image: "/images/analysis/spending-vs-learning.png",
    imageAlt:
      "Scatter plot showing education expenditure against learning-adjusted schooling",
  },
  {
    number: "Finding 04",
    statistic: "+0.86",
    statisticColor: "#6fc4ff",
    title: "Economic capacity matters, but it is not destiny.",
    copy:
      "GDP per capita strongly tracked learning, yet education outcomes still differed substantially among countries with similar economic capacity.",
    image: "/images/analysis/economic-capacity-vs-learning.png",
    imageAlt:
      "Scatter plot showing economic capacity against learning-adjusted schooling",
    imageFirst: true,
  },
];

const modelMetrics = [
  {
    value: "0.65",
    label: "MAE",
    copy: "Average absolute prediction error in learning-adjusted years.",
  },
  {
    value: "0.85",
    label: "RMSE",
    copy: "The error measure that applies a larger penalty to bigger misses.",
  },
  {
    value: "0.882",
    label: "R²",
    copy: "Observed outcome variation explained on the fixed holdout sample.",
  },
  {
    value: "25",
    label: "Unseen countries",
    copy: "Countries completely excluded from model training.",
  },
];

const coreFeatures = [
  {
    icon: Target,
    title: "Education exclusion",
    variable: "Out-of-school rate",
    colour: "#ef7878",
  },
  {
    icon: GraduationCap,
    title: "Retention",
    variable: "Lower-secondary completion rate",
    colour: "#37c98b",
  },
  {
    icon: TrendingUp,
    title: "Economic context",
    variable: "Log GDP per capita",
    colour: "#6fc4ff",
  },
];

const canDo = [
  "Estimate learning under supplied country conditions",
  "Compare country-level education pressure profiles",
  "Surface measured constraints for investigation",
  "Support transparent, non-causal scenario exploration",
];

const cannotDo = [
  "Prove the causal effect of a policy",
  "Guarantee future education outcomes",
  "Infer local outcomes without local evidence",
  "Replace contextual education-system knowledge",
];

/* ============================================================
   ANIMATION
   ============================================================ */

const reveal = {
  hidden: {
    opacity: 0,
    y: 28,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.65,
      ease: "easeOut" as const,
    },
  },
};

const stagger = {
  visible: {
    transition: {
      staggerChildren: 0.08,
    },
  },
};

/* ============================================================
   REUSABLE COMPONENTS
   ============================================================ */

function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={false}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{
        once: true,
        amount: 0.12,
      }}
      transition={{
        duration: 0.65,
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}

function Eyebrow({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <div className="section-eyebrow">
      {children}
    </div>
  );
}

function FindingTag({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <span className="inline-flex min-h-8 items-center rounded-full border border-cyan-300/20 bg-cyan-300/[0.07] px-3 text-[0.68rem] font-extrabold uppercase tracking-[0.13em] text-cyan-300">
      {children}
    </span>
  );
}

function SourceNote({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <p className="source-note mt-4">
      {children}
    </p>
  );
}

function Chart({
  src,
  alt,
  caption,
}: ChartProps) {
  return (
    <motion.figure
      className="m-0 overflow-hidden rounded-[24px] border border-white/10 bg-white shadow-[0_24px_75px_rgba(0,0,0,0.28)]"
      initial={false}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      viewport={{
        once: true,
        amount: 0.1,
      }}
      transition={{
        duration: 0.7,
      }}
    >
      <Image
        src={src}
        alt={alt}
        width={1500}
        height={950}
        loading="lazy"
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 48vw, 620px"
        className="mx-auto h-auto w-full object-contain"
      />

      {caption ? (
        <figcaption className="border-t border-slate-200 bg-slate-50 px-5 py-3 text-sm leading-6 text-slate-600">
          {caption}
        </figcaption>
      ) : null}
    </motion.figure>
  );
}

function StorySection({
  id,
  eyebrow,
  title,
  copy,
  children,
  shaded = false,
}: StorySectionProps) {
  return (
    <section
      id={id}
      className={`section ${
        shaded
          ? "bg-[linear-gradient(180deg,transparent,rgba(12,37,58,0.34),transparent)]"
          : ""
      }`}
    >
      <div className="container">
        <Reveal>
          <Eyebrow>{eyebrow}</Eyebrow>

          <h2 className="section-title">
            {title}
          </h2>

          {copy ? (
            <div className="section-copy">
              {copy}
            </div>
          ) : null}
        </Reveal>

        {children}
      </div>
    </section>
  );
}

function Finding({
  number,
  statistic,
  statisticColor,
  title,
  copy,
  image,
  imageAlt,
  imageFirst = false,
  note,
}: FindingProps) {
  const text = (
    <Reveal>
      <FindingTag>{number}</FindingTag>

      <div
        className="mt-6 text-[clamp(3.7rem,7vw,7rem)] font-extrabold leading-[0.88] tracking-[-0.075em]"
        style={{
          color: statisticColor,
        }}
      >
        {statistic}
      </div>

      <h3 className="mt-5 text-[clamp(1.8rem,3.4vw,3.4rem)] font-bold leading-[1.02] tracking-[-0.055em]">
        {title}
      </h3>

      <p className="mt-4 leading-7 text-[var(--text-secondary)]">
        {copy}
      </p>

      {note ? (
        <SourceNote>
          {note}
        </SourceNote>
      ) : null}
    </Reveal>
  );

  const visual = (
    <Chart
      src={image}
      alt={imageAlt}
    />
  );

  return (
    <div className="mt-14 grid items-center gap-8 lg:grid-cols-[0.74fr_1.26fr]">
      {imageFirst ? (
        <>
          <div className="lg:order-1">
            {visual}
          </div>

          <div className="lg:order-2">
            {text}
          </div>
        </>
      ) : (
        <>
          <div>{text}</div>
          <div>{visual}</div>
        </>
      )}
    </div>
  );
}

/* ============================================================
   PAGE
   ============================================================ */

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <main id="main-content">
      {/* ======================================================
          NAVIGATION
          ====================================================== */}

      <header className="fixed inset-x-0 top-0 z-[100] bg-[linear-gradient(to_bottom,rgba(6,21,34,0.98),rgba(6,21,34,0.78),transparent)] py-4 backdrop-blur-xl">
        <div className="container flex items-center justify-between gap-5">
          <a
            href="#top"
            aria-label="EduCheck evidence story"
            className="flex items-center gap-2.5 font-extrabold tracking-[-0.035em]"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#33a1fd] to-[#27d3e3] text-[#04131f] shadow-[0_9px_30px_rgba(39,211,227,0.18)]">
              <GraduationCap
                size={19}
                strokeWidth={2.4}
              />
            </span>

            <span>EduCheck</span>
          </a>

          <nav
            aria-label="Evidence story navigation"
            className="hidden items-center gap-6 text-sm font-semibold text-[var(--text-secondary)] md:flex"
          >
            <a href="#challenge">
              Challenge
            </a>

            <a href="#approach">
              Approach
            </a>

            <a href="#findings">
              Findings
            </a>

            <a href="#model">
              Model
            </a>
          </nav>

          <a
            href="#solution"
            className="mobile-solution-link btn-secondary !min-h-10 !px-4 hidden md:flex"
          >
            <span className="hidden sm:inline">
              See the solution
            </span>

            <ArrowRight size={15} />
          </a>

          <button
            type="button"
            className="mobile-menu-toggle md:hidden"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav
          id="mobile-navigation"
          aria-label="Mobile evidence story navigation"
          className={`mobile-menu md:hidden ${mobileMenuOpen ? "is-open" : ""}`}
        >
          {[
            ["Challenge", "#challenge"],
            ["Approach", "#approach"],
            ["Findings", "#findings"],
            ["Model", "#model"],
            ["See the solution", "#solution"],
          ].map(([label, href]) => (
            <a
              key={href}
              href={href}
              onClick={() => setMobileMenuOpen(false)}
            >
              {label}
            </a>
          ))}
        </nav>
      </header>

      {/* ======================================================
          HERO
          ====================================================== */}

      <section
        id="top"
        className="relative grid min-h-screen items-center overflow-hidden pb-20 pt-36"
      >
        <div className="data-grid" />

        <motion.div
          aria-hidden="true"
          className="absolute -right-72 -top-40 h-[650px] w-[650px] rounded-full bg-[radial-gradient(circle,rgba(39,211,227,0.16),transparent_67%)]"
          animate={{
            opacity: [0.35, 0.65, 0.35],
            scale: [1, 1.06, 1],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <motion.div
          aria-hidden="true"
          className="absolute -bottom-48 -left-64 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(51,161,253,0.13),transparent_70%)]"
          animate={{
            opacity: [0.2, 0.5, 0.2],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
          }}
        />

        <div className="container relative z-10">
          <motion.div
            className="max-w-[1050px]"
            variants={stagger}
            initial={false}
            animate="visible"
          >
            <motion.div variants={reveal}>
              <Eyebrow>
                10Alytics Global Hackathon · Education Track
              </Eyebrow>
            </motion.div>

            <motion.h1
              variants={reveal}
              className="hero-title m-0 max-w-[1050px] text-[clamp(4rem,9vw,9rem)] font-extrabold leading-[0.86] tracking-[-0.078em]"
            >
              Beyond access.
              <br />

              <span className="gradient-text">
                Into outcomes.
              </span>
            </motion.h1>

            <motion.p
              variants={reveal}
              className="mt-9 max-w-[770px] text-[clamp(1.08rem,1.7vw,1.3rem)] leading-[1.78] text-[var(--text-secondary)]"
            >
              Education access has expanded dramatically. Yet
              entering school does not guarantee progression,
              effective learning, or that scarce education
              resources translate into meaningful outcomes.
            </motion.p>

            <motion.p
              variants={reveal}
              className="mt-5 max-w-[710px] text-base font-semibold leading-7 text-[var(--text-primary)]"
            >
              We followed the evidence from access to exclusion,
              retention, learning and resource pressure to
              understand where targeted action could matter
              most.
            </motion.p>

            <motion.div
              variants={reveal}
              className="mt-8 flex flex-wrap gap-3"
            >
              <a
                href="#challenge"
                className="btn-primary"
              >
                Follow the evidence
                <ArrowDown size={16} />
              </a>
            </motion.div>
          </motion.div>

          <Reveal
            delay={0.3}
            className="mt-12"
          >
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                ["Access", "Who gets in?"],
                ["Retention", "Who progresses?"],
                ["Learning", "What is gained?"],
                ["Resources", "What enables it?"],
              ].map(([label, question]) => (
                <div
                  key={label}
                  className="glass-card p-5"
                >
                  <span className="text-[0.68rem] font-extrabold uppercase tracking-[0.14em] text-[var(--cyan)]">
                    {label}
                  </span>

                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    {question}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>

          <motion.a
            href="#challenge"
            className="mt-10 inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--text-muted)]"
            animate={{
              y: [0, 6, 0],
            }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
            }}
          >
            Scroll to investigate
            <ArrowDown size={14} />
          </motion.a>
        </div>
      </section>

      <div className="hairline" />

      {/* ======================================================
          CHALLENGE
          ====================================================== */}

      <StorySection
        id="challenge"
        eyebrow="01 · The challenge"
        title={
          <>
            Access is the beginning of education.
            <br />

            <span className="gradient-text">
              It is not the outcome.
            </span>
          </>
        }
        copy={
          <p>
            The case study required more than measuring
            enrolment. We needed to understand whether learners
            enter education, remain through lower secondary,
            develop effective learning, and benefit from
            resources suited to their actual constraints.
          </p>
        }
      >
        <Reveal className="mt-14">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Database,
                title: "Access",
                text: "Formal education exposure",
              },
              {
                icon: Target,
                title: "Exclusion",
                text: "Who remains outside school",
              },
              {
                icon: GraduationCap,
                title: "Retention",
                text: "Who completes lower secondary",
              },
              {
                icon: BrainCircuit,
                title: "Learning",
                text: "Effective years of schooling",
              },
            ].map(
              ({
                icon: Icon,
                title,
                text,
              }) => (
                <div
                  key={title}
                  className="glass-card p-6"
                >
                  <Icon
                    size={21}
                    color="var(--cyan)"
                  />

                  <h3 className="mt-5 font-bold tracking-[-0.03em]">
                    {title}
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-[var(--text-secondary)]">
                    {text}
                  </p>
                </div>
              )
            )}
          </div>
        </Reveal>

        <Reveal className="mt-14">
          <FindingTag>
            Uneven progress
          </FindingTag>

          <h3 className="mt-5 text-[clamp(1.7rem,3vw,3rem)] font-bold leading-[1.04] tracking-[-0.05em]">
            Access expanded, but unevenly.
          </h3>

          <p className="mt-3 max-w-[760px] leading-7 text-[var(--text-secondary)]">
            Formal education exposure improved substantially over
            time, but regional progress remained unequal. It did
            not tell us whether those years produced strong learning.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <Chart
              src="/images/analysis/access-over-time.png"
              alt="Long-term regional trends in the share of people with no formal education"
            />

            <Chart
              src="/images/analysis/access-regional-gap.png"
              alt="Regional comparison of formal and no-formal education shares"
            />
          </div>
          <SourceNote>
            Source: supplied case-study education data. Analysis: WINNERS FC.
          </SourceNote>
        </Reveal>
      </StorySection>

      {/* ======================================================
          APPROACH
          ====================================================== */}

      <StorySection
        id="approach"
        eyebrow="02 · How we investigated"
        shaded
        title={
          <>
            We started with four supplied datasets.
            <br />

            <span className="gradient-text">
              We did not merge them blindly.
            </span>
          </>
        }
        copy={
          <p>
            The datasets measured complementary parts of the
            problem but had different geographic and temporal
            coverage. Although 134 country and territory
            entities appeared across all four, there were no
            exact country-year observations common to all four.
          </p>
        }
      >
        <motion.div
          className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
          variants={stagger}
          initial={false}
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.12,
          }}
        >
          {startingQuestions.map((item) => (
            <motion.article
              key={item.number}
              variants={reveal}
              className="glass-card p-7"
            >
              <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--text-muted)]">
                Dataset {item.number}
              </span>

              <h3 className="mt-5 text-xl font-bold tracking-[-0.035em]">
                {item.title}
              </h3>

              <p className="mt-2 text-sm font-medium leading-6 text-[var(--cyan)]">
                {item.question}
              </p>

              <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">
                {item.copy}
              </p>
            </motion.article>
          ))}
        </motion.div>

        <Reveal className="mx-auto mt-12 max-w-[850px]">
          <div className="glass-card glass-card-highlight grid gap-5 p-7 sm:grid-cols-[52px_1fr]">
            <span className="grid h-[52px] w-[52px] place-items-center rounded-2xl bg-cyan-300/[0.08] text-[var(--cyan)]">
              <Search size={22} />
            </span>

            <div>
              <strong>
                Strategic integration, not forced integration.
              </strong>

              <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
                We used exact country-year joins where coverage
                aligned and selected the relevant combination
                for each analytical question.
              </p>
            </div>
          </div>
        </Reveal>

        <div className="mt-14 grid items-center gap-8 lg:grid-cols-[0.74fr_1.26fr]">
          <Reveal>
            <FindingTag>
              Supporting lens
            </FindingTag>

            <h3 className="mt-5 text-[clamp(1.7rem,3vw,3rem)] font-bold leading-[1.04] tracking-[-0.05em]">
              Gender mattered, but it was not the central
              resource question.
            </h3>

            <p className="mt-4 leading-7 text-[var(--text-secondary)]">
              Average gender gaps changed materially by
              education level. We retained gender as contextual
              evidence without allowing it to dominate the main
              intervention story.
            </p>
          </Reveal>

          <Chart
            src="/images/analysis/gender-gap-by-level.png"
            alt="Average gender enrolment gap across primary, secondary and tertiary education"
          />
        </div>

        <Reveal className="mt-14">
          <FindingTag>
            Learning inequality
          </FindingTag>

          <h3 className="mt-5 text-[clamp(1.9rem,3.5vw,3.6rem)] font-bold leading-[1.04] tracking-[-0.05em]">
            Effective learning remains deeply unequal.
          </h3>

          <p className="mt-3 max-w-[820px] leading-7 text-[var(--text-secondary)]">
            Country and territory outcomes in 2020 ranged from
            just over two to more than twelve learning-adjusted
            years. Effective learning followed regional and economic
            divides, with high-income and European groups approaching
            eleven years and low-income groups remaining close to four.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <Chart
              src="/images/analysis/learning-outcome-gap-2020.png"
              alt="Highest and lowest country learning-adjusted schooling levels in 2020"
            />

            <Chart
              src="/images/analysis/learning-regional-income-gap.png"
              alt="Learning-adjusted years of schooling by region and income group"
            />
          </div>
          <SourceNote>
            Source: supplied learning-adjusted schooling data. Analysis: WINNERS FC.
          </SourceNote>
        </Reveal>
      </StorySection>

      {/* ======================================================
          EXCLUSION
          ====================================================== */}

      <StorySection
        eyebrow="03 · Exclusion still matters"
        title={
          <>
            The global burden declined.
            <br />

            <span className="gradient-text">
              It did not disappear.
            </span>
          </>
        }
      >
        <div className="mt-14 grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
          <Chart
            src="/images/analysis/out-of-school-world-trend.png"
            alt="World out-of-school population by gender from 1970 to 2019"
          />

          <Reveal>
            <div className="text-[clamp(3.7rem,7vw,7rem)] font-extrabold leading-[0.88] tracking-[-0.075em] text-[#ef7878]">
              ≈257M
            </div>

            <h3 className="mt-5 text-[clamp(1.7rem,3vw,2.8rem)] font-bold leading-[1.04] tracking-[-0.05em]">
              outside school in the dataset&apos;s 2019 world
              observation.
            </h3>

            <p className="mt-4 leading-7 text-[var(--text-secondary)]">
              The global trend improved substantially, and the
              historical gender gap narrowed. The remaining
              absolute burden was still enormous.
            </p>

            <SourceNote>
              Approximate total calculated from the male and
              female World series for 2019.
            </SourceNote>
          </Reveal>
        </div>

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-[0.76fr_1.24fr]">
          <Reveal>
            <FindingTag>
              Unequal burden
            </FindingTag>

            <h3 className="mt-5 text-[clamp(1.7rem,3vw,3rem)] font-bold leading-[1.04] tracking-[-0.05em]">
              Exclusion remained highly concentrated.
            </h3>

            <p className="mt-4 leading-7 text-[var(--text-secondary)]">
              In 2015, the strongest country-coverage year in
              the supplied exclusion dataset, Ethiopia recorded
              10.3 million out-of-school children, adolescents
              and youth.
            </p>
          </Reveal>

          <Chart
            src="/images/analysis/out-of-school-country-burden.png"
            alt="Largest country out-of-school populations in 2015"
          />
        </div>
      </StorySection>

      {/* ======================================================
          TURNING POINT
          ====================================================== */}

      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#081b2b,#0c2d45_48%,#082131)] py-[96px]">
        <div className="data-grid" />

        <div className="container relative z-10">
          <Reveal className="max-w-[1050px]">
            <Eyebrow>
              The turning point
            </Eyebrow>

            <h2 className="m-0 text-[clamp(3rem,7vw,7.2rem)] font-extrabold leading-[0.9] tracking-[-0.075em]">
              The supplied data showed us{" "}
              <span className="gradient-text">
                the problem.
              </span>
              <br />
              It could not fully explain{" "}
              <span className="text-[var(--text-secondary)]">
                why outcomes differed.
              </span>
            </h2>

            <p className="mt-8 max-w-[740px] text-[clamp(1rem,1.5vw,1.15rem)] leading-8 text-[var(--text-secondary)]">
              Instead of collecting external data
              indiscriminately, we added six dimensions linked
              directly to exclusion, progression, capacity,
              investment, technology and economic context.
            </p>
          </Reveal>

          <motion.div
            className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
            variants={stagger}
            initial={false}
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.15,
            }}
          >
            {externalDimensions.map(
              ({
                icon: Icon,
                label,
              }) => (
                <motion.div
                  key={label}
                  variants={reveal}
                  className="glass-card flex items-center gap-3 p-5"
                >
                  <Icon
                    size={20}
                    color="var(--cyan)"
                  />

                  <span className="text-sm font-bold">
                    {label}
                  </span>
                </motion.div>
              )
            )}
          </motion.div>
        </div>
      </section>

      {/* ======================================================
          FINDINGS
          ====================================================== */}

      <StorySection
        id="findings"
        eyebrow="04 · What the evidence revealed"
        title={
          <>
            Once the datasets aligned, the strongest signals
            were{" "}
            <span className="gradient-text">
              difficult to ignore.
            </span>
          </>
        }
      >
        {findings.map((finding) => (
          <Finding
            key={finding.number}
            {...finding}
          />
        ))}

        <Reveal className="mt-14">
          <div className="grid items-start gap-8 lg:grid-cols-[0.38fr_0.62fr]">
            <div>
              <FindingTag>
                Income is not destiny
              </FindingTag>

              <h3 className="mt-5 text-[clamp(1.8rem,3vw,3rem)] font-bold leading-[1.03] tracking-[-0.05em]">
                Some systems outperform what income alone would
                suggest.
              </h3>

              <p className="mt-4 leading-7 text-[var(--text-secondary)]">
                Vietnam recorded 3.10 more learning-adjusted
                years than expected from its 2020 economic
                capacity, while Iraq recorded 3.79 fewer years.
              </p>
            </div>

            <Chart
              src="/images/analysis/learning-vs-economic-expectation-2020.png"
              alt="Learning performance relative to economic capacity in 2020"
            />
          </div>
        </Reveal>

        <div className="mt-14 grid items-center gap-8 lg:grid-cols-[0.72fr_1.28fr]">
          <Reveal>
            <FindingTag>
              Resource effectiveness
            </FindingTag>

            <h3 className="mt-5 text-[clamp(1.8rem,3.2vw,3.2rem)] font-bold leading-[1.03] tracking-[-0.055em]">
              Financial commitment is not the same as effective
              delivery.
            </h3>

            <p className="mt-4 leading-7 text-[var(--text-secondary)]">
              Solomon Islands, Botswana and Mozambique emerged
              as investigation priorities where relatively high
              spending coincided with comparatively weak
              learning.
            </p>

            <SourceNote>
              “Potential gap” is a screening label. It does not
              prove waste or causal inefficiency.
            </SourceNote>
          </Reveal>

          <Chart
            src="/images/analysis/spending-learning-gaps-2020.png"
            alt="Potential education spending and learning gaps in 2020"
          />
        </div>
      </StorySection>

      {/* ======================================================
          OVERLAPPING PRESSURES
          ====================================================== */}

      <StorySection
        eyebrow="05 · Where pressures overlap"
        shaded
        title={
          <>
            The question became:
            <br />

            <span className="gradient-text">
              what pressures overlap, and where?
            </span>
          </>
        }
        copy={
          <p>
            Screening scores identify investigation priorities.
            The scores do not prove causation, waste or policy
            failure.
          </p>
        }
      >
        <Reveal className="mt-14">
          <Chart
            src="/images/analysis/combined-resource-pressure-2020.png"
            alt="Countries facing combined education resource pressure in 2020"
          />

          <div className="mt-7 grid gap-6 lg:grid-cols-[0.7fr_1.3fr]">
            <h3 className="m-0 text-[clamp(1.7rem,3vw,2.8rem)] font-bold leading-[1.04] tracking-[-0.05em]">
              Three pressures.
              <br />
              One screening signal.
            </h3>

            <p className="m-0 leading-7 text-[var(--text-secondary)]">
              Several countries showed overlap between exclusion,
              qualified-teacher pressure and weak learning in the
              aligned 2020 sample.
            </p>
          </div>
        </Reveal>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <Reveal>
            <Chart
              src="/images/analysis/exclusion-learning-priority-2020.png"
              alt="Countries combining high exclusion and weak learning in 2020"
            />

            <h3 className="mt-5 tracking-[-0.035em]">
              Exclusion pressure
            </h3>

            <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
              The chart highlights countries with jointly strong
              exclusion and weak-learning profiles.
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <Chart
              src="/images/analysis/retention-learning-priority-2020.png"
              alt="Countries combining weak retention and weak learning in 2020"
            />

            <h3 className="mt-5 tracking-[-0.035em]">
              Retention pressure
            </h3>

            <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
              Weak lower-secondary completion and weak learning
              frequently occurred together, showing why
              retention needs to sit alongside access.
            </p>
          </Reveal>
        </div>

        <Reveal className="mt-14">
          <FindingTag>
            Digital readiness
          </FindingTag>

          <h3 className="mt-5 text-[clamp(1.9rem,3.5vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.055em]">
            Technology is an enabler. It is not the outcome.
          </h3>

          <p className="mt-4 max-w-[820px] leading-7 text-[var(--text-secondary)]">
            Internet access had a positive relationship with
            learning in the 48-country 2018 matched sample, but
            near-universal connectivity still produced a wide
            range of outcomes. The charts identify countries where
            weak digital access and weak learning overlap.
          </p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <Chart
              src="/images/analysis/internet-access-vs-learning.png"
              alt="Primary-school Internet access and learning quality in 2018"
            />

            <Chart
              src="/images/analysis/digital-learning-priority-2018.png"
              alt="Countries combining weak digital access and weak learning in 2018"
            />
          </div>

          <SourceNote>
            The digital-readiness analysis uses 48 matched
            country and territory observations from 2018.
            Source: World Bank data sources; analysis: WINNERS FC.
          </SourceNote>
        </Reveal>
      </StorySection>

      {/* ======================================================
          MODEL
          ====================================================== */}

      <StorySection
        id="model"
        eyebrow="06 · From evidence to prediction"
        title={
          <>
            The pattern was visible.
            <br />

            <span className="gradient-text">
              Could it generalize?
            </span>
          </>
        }
        copy={
          <p>
            We tested whether measurable country conditions
            could estimate effective learning outcomes in
            countries completely unseen during model training.
          </p>
        }
      >
        <Reveal className="mt-14">
          <div className="glass-card glass-card-highlight p-[clamp(26px,5vw,48px)]">
            <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
              <div>
                <FindingTag>
                  Model design
                </FindingTag>

                <h3 className="mt-5 text-[clamp(2rem,4vw,4rem)] font-bold leading-none tracking-[-0.06em]">
                  More variables were not automatically better.
                </h3>
              </div>

              <div>
                <p className="m-0 leading-7 text-[var(--text-secondary)]">
                  We constructed three candidate datasets to
                  balance information against geographic
                  coverage.
                </p>

                <div className="mt-6 grid gap-3">
                  {[
                    {
                      name: "Core Model",
                      variables:
                        "Exclusion + retention + economic context",
                      coverage:
                        "313 observations · 121 countries/territories",
                      role: "Selected deployment basis",
                      colour: "#37c98b",
                    },
                    {
                      name: "Resource Model",
                      variables:
                        "Core + spending + qualified-teacher pressure",
                      coverage:
                        "Reduced aligned-country coverage",
                      role: "Diagnostic layer",
                      colour: "#f5c451",
                    },
                    {
                      name: "Digital Model",
                      variables:
                        "Resource + primary-school Internet access",
                      coverage:
                        "Smallest aligned-country sample",
                      role: "Digital-readiness diagnostic",
                      colour: "#6fc4ff",
                    },
                  ].map((item) => (
                    <div
                      key={item.name}
                      className="grid gap-4 rounded-2xl border border-white/10 bg-white/[0.025] p-5 sm:grid-cols-[0.55fr_1.45fr]"
                    >
                      <div>
                        <strong>
                          {item.name}
                        </strong>

                        <div
                          className="mt-1 text-xs font-extrabold"
                          style={{
                            color: item.colour,
                          }}
                        >
                          {item.role}
                        </div>
                      </div>

                      <div>
                        <p className="m-0 text-sm leading-6 text-[var(--text-secondary)]">
                          {item.variables}
                        </p>

                        <p className="mt-1 text-xs text-[var(--text-muted)]">
                          {item.coverage}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal className="mt-12">
          <FindingTag>
            The Core Model
          </FindingTag>

          <h3 className="mt-5 text-[clamp(2rem,4vw,4rem)] font-bold leading-none tracking-[-0.06em]">
            Three inputs.
            <br />
            One learning target.
          </h3>

          <div className="mt-9 grid gap-4 lg:grid-cols-3">
            {coreFeatures.map(
              ({
                icon: Icon,
                title,
                variable,
                colour,
              }) => (
                <div
                  key={title}
                  className="glass-card p-6"
                >
                  <span
                    className="grid h-11 w-11 place-items-center rounded-xl"
                    style={{
                      background: `${colour}12`,
                      color: colour,
                    }}
                  >
                    <Icon size={20} />
                  </span>

                  <h4 className="mt-5 font-bold">
                    {title}
                  </h4>

                  <p className="mt-1 text-sm text-[var(--text-secondary)]">
                    {variable}
                  </p>
                </div>
              )
            )}
          </div>
        </Reveal>

        <div className="mt-12 grid items-center gap-8 lg:grid-cols-[0.74fr_1.26fr]">
          <Reveal>
            <FindingTag>
              Fair testing
            </FindingTag>

            <h3 className="mt-5 text-[clamp(1.9rem,3.5vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.055em]">
              We did not let the model see every country.
            </h3>

            <p className="mt-4 leading-7 text-[var(--text-secondary)]">
              A country-grouped split held entire countries out
              of training, creating a more demanding geographic
              generalization test.
            </p>
          </Reveal>

          <Reveal>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                ["96", "training countries"],
                [
                  "25",
                  "completely unseen test countries",
                ],
                [
                  "0",
                  "countries shared between train and test",
                ],
              ].map(([value, label]) => (
                <div
                  key={label}
                  className="glass-card p-5"
                >
                  <div className="metric-number">
                    {value}
                  </div>

                  <p className="metric-label">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-14">
          <FindingTag>
            Model competition
          </FindingTag>

          <h3 className="mt-5 text-[clamp(2rem,4vw,4.1rem)] font-bold leading-none tracking-[-0.06em]">
            Why Random Forest earned the deployment role.
          </h3>

          <p className="mt-4 max-w-[800px] leading-7 text-[var(--text-secondary)]">
            We compared the tuned Random Forest with the mean
            baseline, Linear Regression and Ridge Regression on
            the same fixed unseen-country test set. The validation
            chart shows predictions tracked observed outcomes,
            while larger errors remained and extreme outcomes were
            pulled toward the middle.
          </p>

          <div className="mt-6 grid items-stretch gap-5 md:grid-cols-2">
            <Chart
              src="/images/analysis/model-comparison.png"
              alt="Comparison of model performance on 25 unseen countries"
            />

            <Chart
              src="/images/analysis/actual-vs-predicted.png"
              alt="Random Forest actual versus predicted learning outcomes"
            />
          </div>
          <SourceNote>
            Source: matched case-study and external enrichment variables; analysis: WINNERS FC.
          </SourceNote>
        </Reveal>

        <motion.div
          className="metrics-grid mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
          variants={stagger}
          initial={false}
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.15,
          }}
        >
          {modelMetrics.map((metric) => (
            <motion.div
              key={metric.label}
              variants={reveal}
              className="glass-card p-5"
            >
              <div className="metric-number">
                {metric.value}
              </div>

              <strong className="mt-2 block">
                {metric.label}
              </strong>

              <p className="metric-label">
                {metric.copy}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <Reveal>
          <div className="mt-5 rounded-2xl border border-cyan-300/10 bg-cyan-300/[0.035] p-5 text-sm leading-7 text-[var(--text-secondary)]">
            R² = 0.882 means the model explained 88.2% of
            observed variation in the fixed holdout sample. It
            does not mean the model is “88.2% accurate.”
          </div>
        </Reveal>

        <Reveal className="mx-auto mt-14 max-w-[680px]">
          <div className="glass-card glass-card-highlight p-7 text-center">
            <FindingTag>
              Interpretation
            </FindingTag>

            <h3 className="mt-5 text-[clamp(1.9rem,3.4vw,3.4rem)] font-bold leading-[1.03] tracking-[-0.055em]">
              Economic context mattered most. Exclusion and
              retention still added signal.
            </h3>

            <p className="mt-4 leading-7 text-[var(--text-secondary)]">
              Permutation importance measured how much accuracy
              deteriorated when each feature was disrupted on
              unseen-country observations.
            </p>

            <SourceNote>
              Predictive importance describes usefulness to the
              model. It does not establish causal effects.
            </SourceNote>
          </div>
        </Reveal>
      </StorySection>

      {/* ======================================================
          DATA PROVENANCE
          ====================================================== */}

      <section className="section-tight border-t border-white/5">
        <div className="container">
          <Reveal>
            <FindingTag>
              Data provenance
            </FindingTag>

            <h2 className="section-title mt-5">
              Case-study evidence and external enrichment.
            </h2>

            <div className="mt-8 grid gap-4 lg:grid-cols-2">
              <div className="glass-card p-6">
                <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--cyan)]">
                  Provided case-study datasets
                </span>

                <ul className="mt-5 grid gap-3 text-sm leading-6 text-[var(--text-secondary)]">
                  <li>Basic Education Share</li>
                  <li>Gender Education Gap</li>
                  <li>Learning-Adjusted Years of Schooling</li>
                  <li>Out-of-School Children</li>
                </ul>

                <p className="mt-5 text-xs leading-6 text-[var(--text-muted)]">
                  These datasets are presented as organizer-provided
                  case-study inputs; no external provider is inferred.
                </p>
              </div>

              <div className="glass-card p-6">
                <span className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--cyan)]">
                  External enrichment
                </span>

                <p className="mt-5 text-sm font-bold">
                  World Bank data sources
                </p>

                <p className="mt-2 text-xs leading-6 text-[var(--text-secondary)]">
                  Education Statistics / EdStats, Human Capital Project (HCP),
                  and Data360-distributed indicators used for exclusion,
                  retention, spending, teacher-capacity and digital-readiness analysis.
                </p>

                <ul className="mt-3 grid gap-2 text-sm leading-6 text-[var(--text-secondary)]">
                  <li>Out-of-school rate</li>
                  <li>Government expenditure on education (% of GDP)</li>
                  <li>Primary pupil-qualified-teacher ratio</li>
                  <li>Primary-school Internet access for pedagogical purposes</li>
                  <li>Lower-secondary completion rate</li>
                </ul>

                <p className="mt-5 text-sm font-bold">
                  IMF / World Economic Outlook
                </p>

                <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                  GDP per capita, constant PPP international dollars
                </p>
              </div>
            </div>

            <p className="mt-5 max-w-[850px] text-xs leading-6 text-[var(--text-muted)]">
              Source attribution provided; licensing subject to the original provider&apos;s terms.
              Analysis: WINNERS FC.
            </p>
          </Reveal>
        </div>
      </section>

      {/* ======================================================
          MODEL BOUNDARIES
          ====================================================== */}

      <StorySection
        eyebrow="07 · Guardrails"
        shaded
        title={
          <>
            A useful model needs boundaries.
            <br />

            <span className="gradient-text">
              We make ours visible.
            </span>
          </>
        }
      >
        <div className="mt-12 grid gap-4 lg:grid-cols-2">
          <Reveal>
            <div className="glass-card h-full border border-emerald-300/15 p-7">
              <CheckCircle2
                size={27}
                color="var(--teal)"
              />

              <h3 className="mt-5 text-xl font-bold tracking-[-0.035em]">
                What the model can support
              </h3>

              <div className="mt-6 grid gap-3">
                {canDo.map((item) => (
                  <div
                    key={item}
                    className="grid grid-cols-[18px_1fr] gap-3 text-sm leading-6 text-[var(--text-secondary)]"
                  >
                    <CheckCircle2
                      size={16}
                      color="var(--teal)"
                    />

                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.08}>
            <div className="glass-card h-full border border-red-300/15 p-7">
              <ShieldCheck
                size={27}
                color="#ef7878"
              />

              <h3 className="mt-5 text-xl font-bold tracking-[-0.035em]">
                What the model cannot establish
              </h3>

              <div className="mt-6 grid gap-3">
                {cannotDo.map((item) => (
                  <div
                    key={item}
                    className="grid grid-cols-[18px_1fr] gap-3 text-sm leading-6 text-[var(--text-secondary)]"
                  >
                    <XCircle
                      size={16}
                      color="#ef7878"
                    />

                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-12">
          <div className="grid gap-9 lg:grid-cols-[0.65fr_1.35fr]">
            <div>
              <FindingTag>
                Methodology
              </FindingTag>

              <h3 className="mt-5 text-[clamp(1.8rem,3.3vw,3.3rem)] font-bold leading-[1.03] tracking-[-0.055em]">
                What we deliberately did not do.
              </h3>
            </div>

            <div className="grid gap-3">
              {[
                "We did not force all supplied datasets into an empty four-way country-year join.",
                "We did not treat regional aggregates as individual countries.",
                "We did not describe correlations as causal effects.",
                "We did not describe screening scores as proof of waste or failure.",
                "We did not treat scenario-year labels as guaranteed forecasts.",
                "We did not select the model using training performance alone.",
              ].map((item, index) => (
                <div
                  key={item}
                  className="grid grid-cols-[34px_1fr] gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4"
                >
                  <span className="grid h-[30px] w-[30px] place-items-center rounded-lg bg-cyan-300/[0.06] text-xs font-extrabold text-[var(--cyan)]">
                    {String(index + 1).padStart(
                      2,
                      "0"
                    )}
                  </span>

                  <span className="text-sm leading-7 text-[var(--text-secondary)]">
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </StorySection>

      {/* ======================================================
          SOLUTION REVEAL
          ====================================================== */}

      <section
        id="solution"
        className="relative overflow-hidden bg-[linear-gradient(145deg,#071824,#0d2f48_52%,#092033)] py-[96px]"
      >
        <div className="data-grid" />

        <motion.div
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 h-[700px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(39,211,227,0.09),transparent_67%)]"
          animate={{
            opacity: [0.25, 0.55, 0.25],
            scale: [1, 1.08, 1],
          }}
          transition={{
            duration: 9,
            repeat: Infinity,
          }}
        />

        <div className="container relative z-10">
          <Reveal className="mx-auto max-w-[1000px] text-center">
            <Eyebrow>
              What the investigation became
            </Eyebrow>

            <p className="m-0 text-[clamp(1rem,1.4vw,1.14rem)] leading-7 text-[var(--text-secondary)]">
              The evidence gave us the problem.
              <br />
              The model gave us an engine.
            </p>

            <h2 className="mt-6 text-[clamp(4rem,9vw,9rem)] font-extrabold leading-[0.86] tracking-[-0.08em]">
              <span className="gradient-text">
                EduCheck
              </span>
              <br />
              turns both into action.
            </h2>

            <p className="mx-auto mt-9 max-w-[710px] text-[clamp(1rem,1.5vw,1.15rem)] leading-8 text-[var(--text-secondary)]">
              The full decision-support tool moves beyond this
              evidence story into country exploration,
              learning-risk estimates, constraint diagnostics
              and transparent scenario exploration.
            </p>
          </Reveal>

          <motion.div
            className="mt-14 grid gap-4 lg:grid-cols-3"
            variants={stagger}
            initial={false}
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.15,
            }}
          >
            {[
              {
                icon: Database,
                title: "Explore countries",
                text:
                  "Move from global patterns to country-level profiles and data availability.",
              },
              {
                icon: Target,
                title: "Understand constraints",
                text:
                  "See where exclusion, retention and available resource pressures appear strongest.",
              },
              {
                icon: Sparkles,
                title: "Test scenarios",
                text:
                  "Explore association-based learning estimates under alternative input assumptions.",
              },
            ].map(
              ({
                icon: Icon,
                title,
                text,
              }) => (
                <motion.div
                  key={title}
                  variants={reveal}
                  className="glass-card p-7"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-300/[0.07] text-[var(--cyan)]">
                    <Icon size={21} />
                  </span>

                  <h3 className="mt-5 font-bold tracking-[-0.035em]">
                    {title}
                  </h3>

                  <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
                    {text}
                  </p>
                </motion.div>
              )
            )}
          </motion.div>
        </div>
      </section>

      {/* ======================================================
          FINAL CTA
          ====================================================== */}

      <section className="section">
        <div className="container">
          <Reveal>
            <div className="glass-card glass-card-highlight relative overflow-hidden px-6 py-[clamp(48px,8vw,95px)] text-center">
              <div className="data-grid" />

              <div className="relative z-10 mx-auto max-w-[920px]">
                <Eyebrow>
                  Continue the journey
                </Eyebrow>

                <h2 className="m-0 text-[clamp(3.2rem,7vw,7rem)] font-extrabold leading-[0.9] tracking-[-0.075em]">
                  You&apos;ve seen how we arrived here.
                  <br />

                  <span className="gradient-text">
                    Now explore the solution.
                  </span>
                </h2>

                <p className="mx-auto mt-7 max-w-[650px] leading-8 text-[var(--text-secondary)]">
                  Continue into EduCheck for country profiles,
                  learning-risk estimates, constraint
                  diagnostics and scenario exploration.
                </p>

                <div className="mt-9 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="btn-primary cursor-not-allowed opacity-60"
                  >
                    Open EduCheck — deployment pending
                    <ExternalLink size={16} />
                  </button>

                  <a
                    href="#model"
                    className="btn-secondary"
                  >
                    Review the model
                    <LineChart size={16} />
                  </a>
                </div>

                <SourceNote>
                  The production application link will be connected
                  before final submission.
                </SourceNote>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ======================================================
          FOOTER
          ====================================================== */}

      <footer className="pb-12 pt-5">
        <div className="container">
          <div className="hairline" />

          <div className="grid gap-6 pt-7 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <div className="flex items-center gap-2 font-extrabold">
                <span className="grid h-8 w-8 place-items-center rounded-xl bg-gradient-to-br from-[#33a1fd] to-[#27d3e3] text-[#04131f]">
                  <GraduationCap size={16} />
                </span>

                EduCheck
              </div>

              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Education Track · Evidence Story
              </p>
            </div>

            <div className="text-xs leading-6 text-[var(--text-muted)] sm:text-right">
              Evidence → Insight → Prediction → Action
              <br />
              10Alytics Global Hackathon
            </div>
          </div>
        </div>
      </footer>
    </main>
  );
}