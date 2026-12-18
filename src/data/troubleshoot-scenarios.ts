import type { IsoNodeKind, StepBadgeType } from '@/data/protocol-explorer-data';

export interface TroubleshootNodeDef {
  id: string;
  label: string;
  ip: string;
  kind: IsoNodeKind;
  x: number; // SVG x in 780x405 canvas
  y: number; // SVG y in 780x405 canvas
}

export interface TroubleshootStepCheck {
  label: string;
  detail: string;
  command?: string;
}

export interface TroubleshootStepOutcome {
  condition: string;
  tone: 'amber' | 'blue' | 'green';
  summary: string;
  command?: string;
  checks?: TroubleshootStepCheck[];
}

export interface TroubleshootStepDef {
  no: number;
  /** Short plain-English check/instruction shown on the row (NO spoiler title) */
  instruction: string;
  /** Plain-English live explanation shown in the top-left overlay on the diagram */
  overlayText: string;
  /** Commands revealed when the step's dropdown arrow is expanded */
  commands: string[];
  /** Detailed solution / Yes-No branching guidance revealed inside the step dropdown */
  guidance: string;
  /** Optional structured multi-outcome decision guide inside the step dropdown */
  outcomes?: TroubleshootStepOutcome[];
  badge: StepBadgeType;
  tagTitle: string;
  tagDetail: string;
  fromNodeId: string;
  toNodeId: string;
  pathNodeIds?: string[];
}

export interface SequenceFlowNode {
  id: string;
  /** Linked right-column step number (1-based) for click/highlight sync */
  stepNo: number;
  prompt: string;
  detail?: string;
  commands?: string[];
  bullets?: string[];
  next?: SequenceFlowNode;
  branches?: {
    no: {
      label?: string;
      node: SequenceFlowNode;
    };
    yes: {
      label?: string;
      node: SequenceFlowNode;
    };
  };
}

export interface TroubleshootScenario {
  id: string;
  number: number;
  /** Hidden until the user expands the bottom Diagnosis & Fix dropdown */
  hiddenTitle: string;
  symptom: string;
  diagnosis: string;
  fix: string;
  verify: string;
  nodes: TroubleshootNodeDef[];
  links: [string, string][];
  steps: TroubleshootStepDef[];
  sequenceFlow: SequenceFlowNode;
}

