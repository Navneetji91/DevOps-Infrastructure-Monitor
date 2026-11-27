import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ArrowRight, Layers, Rocket } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';

const ABOUT_POINTS = [
  {
    title: 'Automated Infrastructure',
    description: 'Manage infrastructure using Terraform.',
    icon: Layers,
  },
  {
    title: 'Simplified Deployment',
    description: 'Configure and deploy applications using Ansible.',
    icon: Rocket,
  },
  {
    title: 'Continuous Monitoring',
    description: 'Monitor website availability using Nagios Core.',
    icon: Activity,
  },
];

const WORKFLOW_STEPS = [
  { step: '01', label: 'Provision', tool: 'Terraform' },
  { step: '02', label: 'Deploy', tool: 'Ansible' },
  { step: '03', label: 'Monitor', tool: 'Nagios Core' },
];

const CORE_CARDS = [
  {
    title: 'Terraform - Provision',
    description:
      'Provision Docker containers and isolated bridge networks cleanly from infrastructure-as-code templates.',
    icon: Layers,
  },
  {
    title: 'Ansible - Deploy',
    description:
      'Automate application configuration and deploy web files to the target server directory with repeatable playbooks.',
    icon: Rocket,
  },
  {
    title: 'Nagios - Monitor',
    description:
      'Track Nagios Core health, HTTP status codes, and response times in real time.',
    icon: Activity,
  },
];

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section
          id="home"
          className="scroll-mt-16 border-b border-slate-100 bg-gradient-to-b from-blue-50/60 via-white to-white py-20 sm:py-24"
        >
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <h1 className="text-4xl font-extrabold tracking-tight text-navy-900 sm:text-5xl">
              See Your Infrastructure.{' '}
              <span className="text-blue-600">Control Everything.</span>
            </h1>

            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Netscope is a lightweight DevOps automation and monitoring
              platform built with Terraform, Ansible, Nagios Core, and Docker.
            </p>

            <div className="mt-8">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-colors hover:bg-blue-700"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section
          id="about"
          className="scroll-mt-16 border-b border-slate-100 bg-white py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid items-center gap-10 md:grid-cols-2">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-blue-600">
                  Overview
                </span>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-navy-900 sm:text-3xl">
                  About Netscope
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
                  Netscope is a lightweight DevOps infrastructure automation and
                  monitoring platform designed to simplify server management. It
                  demonstrates how Terraform, Ansible, and Nagios Core work
                  together to provision infrastructure, automate website
                  deployment, and monitor server health.
                </p>
              </div>

              <div className="space-y-4 rounded-2xl border border-blue-100/80 bg-[#F8FBFF] p-6 shadow-soft">
                {ABOUT_POINTS.map((point) => {
                  const Icon = point.icon;
                  return (
                    <div key={point.title} className="flex items-start gap-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-navy-900">
                          {point.title}
                        </h3>
                        <p className="mt-0.5 text-sm text-slate-600">
                          {point.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Workflow & Three Technology Cards Section */}
        <section
          id="how-it-works"
          className="scroll-mt-16 bg-gradient-to-b from-white to-blue-50/35 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            {/* Simple Workflow Strip */}
            <div className="mb-12 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-blue-100/80 bg-[#F8FBFF] px-6 py-4">
              <span className="mr-1 text-xs font-bold uppercase tracking-widest text-blue-600">
                How It Works
              </span>
              {WORKFLOW_STEPS.map((item, index) => (
                <React.Fragment key={item.step}>
                  <div className="inline-flex items-center gap-2 rounded-xl bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-900 ring-1 ring-slate-200/80">
                    <span className="font-mono text-blue-600">{item.step}</span>
                    <span>{item.label}</span>
                    <span className="text-slate-400">({item.tool})</span>
                  </div>
                  {index < WORKFLOW_STEPS.length - 1 && (
                    <ArrowRight className="hidden h-4 w-4 text-blue-400 sm:block" />
                  )}
                </React.Fragment>
              ))}
            </div>

            {/* Three Existing Technology Cards */}
            <div id="technologies" className="scroll-mt-20">
              <div className="grid gap-6 md:grid-cols-3">
                {CORE_CARDS.map((card) => {
                  const Icon = card.icon;
                  return (
                    <div
                      key={card.title}
                      className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-7 shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
                    >
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600 ring-1 ring-blue-100">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h2 className="mt-5 text-lg font-bold tracking-tight text-navy-900">
                        {card.title}
                      </h2>
                      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                        {card.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export default LandingPage;
