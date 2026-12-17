'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, FlaskConical, PanelLeft } from 'lucide-react';
import CourseExplorerSidebar, {
  ExplorerTabId,
} from '@/components/course-explorer-sidebar';
import ProtocolExplorer from '@/components/protocol-explorer';
import CliReference from '@/components/cli-reference';
import ModuleVisualizer from '@/components/module-visualizer';
import { arpVisualizerData } from '@/data/ccna-data';
import { CURRICULUM } from '@/lib/curriculum';

const labs = [
  {
    title: 'DHCP relay failure',
    symptom: 'PC in a remote subnet cannot obtain an IPv4 lease.',
    checks:
      'Check VLAN, interface status, relay address, routing and DHCP pool.',
    fix: 'On the client-facing Layer 3 interface configure ip helper-address with the actual DHCP server address.',
    verify:
      'show running-config interface g0/0; show ip dhcp binding on server; renew client lease.',
  },
  {
    title: 'VLAN trunk mismatch',
    symptom: 'Same-VLAN hosts on different switches cannot communicate.',
    checks: 'Check access VLAN, allowed VLANs, trunk status and STP.',
    fix: 'Correct access VLAN and trunk allowed list on the affected links.',
    verify: 'show vlan brief; show interfaces trunk; ping peer.',
  },
  {
    title: 'OSPF adjacency failure',
    symptom: 'Two directly connected routers do not become neighbors.',
    checks:
      'Check IP subnet, area, timers, authentication, passive interface and MTU.',
    fix: 'Correct the specific mismatch; do not reset the entire routing process unnecessarily.',
    verify: 'show ip ospf neighbor; show ip route ospf.',
  },
  {
    title: 'Static route failure',
    symptom: 'Local gateway responds but remote network is unreachable.',
    checks: 'Inspect routing table, next hop, interface and return path.',
    fix: 'Correct destination prefix or reachable next hop; ensure return routing.',
    verify: 'show ip route; ping; traceroute.',
  },
  {
    title: 'NAT failure',
    symptom: 'Inside host reaches router but not external server.',
    checks:
      'Check routing, inside/outside roles, NAT ACL and translation table.',
    fix: 'Correct the identified NAT or routing configuration.',
    verify: 'show ip nat translations; show ip nat statistics.',
  },
];

const quiz = [
  [
    'Which protocol resolves a local IPv4 next-hop MAC?',
    ['DNS', 'ARP', 'OSPF', 'TCP'],
    1,
    'ARP maps IPv4 addresses to local-link MAC addresses.',
  ],
  [
    'Which protocol prevents Layer 2 loops?',
    ['STP', 'DHCP', 'NTP', 'NAT'],
    0,
    'STP creates a loop-free logical topology.',
  ],
  [
    'Which command checks OSPF neighbors?',
    ['show vlan brief', 'show ip arp', 'show ip ospf neighbor', 'show logging'],
    2,
    'The neighbor table reveals adjacency states.',
  ],
  [
    'What is the normal usable host count for /26?',
    ['64', '62', '30', '126'],
    1,
    '64 total minus network and broadcast addresses.',
  ],
  [
    'Which protocol uses TCP port 22?',
    ['Telnet', 'SSH', 'SNMP', 'TFTP'],
    1,
    'SSH encrypts remote administration.',
  ],
  [
    'Where is DHCP relay configured?',
    [
      'Client-facing L3 interface',
      'Every access port',
      'DNS server',
      'Only WAN interface',
    ],
    0,
    'The relay receives client broadcasts on that interface.',
  ],
  [
    'What does PAT use to distinguish flows?',
    ['VLAN names', 'Transport identifiers', 'STP costs', 'DNS names'],
    1,
    'PAT commonly uses TCP/UDP ports.',
  ],
  [
    'What happens at the end of an ACL?',
    ['Permit all', 'Restart router', 'Implicit deny', 'Send DNS request'],
    2,
    'Unmatched traffic is denied.',
  ],
] as const;

const HASH_TO_TAB: Record<string, ExplorerTabId> = {
  '#protocols': 'Protocols',
  '#cli': 'CLI',
  '#troubleshoot': 'Troubleshoot',
  '#quiz': 'Quiz',
  '#lab': 'Lab',
};

const TOP_TABS: ExplorerTabId[] = ['Protocols', 'CLI', 'Troubleshoot', 'Quiz'];