export const TROUBLESHOOT_SCENARIOS: TroubleshootScenario[] = [
  // =========================================================================
  // SCENARIO 1 (Hidden title: DHCP relay failure)
  // =========================================================================
  {
    id: 'scenario-1',
    number: 1,
    hiddenTitle: 'DHCP relay failure',
    symptom: 'PC in a remote subnet cannot obtain an IPv4 lease.',
    diagnosis:
      'DHCP Discover messages are Layer 2 broadcasts (255.255.255.255) that routers drop by default. Because the DHCP server sits on a remote subnet, the client-facing Layer 3 gateway interface is missing a valid ip helper-address.',
    fix: 'On the client-facing Layer 3 interface (G0/0), configure ip helper-address <dhcp-server-ip>, verify routing to the server, and ensure the matching DHCP pool has free leases.',
    verify:
      'show running-config interface g0/0; show ip dhcp binding (on server); ipconfig /release && ipconfig /renew (on PC).',
    nodes: [
      { id: 'pc', label: 'Remote PC', ip: '169.254.x.x', kind: 'client', x: 105, y: 275 },
      { id: 'sw', label: 'Access Switch', ip: 'VLAN 10 · Fa0/1', kind: 'switch', x: 295, y: 230 },
      { id: 'r1', label: 'Gateway R1', ip: 'G0/0 · 192.168.10.1', kind: 'router', x: 485, y: 225 },
      { id: 'dhcp', label: 'DHCP Server', ip: '10.0.50.10', kind: 'server', x: 670, y: 265 },
    ],
    links: [
      ['pc', 'sw'],
      ['sw', 'r1'],
      ['r1', 'dhcp'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Run ipconfig /all — check if DHCP is enabled and whether the IPv4 address starts with 169.254.x.x.',
        overlayText:
          'Checking the PC adapter with ipconfig /all to verify DHCP client status and look for a 169.254.x.x APIPA address.',
        commands: ['ipconfig /all'],
        guidance:
          'Compare the ipconfig /all output against the three possible outcomes below:',
        outcomes: [
          {
            condition: '1. DHCP Enabled = No',
            tone: 'amber',
            summary:
              'The adapter is set to a static IP. Switch it to obtain an IP automatically and re-check ipconfig /all.',
            command: 'netsh interface ip set address "Ethernet" dhcp',
          },
          {
            condition: '2. DHCP Enabled = Yes & IPv4 starts with 169.254.x.x (APIPA)',
            tone: 'blue',
            summary:
              'No DHCP server was reached. Run release and renew to force a fresh DORA broadcast; if it still times out, continue to Step 2.',
            command: 'ipconfig /release && ipconfig /renew',
          },
          {
            condition:
              '3. DHCP Enabled = Yes & IPv4 is NOT APIPA (valid-looking IP, e.g., 192.168.x.x or 10.x.x.x)',
            tone: 'green',
            summary:
              'The PC did receive a lease, so the issue is likely a wrong subnet/VLAN, wrong gateway, DNS issue, or rogue DHCP server — NOT a missing DHCP relay.',
            checks: [
              {
                label: 'Check the Subnet & Default Gateway',
                detail:
                  'Compare the IPv4 address and Subnet Mask against the expected VLAN subnet. Inspect Default Gateway and DHCP Server in ipconfig /all.',
                command: 'ipconfig /all',
              },
              {
                label: 'Test Local Gateway',
                detail:
                  'Ping the default gateway. If it fails, check switch port VLAN assignment (show interfaces status) and router interface status (show ip interface brief).',
                command: 'ping <default-gateway>  |  show interfaces status  |  show ip interface brief',
              },
              {
                label: 'Test External / Remote IP',
                detail:
                  'Ping an external or remote server IP. If the gateway responds but the remote IP fails, check routing (show ip route) and NAT/ACLs.',
                command: 'ping 8.8.8.8  |  show ip route',
              },
              {
                label: 'Test DNS',
                detail:
                  'If IP ping works but domain lookup fails, the DHCP scope is handing out the wrong DNS server.',
                command: 'nslookup google.com',
              },
              {
                label: 'Check for a Rogue DHCP Server',
                detail:
                  'Compare the DHCP Server IP shown in ipconfig /all against the real DHCP server (10.0.50.10). If it is an unexpected IP, enable DHCP Snooping on the access switch and trust only the legitimate uplink.',
                command:
                  'ip dhcp snooping\nip dhcp snooping vlan 10\ninterface g0/1\n ip dhcp snooping trust',
              },
            ],
          },
        ],
        badge: 'dns',
        tagTitle: 'CLIENT CHECK',
        tagDetail: 'ipconfig /all',
        fromNodeId: 'pc',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'If a 169.254.x.x (APIPA) address appears, release and renew the lease to force a fresh DORA broadcast.',
        overlayText:
          'The PC broadcasts a fresh DHCP Discover across the LAN, which reaches Gateway R1 and stops if relay is missing.',
        commands: ['ipconfig /release', 'ipconfig /renew'],
        guidance:
          'APIPA (169.254.0.0/16) means the host never received a DHCP Offer. Releasing and renewing forces a new DHCP Discover broadcast. If this assigns a valid IP, the issue is solved; if it times out again, continue to Step 3 to inspect the switch and router.',
        badge: 'request',
        tagTitle: 'DHCP DISCOVER',
        tagDetail: 'Broadcast 255.255.255.255',
        fromNodeId: 'pc',
        toNodeId: 'r1',
        pathNodeIds: ['pc', 'sw', 'r1'],
      },
      {
        no: 3,
        instruction:
          'Verify the switch access port is up, not err-disabled, and assigned to the intended client VLAN.',
        overlayText:
          'Inspecting the access switch port status and VLAN membership to confirm client frames reach the gateway.',
        commands: ['show interfaces status', 'show vlan brief'],
        guidance:
          'If the port is shut, err-disabled, or in the wrong VLAN, the host cannot reach the Layer 3 gateway interface. Confirm Fa0/1 is connected in VLAN 10 (and that PortFast is enabled so DHCP does not time out during STP listening/learning).',
        badge: 'tcp',
        tagTitle: 'SWITCH PORT',
        tagDetail: 'VLAN 10 · Connected',
        fromNodeId: 'sw',
        toNodeId: 'r1',
      },
      {
        no: 4,
        instruction:
          'Inspect the client-facing Layer 3 router interface for a relay command forwarding broadcasts to the remote server.',
        overlayText:
          'Checking Gateway R1 G0/0 to see whether ip helper-address relays UDP 67/68 broadcasts as unicast to 10.0.50.10.',
        commands: [
          'show running-config interface g0/0',
          'interface g0/0',
          ' ip helper-address 10.0.50.10',
        ],
        guidance:
          'Routers block Layer 2 broadcasts by default. If ip helper-address is missing or points to the wrong IP on G0/0, configure ip helper-address 10.0.50.10 so R1 converts the client broadcast into a unicast packet toward the DHCP server.',
        badge: 'request',
        tagTitle: 'UNICAST RELAY',
        tagDetail: 'Helper → 10.0.50.10',
        fromNodeId: 'r1',
        toNodeId: 'dhcp',
      },
      {
        no: 5,
        instruction:
          'Confirm routing to the server and verify an active matching address pool with available leases, then re-test.',
        overlayText:
          'Server 10.0.50.10 checks its matching pool and returns the DHCP Offer/ACK back through R1 to the remote PC.',
        commands: [
          'show ip route 10.0.50.10',
          'show ip dhcp pool',
          'show ip dhcp binding',
        ],
        guidance:
          'Ensure R1 can reach 10.0.50.10, the server has a route back to 192.168.10.0/24, and the pool is not exhausted. Run ipconfig /renew on the PC and confirm the new lease appears in show ip dhcp binding.',
        badge: 'response',
        tagTitle: 'LEASE COMMITTED',
        tagDetail: 'Offer / ACK Returned',
        fromNodeId: 'dhcp',
        toNodeId: 'pc',
        pathNodeIds: ['dhcp', 'r1', 'sw', 'pc'],
      },
    ],
    sequenceFlow: {
      id: 's1-f1',
      stepNo: 1,
      prompt: 'DHCP Enabled?',
      detail: 'Open Command Prompt and check the active adapter.',
      commands: ['ipconfig /all'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's1-f2-no',
            stepNo: 1,
            prompt: 'Static IP Configured',
            detail: 'Set adapter to obtain an IP address automatically.',
            commands: ['netsh interface ip set address "Ethernet" dhcp'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's1-f2-yes',
            stepNo: 1,
            prompt: 'IPv4 starts with 169.254.x.x (APIPA)?',
            detail: 'Check whether Windows self-assigned an APIPA address.',
            branches: {
              yes: {
                label: 'YES (APIPA)',
                node: {
                  id: 's1-f3-apipa',
                  stepNo: 2,
                  prompt: 'Release & Renew Lease',
                  detail: 'Force a fresh DORA broadcast. Still fails?',
                  commands: ['ipconfig /release', 'ipconfig /renew'],
                  next: {
                    id: 's1-f4-sw',
                    stepNo: 3,
                    prompt: 'Check Switch Port VLAN & Status',
                    detail: 'Confirm port is up, not err-disabled, and in VLAN 10.',
                    commands: ['show interfaces status', 'show vlan brief'],
                    next: {
                      id: 's1-f5-rtr',
                      stepNo: 4,
                      prompt: 'Check Router Relay Address',
                      detail: 'Verify ip helper-address on client-facing L3 interface.',
                      commands: [
                        'show running-config interface g0/0',
                        'ip helper-address 10.0.50.10',
                      ],
                      next: {
                        id: 's1-f6-pool',
                        stepNo: 5,
                        prompt: 'Verify Routing & DHCP Pool',
                        detail: 'Confirm reachability, free leases & binding.',
                        commands: [
                          'show ip route 10.0.50.10',
                          'show ip dhcp pool',
                          'show ip dhcp binding',
                        ],
                      },
                    },
                  },
                },
              },
              no: {
                label: 'NO (Valid Lease)',
                node: {
                  id: 's1-f3-nonapipa',
                  stepNo: 1,
                  prompt: 'Valid Lease Received (Not Missing Relay)',
                  detail:
                    'PC got an IP — isolate subnet/gateway, routing, DNS, or rogue server:',
                  bullets: [
                    'Subnet & Gateway: ping <default-gateway>',
                    'External / Remote IP: ping 8.8.8.8 & show ip route',
                    'DNS Resolution: nslookup google.com',
                    'Rogue DHCP Check: compare server IP (10.0.50.10) & enable ip dhcp snooping',
                  ],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 2 (Hidden title: VLAN trunk mismatch)
  // =========================================================================
  {
    id: 'scenario-2',
    number: 2,
    hiddenTitle: 'VLAN trunk mismatch',
    symptom: 'Same-VLAN hosts on different switches cannot communicate.',
    diagnosis:
      'Frames for the hosts\' VLAN are being dropped between switches because an access port is assigned to the wrong VLAN, the inter-switch link is not trunking, or the VLAN is omitted from the trunk\'s allowed VLAN list.',
    fix: 'Assign both host ports to the correct access VLAN, ensure the uplink is an operational 802.1Q trunk, and permit the VLAN using switchport trunk allowed vlan add <id> on both switches.',
    verify: 'show vlan brief; show interfaces trunk; show spanning-tree vlan <id>; ping <peer-ip>.',
    nodes: [
      { id: 'pc1', label: 'Host A', ip: '192.168.10.11', kind: 'client', x: 105, y: 275 },
      { id: 'sw1', label: 'Switch A', ip: 'Fa0/1 · G0/1', kind: 'switch', x: 295, y: 230 },
      { id: 'sw2', label: 'Switch B', ip: 'G0/1 · Fa0/2', kind: 'switch', x: 490, y: 230 },
      { id: 'pc2', label: 'Host B', ip: '192.168.10.12', kind: 'client', x: 670, y: 270 },
    ],
    links: [
      ['pc1', 'sw1'],
      ['sw1', 'sw2'],
      ['sw2', 'pc2'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify both host ports are UP and assigned to the exact same active VLAN in each switch\'s local VLAN database.',
        overlayText:
          'Checking Switch A and Switch B access ports to confirm both hosts sit in the same active VLAN.',
        commands: ['show vlan brief', 'show interfaces status'],
        guidance:
          'If the VLAN does not exist locally or a host port is still in default VLAN 1, create the VLAN and run switchport mode access + switchport access vlan 10. If both access ports match, proceed to Step 2.',
        badge: 'dns',
        tagTitle: 'ACCESS PORTS',
        tagDetail: 'Verify VLAN 10',
        fromNodeId: 'pc1',
        toNodeId: 'sw1',
      },
      {
        no: 2,
        instruction:
          'Check whether the inter-switch uplink appears as an active 802.1Q trunk on both switches.',
        overlayText:
          'Inspecting the inter-switch uplink G0/1 between Switch A and Switch B for operational 802.1Q trunking.',
        commands: ['show interfaces trunk', 'show interfaces g0/1 switchport'],
        guidance:
          'If both sides are set to Dynamic Auto (or one side is forced to Access), no trunk forms. Configure switchport mode trunk and switchport nonegotiate on both uplink ports.',
        badge: 'request',
        tagTitle: '802.1Q TRUNK',
        tagDetail: 'Check Link Mode',
        fromNodeId: 'sw1',
        toNodeId: 'sw2',
      },
      {
        no: 3,
        instruction:
          'Inspect the Allowed VLAN list and Native VLAN on both ends of the inter-switch link.',
        overlayText:
          'Verifying VLAN 10 is permitted in the allowed VLAN list and that both switches share the same Native VLAN.',
        commands: [
          'show interfaces trunk',
          'interface g0/1',
          ' switchport trunk allowed vlan add 10',
        ],
        guidance:
          'If VLAN 10 is missing from "Vlans allowed on trunk", tagged frames are dropped at the uplink. Always use the "add" keyword (switchport trunk allowed vlan add 10) so you do not overwrite existing VLANs.',
        badge: 'tcp',
        tagTitle: 'ALLOWED VLANS',
        tagDetail: 'VID 10 + Native Match',
        fromNodeId: 'sw2',
        toNodeId: 'sw1',
      },
      {
        no: 4,
        instruction:
          'Confirm Spanning Tree is forwarding on the uplink for this VLAN and verify host-to-host ping.',
        overlayText:
          'Frames now cross Switch A, traverse the 802.1Q trunk in STP Forwarding state, and reach Host B.',
        commands: ['show spanning-tree vlan 10', 'ping 192.168.10.12'],
        guidance:
          'Check that the trunk port is in FWD (not BLK/BKN) state for VLAN 10. Once verified, ping between Host A and Host B to confirm end-to-end Layer 2 connectivity.',
        badge: 'response',
        tagTitle: 'L2 FORWARDING',
        tagDetail: 'Ping 192.168.10.12 OK',
        fromNodeId: 'pc1',
        toNodeId: 'pc2',
        pathNodeIds: ['pc1', 'sw1', 'sw2', 'pc2'],
      },
    ],
    sequenceFlow: {
      id: 's2-f1',
      stepNo: 1,
      prompt: 'Both Host Ports in Same Active Access VLAN?',
      detail: 'Inspect VLAN database and port assignment on both switches.',
      commands: ['show vlan brief', 'show interfaces status'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's2-f2-no',
            stepNo: 1,
            prompt: 'Fix Access Port VLAN',
            detail: 'Create VLAN and assign host port to matching access VLAN.',
            commands: [
              'vlan 10',
              'switchport mode access',
              'switchport access vlan 10',
            ],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's2-f2-yes',
            stepNo: 2,
            prompt: 'Inter-Switch Uplink Active 802.1Q Trunk?',
            detail: 'Confirm uplink G0/1 is trunking on both ends.',
            commands: ['show interfaces trunk'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's2-f3-no',
                  stepNo: 2,
                  prompt: 'Force Static 802.1Q Trunk',
                  detail: 'Enable unconditional trunking and disable DTP.',
                  commands: [
                    'interface g0/1',
                    'switchport mode trunk',
                    'switchport nonegotiate',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's2-f3-yes',
                  stepNo: 3,
                  prompt: 'Check Allowed VLAN List & Native VLAN',
                  detail: 'Ensure VLAN 10 is permitted and Native VLAN matches.',
                  commands: ['switchport trunk allowed vlan add 10'],
                  next: {
                    id: 's2-f4-stp',
                    stepNo: 4,
                    prompt: 'Verify STP Forwarding & Retest Ping',
                    detail: 'Confirm uplink is FWD on VLAN 10 and peer pings.',
                    commands: ['show spanning-tree vlan 10', 'ping 192.168.10.12'],
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 3 (Hidden title: OSPF adjacency failure)
  // =========================================================================
  {
    id: 'scenario-3',
    number: 3,
    hiddenTitle: 'OSPF adjacency failure',
    symptom: 'Two directly connected routers do not become neighbors.',
    diagnosis:
      'OSPF routers require matching IPv4 subnet/mask, Area ID, Hello/Dead timers, Authentication, Network Type, and MTU, non-passive interfaces, and unique Router IDs before forming FULL adjacency.',
    fix: 'Correct the specific mismatched OSPF parameter on the affected interface or process; do not reset the entire routing process unnecessarily.',
    verify: 'show ip ospf neighbor; show ip ospf interface brief; show ip route ospf.',
    nodes: [
      { id: 'r1', label: 'Router R1', ip: 'G0/0 · 10.0.12.1/30', kind: 'router', x: 145, y: 265 },
      { id: 'sw', label: 'Interconnect', ip: '224.0.0.5 Multicast', kind: 'switch', x: 385, y: 225 },
      { id: 'r2', label: 'Router R2', ip: 'G0/0 · 10.0.12.2/30', kind: 'router', x: 630, y: 250 },
    ],
    links: [
      ['r1', 'sw'],
      ['sw', 'r2'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Confirm both router interfaces are UP/UP, share the exact same IPv4 subnet mask, and pass direct ping.',
        overlayText:
          'Testing Layer 1–3 connectivity between Router R1 (10.0.12.1) and Router R2 (10.0.12.2).',
        commands: ['show ip interface brief', 'ping 10.0.12.2'],
        guidance:
          'If either interface is administratively down or configured with a mismatched subnet mask (e.g. /30 vs /24), OSPF Hellos will be ignored. Fix the interface state or mask first before checking routing settings.',
        badge: 'tcp',
        tagTitle: 'L3 REACHABILITY',
        tagDetail: '10.0.12.1 ↔ .2 /30',
        fromNodeId: 'r1',
        toNodeId: 'r2',
        pathNodeIds: ['r1', 'sw', 'r2'],
      },
      {
        no: 2,
        instruction:
          'Verify the routing process is active on both interfaces in the same Area and neither link is set to passive.',
        overlayText:
          'Checking whether R1 and R2 both send Hello packets on G0/0 inside the same Area without passive-interface blocking them.',
        commands: ['show ip ospf interface brief', 'show ip protocols'],
        guidance:
          'If an interface is missing from show ip ospf interface brief, fix its network/area statement. If passive-interface is enabled on G0/0, remove it with no passive-interface g0/0 so Hello multicasts (224.0.0.5) are transmitted.',
        badge: 'dns',
        tagTitle: 'AREA & PASSIVE',
        tagDetail: 'Area 0 · 224.0.0.5',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 3,
        instruction:
          'Compare Hello/Dead intervals, Network Type, and Authentication parameters side-by-side on both peers.',
        overlayText:
          'Comparing interface timers, authentication keys, and network types between R1 and R2.',
        commands: [
          'show ip ospf interface g0/0',
          'interface g0/0',
          ' ip ospf hello-interval 10',
          ' ip ospf dead-interval 40',
        ],
        guidance:
          'Even a single mismatch in Hello/Dead timers or authentication keys drops incoming Hellos silently. Align the mismatched parameter directly on the interface without clearing unrelated OSPF neighbors.',
        badge: 'request',
        tagTitle: 'TIMERS & AUTH',
        tagDetail: 'Hello 10s / Dead 40s',
        fromNodeId: 'r1',
        toNodeId: 'r2',
        pathNodeIds: ['r1', 'sw', 'r2'],
      },
      {
        no: 4,
        instruction:
          'Check for EXSTART/EXCHANGE MTU mismatches or duplicate Router IDs, then verify FULL adjacency and routes.',
        overlayText:
          'Verifying MTU parity and unique Router IDs so R1 and R2 reach FULL adjacency and install OSPF routes.',
        commands: [
          'show ip ospf neighbor',
          'show interfaces g0/0 | include MTU',
          'show ip route ospf',
        ],
        guidance:
          'Peers stuck in EXSTART/EXCHANGE usually have mismatched interface MTUs. Confirm both interfaces match (1500 bytes), ensure Router IDs are unique, and verify FULL state in show ip ospf neighbor.',
        badge: 'response',
        tagTitle: 'FULL ADJACENCY',
        tagDetail: 'LSDB Synced · Routes OK',
        fromNodeId: 'r2',
        toNodeId: 'r1',
        pathNodeIds: ['r2', 'sw', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's3-f1',
      stepNo: 1,
      prompt: 'Interfaces UP/UP in Same IPv4 Subnet & Pinging?',
      detail: 'Verify Layer 1–3 connectivity across the router link.',
      commands: ['show ip interface brief', 'ping 10.0.12.2'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's3-f2-no',
            stepNo: 1,
            prompt: 'Fix Interface State or Subnet Mask',
            detail: 'Bring interface up and align IPv4 subnet mask.',
            commands: ['ip address 10.0.12.1 255.255.255.252', 'no shutdown'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's3-f2-yes',
            stepNo: 2,
            prompt: 'Same Area & Interface NOT Passive?',
            detail: 'Check active routing interfaces and passive-interface list.',
            commands: ['show ip ospf interface brief', 'show ip protocols'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's3-f3-no',
                  stepNo: 2,
                  prompt: 'Align Area & Remove Passive',
                  detail: 'Allow Hello multicasts (224.0.0.5) on the link.',
                  commands: ['no passive-interface g0/0', 'ip ospf 1 area 0'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's3-f3-yes',
                  stepNo: 3,
                  prompt: 'Match Timers, Auth & Network Type',
                  detail: 'Align Hello/Dead intervals and authentication keys.',
                  commands: [
                    'show ip ospf interface g0/0',
                    'ip ospf hello-interval 10 / dead-interval 40',
                  ],
                  next: {
                    id: 's3-f4-mtu',
                    stepNo: 4,
                    prompt: 'Check MTU Parity & Unique Router ID',
                    detail: 'Resolve EXSTART/EXCHANGE stalls and verify FULL.',
                    commands: [
                      'show ip ospf neighbor',
                      'show interfaces g0/0 | include MTU',
                      'show ip route ospf',
                    ],
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 4 (Hidden title: Static route failure)
  // =========================================================================
  {
    id: 'scenario-4',
    number: 4,
    hiddenTitle: 'Static route failure',
    symptom: 'Local gateway responds but remote network is unreachable.',
    diagnosis:
      'Either the local router lacks a matching static/default route, points to an unreachable or mistyped next-hop IP, or the remote router lacks a return route back to the source subnet.',
    fix: 'Correct the destination prefix/mask or reachable next-hop IP on the local router, and verify every router along the path has a matching return route.',
    verify: 'show ip route; show ip route static; ping <remote-ip>; traceroute <remote-ip>.',
    nodes: [
      { id: 'pc', label: 'Local Host', ip: '192.168.1.10', kind: 'client', x: 105, y: 275 },
      { id: 'r1', label: 'Local R1', ip: '192.168.1.1', kind: 'router', x: 300, y: 230 },
      { id: 'r2', label: 'Remote R2', ip: '10.0.12.2', kind: 'router', x: 495, y: 230 },
      { id: 'srv', label: 'Remote Server', ip: '10.20.0.50', kind: 'server', x: 670, y: 270 },
    ],
    links: [
      ['pc', 'r1'],
      ['r1', 'r2'],
      ['r2', 'srv'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Inspect the local router\'s routing table to confirm a matching route exists for the remote destination subnet.',
        overlayText:
          'Checking Local R1\'s routing table to see whether it knows how to forward packets toward 10.20.0.50.',
        commands: ['show ip route', 'show ip route 10.20.0.50'],
        guidance:
          'If no route (and no 0.0.0.0/0 default route) matches 10.20.0.50, R1 drops the packet and returns ICMP Destination Unreachable. Add ip route 10.20.0.0 255.255.255.0 10.0.12.2.',
        badge: 'dns',
        tagTitle: 'RIB LOOKUP',
        tagDetail: 'show ip route',
        fromNodeId: 'pc',
        toNodeId: 'r1',
      },
      {
        no: 2,
        instruction:
          'Verify the configured next-hop IP is reachable and the exit interface toward the next router is UP/UP.',
        overlayText:
          'Testing next-hop reachability from Local R1 to Remote R2 (10.0.12.2) across the transit link.',
        commands: [
          'show ip route static',
          'show ip interface brief',
          'ping 10.0.12.2',
        ],
        guidance:
          'A static route disappears from the RIB if its exit interface is down or next-hop is unreachable. Correct any mistyped next-hop IP (no ip route ... then add the valid route) and verify ping to 10.0.12.2.',
        badge: 'request',
        tagTitle: 'NEXT-HOP TEST',
        tagDetail: 'Ping 10.0.12.2',
        fromNodeId: 'r1',
        toNodeId: 'r2',
      },
      {
        no: 3,
        instruction:
          'Run traceroute toward the remote server to determine whether packets fail on the forward path or return path.',
        overlayText:
          'Tracing hop-by-hop from Local Host through R1 and R2 toward 10.20.0.50 to isolate the drop point.',
        commands: ['traceroute 10.20.0.50'],
        guidance:
          'If traceroute stops at R1, the forward route is wrong or missing. If traceroute reaches R2 (10.0.12.2) and then times out, forward routing works — check return routing on R2 in Step 4.',
        badge: 'tcp',
        tagTitle: 'TRACEROUTE',
        tagDetail: 'Hop-by-Hop Path',
        fromNodeId: 'pc',
        toNodeId: 'srv',
        pathNodeIds: ['pc', 'r1', 'r2', 'srv'],
      },
      {
        no: 4,
        instruction:
          'Check the remote router for a return route back to the source subnet, then re-test end-to-end ping.',
        overlayText:
          'Confirming Remote R2 has a return route for 192.168.1.0/24 so replies travel back to Local Host.',
        commands: [
          'show ip route 192.168.1.0',
          'ip route 192.168.1.0 255.255.255.0 10.0.12.1',
          'ping 10.20.0.50',
        ],
        guidance:
          'Routing must be bidirectional. If Remote R2 lacks a route back to 192.168.1.0/24, it drops reply packets silently. Add the return static route and confirm end-to-end ping succeeds.',
        badge: 'response',
        tagTitle: 'RETURN PATH OK',
        tagDetail: 'Bidirectional Ping',
        fromNodeId: 'srv',
        toNodeId: 'pc',
        pathNodeIds: ['srv', 'r2', 'r1', 'pc'],
      },
    ],
    sequenceFlow: {
      id: 's4-f1',
      stepNo: 1,
      prompt: 'Route Exists for Remote Subnet (10.20.0.50)?',
      detail: 'Inspect the local gateway router RIB.',
      commands: ['show ip route', 'show ip route 10.20.0.50'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's4-f2-no',
            stepNo: 1,
            prompt: 'Add Missing Route',
            detail: 'Install static or default route to next-hop router.',
            commands: ['ip route 10.20.0.0 255.255.255.0 10.0.12.2'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's4-f2-yes',
            stepNo: 2,
            prompt: 'Next-Hop Reachable & Exit Interface UP/UP?',
            detail: 'Verify next-hop IP responds and exit link is up.',
            commands: ['show ip route static', 'ping 10.0.12.2'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's4-f3-no',
                  stepNo: 2,
                  prompt: 'Correct Next-Hop / Interface',
                  detail: 'Replace mistyped next-hop IP or bring interface up.',
                  commands: [
                    'no ip route <net> <mask> <wrong-hop>',
                    'ip route 10.20.0.0 255.255.255.0 10.0.12.2',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's4-f3-yes',
                  stepNo: 3,
                  prompt: 'Trace Forward Path to Remote Hop',
                  detail: 'Pinpoint whether forward or return traffic drops.',
                  commands: ['traceroute 10.20.0.50'],
                  next: {
                    id: 's4-f4-ret',
                    stepNo: 4,
                    prompt: 'Verify Return Route on Remote Router',
                    detail: 'Ensure remote router has route back to 192.168.1.0/24.',
                    commands: [
                      'show ip route 192.168.1.0',
                      'ip route 192.168.1.0 255.255.255.0 10.0.12.1',
                      'ping 10.20.0.50',
                    ],
                  },
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 5 (Hidden title: NAT failure)
  // =========================================================================
  {
    id: 'scenario-5',
    number: 5,
    hiddenTitle: 'NAT failure',
    symptom: 'Inside host reaches router but not external server.',
    diagnosis:
      'Private RFC 1918 inside traffic is not being translated to a routable public IP because ip nat inside/outside roles are missing or swapped, the matching ACL omits the inside subnet, or the WAN default route is missing.',
    fix: 'Correct ip nat inside/outside interface roles, permit the inside subnet in the NAT ACL bound with overload to the outside interface/pool, and verify a default route exists out the WAN.',
    verify: 'show ip nat translations; show ip nat statistics; ping <external-server-ip>.',
    nodes: [
      { id: 'pc', label: 'Inside Host', ip: '192.168.1.10', kind: 'client', x: 105, y: 275 },
      { id: 'r1', label: 'Edge Router', ip: 'G0/0 In · G0/1 Out', kind: 'router', x: 305, y: 230 },
      { id: 'isp', label: 'ISP WAN', ip: 'Public Internet', kind: 'cloud', x: 495, y: 215 },
      { id: 'srv', label: 'External Server', ip: '203.0.113.10', kind: 'server', x: 670, y: 265 },
    ],
    links: [
      ['pc', 'r1'],
      ['r1', 'isp'],
      ['isp', 'srv'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify inside and outside interface roles are configured on the correct LAN and WAN interfaces (not missing or swapped).',
        overlayText:
          'Inspecting Edge Router interfaces to confirm G0/0 is marked inside (LAN) and G0/1 is marked outside (WAN).',
        commands: [
          'show ip nat statistics',
          'show running-config | section interface',
        ],
        guidance:
          'If ip nat inside and ip nat outside are missing or reversed, no translations occur. Apply ip nat inside on G0/0 (LAN) and ip nat outside on G0/1 (WAN).',
        badge: 'dns',
        tagTitle: 'INTERFACE ROLES',
        tagDetail: 'G0/0 In · G0/1 Out',
        fromNodeId: 'pc',
        toNodeId: 'r1',
      },
      {
        no: 2,
        instruction:
          'Check the matching access list and translation rule to ensure the inside host\'s subnet is permitted.',
        overlayText:
          'Checking Edge Router ACL entries and overload binding to confirm 192.168.1.0/24 is matched for translation.',
        commands: [
          'show access-lists',
          'show running-config | include ip nat',
          'access-list 1 permit 192.168.1.0 0.0.0.255',
        ],
        guidance:
          'A wrong subnet or wildcard mask in the ACL means packets are skipped by translation and sent onto the WAN with an unroutable private IP. Ensure the ACL permits 192.168.1.0 0.0.0.255 and is bound with overload.',
        badge: 'request',
        tagTitle: 'ACL & OVERLOAD',
        tagDetail: 'Match 192.168.1.0/24',
        fromNodeId: 'r1',
        toNodeId: 'isp',
      },
      {
        no: 3,
        instruction:
          'Generate outbound traffic and inspect the translation table to verify private-to-public mappings are created.',
        overlayText:
          'Sending traffic from 192.168.1.10 through Edge Router to confirm Inside-Local to Inside-Global translation.',
        commands: ['show ip nat translations', 'show ip nat statistics'],
        guidance:
          'Look for active Inside Local → Inside Global entries and incrementing Hits in show ip nat statistics. If hits stay at 0, verify the ip nat inside source list ... overload statement and check for pool exhaustion.',
        badge: 'tcp',
        tagTitle: 'TRANSLATION',
        tagDetail: 'Inside Local → Global',
        fromNodeId: 'pc',
        toNodeId: 'isp',
        pathNodeIds: ['pc', 'r1', 'isp'],
      },
      {
        no: 4,
        instruction:
          'Verify the edge router has a working default route out its WAN interface and test external reachability.',
        overlayText:
          'Translated packets route out WAN G0/1 through ISP to 203.0.113.10 and replies translate back to 192.168.1.10.',
        commands: [
          'show ip route 0.0.0.0',
          'ping 203.0.113.10 source g0/1',
        ],
        guidance:
          'Translation only triggers when packets route out the outside interface. If 0.0.0.0/0 is missing, add ip route 0.0.0.0 0.0.0.0 <isp-next-hop>, then verify ping from the inside host.',
        badge: 'response',
        tagTitle: 'EXTERNAL REACH',
        tagDetail: 'WAN Route + PAT OK',
        fromNodeId: 'srv',
        toNodeId: 'pc',
        pathNodeIds: ['srv', 'isp', 'r1', 'pc'],
      },
    ],
    sequenceFlow: {
      id: 's5-f1',
      stepNo: 1,
      prompt: 'Inside (LAN) & Outside (WAN) Roles Assigned?',
      detail: 'Confirm inside and outside roles are not missing or swapped.',
      commands: ['show ip nat statistics'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's5-f2-no',
            stepNo: 1,
            prompt: 'Fix Interface Roles',
            detail: 'Mark LAN interface inside and WAN interface outside.',
            commands: [
              'int g0/0 → ip nat inside',
              'int g0/1 → ip nat outside',
            ],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's5-f2-yes',
            stepNo: 2,
            prompt: 'ACL Permits Inside Subnet with Overload?',
            detail: 'Check matching ACL wildcard mask and PAT binding.',
            commands: [
              'show access-lists',
              'show running-config | include ip nat',
            ],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's5-f3-no',
                  stepNo: 2,
                  prompt: 'Fix ACL & Overload Rule',
                  detail: 'Permit inside subnet and bind overload to WAN.',
                  commands: [
                    'access-list 1 permit 192.168.1.0 0.0.0.255',
                    'ip nat inside source list 1 interface g0/1 overload',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's5-f3-yes',
                  stepNo: 3,
                  prompt: 'Inspect Live Translation Table',
                  detail: 'Confirm Inside-Local → Inside-Global entries increment.',
                  commands: ['show ip nat translations', 'show ip nat statistics'],
                  next: {
                    id: 's5-f4-wan',
                    stepNo: 4,
                    prompt: 'Verify WAN Default Route & External Ping',
                    detail: 'Confirm 0.0.0.0/0 routes out WAN G0/1 to ISP.',
                    commands: [
                      'show ip route 0.0.0.0',
                      'ping 203.0.113.10 source g0/1',
                    ],
                  },
                },
              },
            },
          },
        },
      },
    },
  },
];
