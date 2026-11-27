import React from 'react';
import Logo from '../common/Logo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto flex max-w-5xl flex-col items-start justify-between gap-3 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <Logo to="/" size="sm" />
        <p className="text-xs text-slate-500">
          Netscope — Infrastructure Automation &amp; Monitoring Platform (Mock Frontend Preview)
        </p>
      </div>
    </footer>
  );
}

export default Footer;