export default function Page() {
  const [course, setCourse] = useState(0);
  const [tab, setTab] = useState<ExplorerTabId>('Protocols');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [openLab, setOpenLab] = useState(-1);

  useEffect(() => {
    const syncFromHash = () => {
      const mapped = HASH_TO_TAB[window.location.hash.toLowerCase()];
      if (mapped) setTab(mapped);
    };
    syncFromHash();
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const labModules = CURRICULUM.flatMap((mod, idx) =>
    mod.lessons
      .filter(
        (l) =>
          l.hasLab ||
          (mod.id === 'ccna-1' && l.slug === 'mod-01-networking-today')
      )
      .map((l) => ({
        courseId: mod.id,
        courseCode: mod.code,
        courseNum: idx + 1,
        ...l,
      }))
  ).filter((item) => !course || item.courseNum === course);

  return (
    <div className="min-h-screen bg-[#121212] text-[#f4f4f5]">
      {/* Toggleable Left Sidebar Drawer (hidden by default on load) */}
      <CourseExplorerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        selectedCourse={course}
        onSelectCourse={setCourse}
        activeTab={tab}
        onSelectTab={setTab}
      />

      {/* Slim 56px (h-14) Sticky Rackmount Top Navbar */}
      <header className="sticky top-0 z-30 h-14 border-b border-[#27272a] bg-[#18181b]/95 backdrop-blur">
        <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          {/* Left: Compact Hardware Brand Mark */}
          <div className="flex shrink-0 items-center gap-2.5">
            <h1 className="m-0 text-sm sm:text-base font-bold tracking-tight text-[#f4f4f5]">
              CCNA EXPLORER
            </h1>
            <span className="hidden sm:inline-block rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#f59e0b]">
              200-301 LAB
            </span>
          </div>

          {/* Right/Center: Crisp Flat Navigation Tabs with Amber Bottom Indicator */}
          <nav
            aria-label="Main workspace navigation"
            className="flex h-full items-stretch gap-1 overflow-x-auto"
          >
            <button
              type="button"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((o) => !o)}
              className={`inline-flex shrink-0 items-center gap-1.5 border-b-2 px-3 text-xs font-semibold transition ${
                sidebarOpen
                  ? 'border-[#f59e0b] text-[#f59e0b]'
                  : 'border-transparent text-[#a1a1aa] hover:text-[#f4f4f5]'
              }`}
            >
              <PanelLeft className="h-3.5 w-3.5" />
              All Courses
            </button>

            {TOP_TABS.map((t) => {
              const isActive = tab === t;
              return (
                <button
                  type="button"
                  key={t}
                  onClick={() => setTab(t)}
                  className={`inline-flex shrink-0 items-center border-b-2 px-3 text-xs font-semibold transition ${
                    isActive
                      ? 'border-[#f59e0b] text-[#f4f4f5]'
                      : 'border-transparent text-[#a1a1aa] hover:text-[#f4f4f5]'
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Interactive Workspace (Above-the-Fold Priority) */}
      <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
        {tab === 'Protocols' ? (
          <ProtocolExplorer />
        ) : (
          <section className="rounded-[2px] border border-[#27272a] bg-[#18181b] p-4 sm:p-5">
            {tab === 'CLI' && <CliReference course={course} />}

            {tab === 'Troubleshoot' && (
              <div>
                <div className="border-b border-[#27272a] pb-3">
                  <h2 className="m-0 text-base font-bold text-[#f4f4f5]">
                    Broken network scenarios
                  </h2>
                  <p className="mt-1 text-xs text-[#a1a1aa]">
                    Diagnose common CCNA Layer 2/3 misconfigurations and verify
                    with Cisco IOS show commands.
                  </p>
                </div>

                <div className="divide-y divide-[#27272a]">
                  {labs.map((l, i) => (
                    <article key={l.title} className="py-4 first:pt-4 last:pb-1">
                      <h3 className="m-0 text-sm font-bold text-[#f4f4f5]">
                        {l.title}
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#a1a1aa]">
                        <strong className="text-[#f4f4f5]">Problem:</strong>{' '}
                        {l.symptom}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#a1a1aa]">
                        <strong className="text-[#f4f4f5]">Investigate:</strong>{' '}
                        {l.checks}
                      </p>
                      <button
                        type="button"
                        onClick={() => setOpenLab(openLab === i ? -1 : i)}
                        className={`mt-2.5 rounded-[2px] border px-3 py-1.5 text-xs font-semibold transition ${
                          openLab === i
                            ? 'border-[#f59e0b] bg-[#f59e0b] text-[#0d0d0f]'
                            : 'border-[#27272a] bg-[#0d0d0f] text-[#f4f4f5] hover:border-[#f59e0b] hover:text-[#f59e0b]'
                        }`}
                      >
                        {openLab === i
                          ? 'Hide solution'
                          : 'Reveal diagnosis and fix'}
                      </button>
                      {openLab === i && (
                        <div className="mt-3 border-l-2 border-[#f59e0b] bg-[#0d0d0f] px-3.5 py-2.5 text-xs">
                          <p className="text-[#f4f4f5]">
                            <strong className="text-[#f59e0b]">
                              Correction:
                            </strong>{' '}
                            {l.fix}
                          </p>
                          <p className="mt-2 font-mono text-[11px] text-[#22c55e]">
                            <strong className="font-sans text-[#a1a1aa]">
                              Verify:{' '}
                            </strong>
                            {l.verify}
                          </p>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            {tab === 'Quiz' && (
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#27272a] pb-3">
                  <div>
                    <h2 className="m-0 text-base font-bold text-[#f4f4f5]">
                      Knowledge check
                    </h2>
                    <p className="mt-0.5 font-mono text-xs tabular-nums text-[#a1a1aa]">
                      Score:{' '}
                      <strong className="text-[#22c55e]">
                        {quiz.filter((q, i) => answers[i] === q[2]).length}
                      </strong>{' '}
                      / {quiz.length} · Answered {Object.keys(answers).length}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAnswers({})}
                    className="rounded-[2px] border border-[#27272a] bg-[#0d0d0f] px-3 py-1.5 text-xs font-semibold text-[#f4f4f5] transition hover:border-[#f59e0b] hover:text-[#f59e0b]"
                  >
                    Reset quiz
                  </button>
                </div>

                <div className="divide-y divide-[#27272a]">
                  {quiz.map((q, i) => (
                    <article key={q[0]} className="py-4 last:pb-1">
                      <h3 className="m-0 text-sm font-semibold text-[#f4f4f5]">
                        <span className="mr-1.5 font-mono text-[#f59e0b]">
                          {i + 1}.
                        </span>
                        {q[0]}
                      </h3>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {q[1].map((a, j) => {
                          const picked = answers[i] === j;
                          return (
                            <button
                              type="button"
                              key={a}
                              disabled={answers[i] !== undefined}
                              onClick={() =>
                                setAnswers((old) => ({ ...old, [i]: j }))
                              }
                              className={`rounded-[2px] border px-3 py-1.5 text-xs font-medium transition disabled:cursor-default ${
                                picked
                                  ? 'border-[#f59e0b] bg-[#f59e0b] font-semibold text-[#0d0d0f]'
                                  : 'border-[#27272a] bg-[#0d0d0f] text-[#f4f4f5] hover:border-[#f59e0b] disabled:opacity-60'
                              }`}
                            >
                              {a}
                            </button>
                          );
                        })}
                      </div>
                      {answers[i] !== undefined && (
                        <p
                          className={`mt-2 text-xs font-medium ${
                            answers[i] === q[2]
                              ? 'text-[#22c55e]'
                              : 'text-rose-400'
                          }`}
                        >
                          {answers[i] === q[2] ? 'Correct' : 'Incorrect'} —{' '}
                          {q[3]}
                        </p>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            )}

            {tab === 'Lab' && (
              <div className="space-y-5">
                <div className="border-b border-[#27272a] pb-3">
                  <div className="flex items-center gap-2">
                    <FlaskConical className="h-4 w-4 text-[#f59e0b]" />
                    <h2 className="m-0 text-base font-bold text-[#f4f4f5]">
                      Hands-On CCNA Labs
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#a1a1aa]">
                    Step through the interactive ARP &amp; MAC-learning topology
                    or jump straight into any curriculum lab.
                  </p>
                </div>

                <ModuleVisualizer {...arpVisualizerData} />

                <div className="divide-y divide-[#27272a] border border-[#27272a] bg-[#0d0d0f]">
                  {labModules.map((item) => (
                    <Link
                      key={`${item.courseId}/${item.slug}`}
                      href={`/courses/${item.courseId}/${item.slug}#lab`}
                      className="group flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#18181b]"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[10px] font-semibold text-[#f59e0b]">
                            {item.courseCode}
                          </span>
                          <span className="rounded-[2px] border border-[#f59e0b]/40 bg-[#f59e0b]/10 px-1 py-0.5 font-mono text-[9px] font-bold text-[#f59e0b]">
                            LAB
                          </span>
                        </div>
                        <h3 className="mt-1 m-0 text-sm font-semibold text-[#f4f4f5] group-hover:text-[#f59e0b]">
                          {item.title}
                        </h3>
                        <p className="mt-0.5 text-xs text-[#a1a1aa]">
                          {item.summary}
                        </p>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold text-[#f59e0b]">
                        Open
                        <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        <footer className="mt-6 border-t border-[#27272a] py-4 font-mono text-[11px] text-[#71717a]">
          CCNA Explorer · Independent educational simulator · Not affiliated
          with Cisco. CLI examples require compatible equipment or simulators.
        </footer>
      </div>
    </div>
  );
}
