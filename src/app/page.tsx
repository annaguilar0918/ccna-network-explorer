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

  // Respect hash links when navigating from module pages (e.g., /#cli, /#lab)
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
      .filter((l) => l.hasLab || (mod.id === 'ccna-1' && l.slug === 'mod-01-networking-today'))
      .map((l) => ({
        courseId: mod.id,
        courseCode: mod.code,
        courseNum: idx + 1,
        ...l,
      }))
  ).filter((item) => !course || item.courseNum === course);

  return (
    <div className="ccna-home min-h-screen bg-[#0F172A] text-[#E2E8F0]">
      <style>{`
.ccna-home *{box-sizing:border-box}.ccna-home{--bg:#0F172A;--panel:#1E293B;--text:#E2E8F0;--heading:#F8FAFC;--muted:#94A3B8;--line:#334155;--accent:#38BDF8;font-family:var(--font-space-grotesk),ui-sans-serif,system-ui,sans-serif}.ccna-home header,.ccna-home .panel,.ccna-home article{background:var(--panel);border:1px solid var(--line);border-radius:12px;padding:18px}.ccna-home header{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap}.ccna-home h2{font-size:21px;margin:0 0 12px;color:var(--heading)}.ccna-home h3{margin:0 0 10px;color:var(--heading)}.ccna-home strong,.ccna-home b{color:var(--heading)}.ccna-home p{line-height:1.6}.ccna-home small,.ccna-home .muted{color:var(--muted)}.ccna-home .ctrl-btn,.ccna-home .panel input,.ccna-home .panel select{font:inherit;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px 14px}.ccna-home .ctrl-btn{cursor:pointer;font-weight:600;white-space:nowrap;flex-shrink:0;transition:border-color 0.15s ease,color 0.15s ease,background-color 0.15s ease}.ccna-home .ctrl-btn:hover{border-color:var(--accent);color:var(--accent)}.ccna-home .ctrl-btn.active{background:var(--accent);border-color:var(--accent);color:#0F172A}.ccna-home .ctrl-btn:disabled{opacity:0.45;cursor:not-allowed}.ccna-home button:focus-visible,.ccna-home input:focus-visible,.ccna-home select:focus-visible,.ccna-home a:focus-visible{outline:3px solid var(--accent);outline-offset:2px}.ccna-home .tab-nav{display:flex;gap:8px;flex-wrap:nowrap;align-items:center;overflow-x:auto;margin:16px 0;padding-bottom:2px}.ccna-home .row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.ccna-home article{overflow-wrap:anywhere;background:#0F172A;border-color:var(--line)}.ccna-home code{display:block;background:#0B1120;border:1px solid var(--line);padding:10px;border-radius:8px;color:var(--accent);white-space:pre-wrap;font-family:var(--font-jetbrains-mono),ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px}.ccna-home .correct{color:#34d399;font-weight:600}.ccna-home .wrong{color:#fb7185;font-weight:600}.ccna-home footer{padding:20px 0 8px;color:var(--muted);font-size:13px;border-top:1px solid var(--line);margin-top:24px}@media(prefers-reduced-motion:reduce){.ccna-home *{scroll-behavior:auto!important;transition:none!important}}
`}</style>

      {/* Toggleable Left Sidebar Drawer (hidden by default on load) */}
      <CourseExplorerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        selectedCourse={course}
        onSelectCourse={setCourse}
        activeTab={tab}
        onSelectTab={setTab}
      />

      {/* Full-Width Main Workspace */}
      <div className="min-w-0 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <header className="!border-[#1E2D4A] !bg-[#0F1A2E] !p-5 sm:!px-6">
            <div>
              <h1 className="m-0 font-sans text-3xl sm:text-4xl font-bold uppercase tracking-[0.06em] text-[#F8FAFC] leading-tight">
                CCNA <span className="text-[#38BDF8]">Network</span>{' '}
                <span className="italic font-semibold text-[#60A5FA]">
                  Explorer
                </span>
              </h1>
              <p className="mt-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#94A3B8]">
                Interactive CCNA 200-301 Protocol &amp; Networking Lab
              </p>
            </div>
          </header>

          {/* Top Navigation Bar: "All Courses" (replaces "Learn") + Protocols, CLI, Troubleshoot, Quiz */}
          <nav aria-label="Main workspace navigation" className="tab-nav">
            <button
              type="button"
              aria-expanded={sidebarOpen}
              className={`ctrl-btn inline-flex items-center gap-2 ${
                sidebarOpen ? 'active' : ''
              }`}
              onClick={() => setSidebarOpen((o) => !o)}
            >
              <PanelLeft className="h-4 w-4" />
              All Courses
            </button>

            {TOP_TABS.map((t) => (
              <button
                type="button"
                key={t}
                className={tab === t ? 'ctrl-btn active' : 'ctrl-btn'}
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </nav>

          {/* Active Main Content View */}
          {tab === 'Protocols' ? (
            <ProtocolExplorer />
          ) : (
            <section className="panel">
              {tab === 'CLI' && <CliReference course={course} />}

              {tab === 'Troubleshoot' && (
                <>
                  <h2>Broken network scenarios</h2>
                  <div className="space-y-3">
                    {labs.map((l, i) => (
                      <article key={l.title}>
                        <h3>{l.title}</h3>
                        <p>
                          <b>Problem:</b> {l.symptom}
                        </p>
                        <p>
                          <b>Investigate:</b> {l.checks}
                        </p>
                        <button
                          type="button"
                          className="ctrl-btn mt-2"
                          onClick={() => setOpenLab(openLab === i ? -1 : i)}
                        >
                          {openLab === i
                            ? 'Hide solution'
                            : 'Reveal diagnosis and fix'}
                        </button>
                        {openLab === i && (
                          <div className="mt-3 rounded-lg border border-[#F59E0B]/40 bg-amber-500/10 p-3 text-sm">
                            <p>
                              <b className="text-[#F59E0B]">Correction:</b>{' '}
                              <span className="text-[#FDE68A]">{l.fix}</span>
                            </p>
                            <p className="mt-1">
                              <b className="text-[#F59E0B]">Verify:</b>{' '}
                              <code className="mt-1">{l.verify}</code>
                            </p>
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </>
              )}

              {tab === 'Quiz' && (
                <>
                  <h2>Knowledge check</h2>
                  <div className="row mb-4 justify-between">
                    <p>
                      Score:{' '}
                      <b className="text-[#38BDF8]">
                        {quiz.filter((q, i) => answers[i] === q[2]).length}
                      </b>{' '}
                      / {quiz.length} · Answered {Object.keys(answers).length}
                    </p>
                    <button
                      type="button"
                      className="ctrl-btn"
                      onClick={() => setAnswers({})}
                    >
                      Reset quiz
                    </button>
                  </div>
                  <div className="space-y-3">
                    {quiz.map((q, i) => (
                      <article key={q[0]}>
                        <h3>
                          {i + 1}. {q[0]}
                        </h3>
                        <div className="row">
                          {q[1].map((a, j) => (
                            <button
                              type="button"
                              key={a}
                              className={
                                answers[i] === j
                                  ? 'ctrl-btn active'
                                  : 'ctrl-btn'
                              }
                              disabled={answers[i] !== undefined}
                              onClick={() =>
                                setAnswers((old) => ({ ...old, [i]: j }))
                              }
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                        {answers[i] !== undefined && (
                          <p
                            className={`mt-2 ${
                              answers[i] === q[2] ? 'correct' : 'wrong'
                            }`}
                          >
                            {answers[i] === q[2] ? 'Correct' : 'Incorrect'} —{' '}
                            {q[3]}
                          </p>
                        )}
                      </article>
                    ))}
                  </div>
                </>
              )}

              {tab === 'Lab' && (
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <FlaskConical className="h-5 w-5 text-[#38BDF8]" />
                      <h2 className="!mb-0">Hands-On CCNA Labs</h2>
                    </div>
                    <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
                      Practice with the interactive ARP &amp; MAC-learning
                      topology below or jump straight into any Packet Tracer
                      curriculum lab.
                    </p>
                  </div>

                  <ModuleVisualizer {...arpVisualizerData} />

                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {labModules.map((item) => (
                      <Link
                        key={`${item.courseId}/${item.slug}`}
                        href={`/courses/${item.courseId}/${item.slug}#lab`}
                        className="group flex flex-col justify-between rounded-xl border border-[#334155] bg-[#0F172A] p-4 transition hover:border-[#38BDF8]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#38BDF8]">
                              {item.courseCode}
                            </span>
                            <span className="rounded bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-[#F59E0B]">
                              LAB
                            </span>
                          </div>
                          <h3 className="mt-1.5 !mb-1 text-sm font-bold text-[#F8FAFC] group-hover:text-[#38BDF8]">
                            {item.title}
                          </h3>
                          <p className="text-xs leading-relaxed text-[#94A3B8]">
                            {item.summary}
                          </p>
                        </div>
                        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#38BDF8]">
                          Open Lab Module
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          <footer>
            CCNA Network Explorer · Independent educational simulator · Not
            affiliated with Cisco. Course grouping is approximate; supplementary
            topics are included. CLI examples require compatible equipment or
            simulators.
          </footer>
        </div>
      </div>
    </div>
  );
}
