import type { Metadata } from 'next';
import styles from './quantum-layout.module.css';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { instructorAuthenticated } from '@/lib/auth/instructor';
import { MINITAB_ADMIN_COOKIE } from '@/lib/utils/minitabAuth';
import { AppHeader } from '@/components/layout/AppHeader';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: 'Quantum Practice | A-Factor STEM Studio',
  description: 'Twelve guided Quantum ESPRESSO exercises for NaMgBr₃: setup, structure, electronic properties, phonons, transport and reproducibility.',
};

export default async function QuantumPracticePage() {
  const session = (await cookies()).get(MINITAB_ADMIN_COOKIE)?.value;
  if (!await instructorAuthenticated(session)) redirect('/minitab/admin/login');
  return (
    <div className={styles.shell}>
      <AppHeader />
      <main className={styles.main}>
        <section aria-label="About Quantum Practice" className={`${styles.intro} border-b border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950 sm:px-6`}>
          <a href="/minitab/admin" className="inline-block py-1 font-medium underline underline-offset-4">Instructor dashboard</a>
          <h1 className="font-semibold">Quantum Practice · NaMgBr₃</h1>
          <p>Instructor-only workspace. Progress and notes stay in this browser; they are not uploaded or synced. Use a trusted device and export a backup.</p>
          <a className="inline-block py-1 font-medium underline underline-offset-4" href="/quantum-practice-lab/index.html">Open the workspace in a full page</a>
        </section>
        <iframe
          src="/quantum-practice-lab/index.html"
          title="Quantum Practice learning track and browser-local notebook"
          className={styles.frame}
          allow="clipboard-write"
        />
      </main>
    </div>
  );
}
