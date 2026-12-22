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
  /** Optional realistic Cisco IOS / host CLI output shown below the command */
  sampleOutput?: string;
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
    symptom:
      "A computer in a branch office can't connect to the network at all because it isn't getting assigned a valid network address.",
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
    symptom:
      "Two coworkers in the same department sit in different parts of the building and can't share files or reach each other's computers.",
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
    symptom:
      'Two main office network boxes are plugged straight into each other, yet they refuse to recognize each other or share directions.',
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
    symptom:
      "An employee can reach the office's local equipment fine, but cannot open anything located at another branch office.",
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
    symptom:
      'Staff inside the office can talk to the main office router, but nothing gets out to reach an outside server.',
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

  // =========================================================================
  // SCENARIO 6 (Hidden title: DNS resolution failure)
  // =========================================================================
  {
    id: 'scenario-6',
    number: 6,
    hiddenTitle: 'DNS resolution failure',
    symptom:
      'A user can connect to a website when typing its raw number address, but nothing loads when they type the normal website name.',
    diagnosis:
      'Layer 3 IP connectivity and default routing are working, but the workstation was handed a wrong or unreachable DNS server address (10.0.50.99 instead of 10.0.50.53) by the DHCP scope or static client configuration.',
    fix: 'Update the DHCP pool with dns-server 10.0.50.53 8.8.8.8 (or fix the client DNS setting), renew the client lease, and confirm UDP/TCP port 53 traffic is permitted.',
    verify: 'show ip dhcp pool; ipconfig /renew; nslookup example.com.',
    nodes: [
      { id: 'pc', label: 'Workstation', ip: '192.168.10.25', kind: 'client', x: 105, y: 275 },
      { id: 'r1', label: 'Gateway R1', ip: '192.168.10.1', kind: 'router', x: 305, y: 230 },
      { id: 'dns', label: 'DNS Server', ip: '10.0.50.53', kind: 'dns', x: 545, y: 120 },
      { id: 'web', label: 'Web Server', ip: '93.184.216.34', kind: 'server', x: 655, y: 270 },
    ],
    links: [
      ['pc', 'r1'],
      ['r1', 'dns'],
      ['r1', 'web'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Confirm Layer 3 IP connectivity works by pinging 8.8.8.8 directly, then compare against pinging a domain name.',
        overlayText:
          'Testing direct IP reachability (8.8.8.8) versus domain name resolution to isolate whether the fault is Layer 3 or Layer 7.',
        commands: ['ping 8.8.8.8', 'ping example.com'],
        sampleOutput:
          'Reply from 8.8.8.8: bytes=32 time=14ms TTL=117\nPing request could not find host example.com. Please check the name and try again.',
        guidance:
          'Because 8.8.8.8 replies cleanly, the client IP, subnet mask, default gateway, routing, and NAT are all working. The failure is isolated specifically to name resolution.',
        badge: 'tcp',
        tagTitle: 'IP VS NAME',
        tagDetail: '8.8.8.8 OK · Name Fail',
        fromNodeId: 'pc',
        toNodeId: 'web',
        pathNodeIds: ['pc', 'r1', 'web'],
      },
      {
        no: 2,
        instruction:
          'Run ipconfig /all on the workstation and inspect the configured DNS Servers entry.',
        overlayText:
          'Inspecting the workstation adapter configuration to see which DNS resolver IP is assigned.',
        commands: ['ipconfig /all'],
        sampleOutput:
          '   IPv4 Address. . . . . . . . : 192.168.10.25\n   Default Gateway . . . . . . : 192.168.10.1\n   DHCP Server . . . . . . . . : 192.168.10.1\n   DNS Servers . . . . . . . . : 10.0.50.99',
        guidance:
          'Notice the DNS Server IP (10.0.50.99). Check whether this matches the real internal DNS server (10.0.50.53) and whether the workstation received it dynamically via DHCP.',
        badge: 'dns',
        tagTitle: 'CLIENT CONFIG',
        tagDetail: 'DNS 10.0.50.99?',
        fromNodeId: 'pc',
        toNodeId: 'r1',
      },
      {
        no: 3,
        instruction:
          'Test name resolution against the configured resolver, then explicitly test against a known-good server (8.8.8.8).',
        overlayText:
          'Querying the assigned DNS IP (times out) and comparing against 8.8.8.8 to confirm UDP 53 traffic is not blocked.',
        commands: ['nslookup example.com', 'nslookup example.com 8.8.8.8'],
        sampleOutput:
          'DNS request timed out.\n*** Request to 10.0.50.99 timed-out\n\n> nslookup example.com 8.8.8.8\nName:    example.com\nAddress: 93.184.216.34',
        guidance:
          'Queries to 10.0.50.99 time out, while querying 8.8.8.8 resolves immediately. This confirms UDP/53 is allowed and proves the configured DNS IP is wrong or unreachable.',
        badge: 'request',
        tagTitle: 'NSLOOKUP TEST',
        tagDetail: '.99 Timeout · 8.8.8.8 OK',
        fromNodeId: 'pc',
        toNodeId: 'dns',
        pathNodeIds: ['pc', 'r1', 'dns'],
      },
      {
        no: 4,
        instruction:
          'Inspect the DHCP pool configuration on the router to locate where the invalid DNS server option is being distributed.',
        overlayText:
          'Checking Gateway R1 DHCP pool options to verify the dns-server entry handed out to VLAN 10 clients.',
        commands: ['show ip dhcp pool', 'show running-config | section ip dhcp pool'],
        sampleOutput:
          'ip dhcp pool LAN_VLAN10\n network 192.168.10.0 255.255.255.0\n default-router 192.168.10.1\n dns-server 10.0.50.99   ! <-- Typo (should be 10.0.50.53)',
        guidance:
          'The DHCP pool has a typo (10.0.50.99 instead of 10.0.50.53), causing every DHCP client in the subnet to send queries to a non-existent resolver.',
        badge: 'request',
        tagTitle: 'POOL AUDIT',
        tagDetail: 'Wrong dns-server IP',
        fromNodeId: 'r1',
        toNodeId: 'dns',
      },
      {
        no: 5,
        instruction:
          'Correct the dns-server address in the DHCP pool, renew the client lease, and verify website resolution.',
        overlayText:
          'Updating R1 DHCP scope to 10.0.50.53, renewing the workstation lease, and confirming DNS queries resolve.',
        commands: [
          'ip dhcp pool LAN_VLAN10',
          ' dns-server 10.0.50.53 8.8.8.8',
          'ipconfig /renew',
          'nslookup example.com',
        ],
        sampleOutput:
          'Server:  dns01.corp.local\nAddress: 10.0.50.53\n\nName:    example.com\nAddress: 93.184.216.34',
        guidance:
          'After updating the DHCP scope and renewing the client lease, nslookup resolves domain names immediately through 10.0.50.53 with 8.8.8.8 as backup.',
        badge: 'response',
        tagTitle: 'DNS RESTORED',
        tagDetail: '10.0.50.53 Resolving',
        fromNodeId: 'dns',
        toNodeId: 'pc',
        pathNodeIds: ['dns', 'r1', 'pc'],
      },
    ],
    sequenceFlow: {
      id: 's6-f1',
      stepNo: 1,
      prompt: 'Can Host Ping 8.8.8.8 Directly?',
      detail: 'Separate Layer 3 routing faults from name resolution faults.',
      commands: ['ping 8.8.8.8', 'ping example.com'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's6-f2-no',
            stepNo: 1,
            prompt: 'Layer 3 Connectivity Issue',
            detail: 'Troubleshoot default gateway, routing, or NAT first.',
            commands: ['ipconfig', 'tracert 8.8.8.8'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's6-f2-yes',
            stepNo: 3,
            prompt: 'Does nslookup Succeed Against 8.8.8.8?',
            detail: 'Compare assigned resolver vs known-good DNS server.',
            commands: ['ipconfig /all', 'nslookup example.com 8.8.8.8'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's6-f3-no',
                  stepNo: 3,
                  prompt: 'Firewall / ACL Blocking UDP 53',
                  detail: 'Permit UDP/TCP port 53 outbound toward DNS servers.',
                  commands: ['show access-lists'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's6-f3-yes',
                  stepNo: 4,
                  prompt: 'Audit DHCP Pool DNS Option',
                  detail: 'Locate wrong or unreachable dns-server IP.',
                  commands: ['show running-config | section ip dhcp pool'],
                  next: {
                    id: 's6-f4-fix',
                    stepNo: 5,
                    prompt: 'Fix dns-server & Renew Client Lease',
                    detail: 'Set valid primary/secondary DNS and re-test.',
                    commands: [
                      'dns-server 10.0.50.53 8.8.8.8',
                      'ipconfig /renew && nslookup example.com',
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
  // SCENARIO 7 (Hidden title: Default gateway misconfiguration)
  // =========================================================================
  {
    id: 'scenario-7',
    number: 7,
    hiddenTitle: 'Default gateway misconfiguration',
    symptom:
      'A computer can talk to printers and coworkers in the same room, but cannot reach other floors or the internet.',
    diagnosis:
      'The workstation has a mistyped static Default Gateway IP (192.168.10.100 instead of the router interface IP 192.168.10.1). Same-subnet traffic uses ARP directly, but off-subnet packets fail to reach the router.',
    fix: 'Correct the host\'s static Default Gateway IP to 192.168.10.1 (matching R1 G0/0) or switch the host to DHCP, then verify gateway ping and remote traceroute.',
    verify: 'ipconfig; ping 192.168.10.1; tracert 10.20.0.10.',
    nodes: [
      { id: 'pc', label: 'Workstation', ip: '192.168.10.40/24', kind: 'client', x: 105, y: 275 },
      { id: 'sw', label: 'LAN Switch', ip: 'VLAN 10', kind: 'switch', x: 295, y: 230 },
      { id: 'r1', label: 'Gateway R1', ip: 'G0/0 · 192.168.10.1', kind: 'router', x: 490, y: 225 },
      { id: 'srv', label: 'Remote Server', ip: '10.20.0.10', kind: 'server', x: 670, y: 265 },
    ],
    links: [
      ['pc', 'sw'],
      ['sw', 'r1'],
      ['r1', 'srv'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify local LAN reachability by pinging a same-subnet neighbor, then test a remote subnet IP.',
        overlayText:
          'Confirming Layer 2 same-VLAN communication succeeds while off-subnet packets fail to exit the LAN.',
        commands: ['ping 192.168.10.11', 'ping 10.20.0.10'],
        sampleOutput:
          'Reply from 192.168.10.11: bytes=32 time<1ms TTL=128\n\nPinging 10.20.0.10 with 32 bytes of data:\nRequest timed out.',
        guidance:
          'Because local host 192.168.10.11 replies, the NIC, cable, switch port, and VLAN are healthy. Off-subnet traffic requires a valid Layer 3 default gateway.',
        badge: 'dns',
        tagTitle: 'LAN VS REMOTE',
        tagDetail: 'Local OK · Remote Fail',
        fromNodeId: 'pc',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Run ipconfig and tracert on the workstation to inspect its configured gateway and first-hop behavior.',
        overlayText:
          'Inspecting host IPv4 settings and first-hop trace — packets never reach hop 1 because the gateway IP is wrong.',
        commands: ['ipconfig', 'tracert -d 10.20.0.10'],
        sampleOutput:
          '   IPv4 Address. . . . . . . . : 192.168.10.40\n   Subnet Mask . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . : 192.168.10.100\n\n  1     *        *        *     Request timed out.',
        guidance:
          'The host is sending ARP requests for 192.168.10.100 whenever routing off-subnet. Because no router owns .100, hop 1 immediately times out.',
        badge: 'request',
        tagTitle: 'WRONG GATEWAY',
        tagDetail: 'GW .100 Unreachable',
        fromNodeId: 'pc',
        toNodeId: 'r1',
        pathNodeIds: ['pc', 'sw', 'r1'],
      },
      {
        no: 3,
        instruction:
          'Check the actual Layer 3 gateway interface IP and status on the local router.',
        overlayText:
          'Verifying Gateway R1 G0/0 IP address (192.168.10.1) and confirming the interface is UP/UP.',
        commands: ['show ip interface brief'],
        sampleOutput:
          'Interface              IP-Address      OK? Method Status                Protocol\nGigabitEthernet0/0     192.168.10.1    YES manual up                    up\nGigabitEthernet0/1     10.20.0.1       YES manual up                    up',
        guidance:
          'Router R1 G0/0 is UP/UP with IP 192.168.10.1 — confirming the host\'s static Default Gateway (192.168.10.100) is a configuration typo.',
        badge: 'tcp',
        tagTitle: 'ROUTER CHECK',
        tagDetail: 'Real GW: 192.168.10.1',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 4,
        instruction:
          'Correct the host Default Gateway to 192.168.10.1 and verify reachability to the remote subnet.',
        overlayText:
          'With Default Gateway fixed to 192.168.10.1, Workstation packets route cleanly through R1 to 10.20.0.10.',
        commands: [
          'netsh interface ip set address "Ethernet" static 192.168.10.40 255.255.255.0 192.168.10.1',
          'ping 192.168.10.1',
          'tracert -d 10.20.0.10',
        ],
        sampleOutput:
          '  1    <1 ms    <1 ms    <1 ms  192.168.10.1\n  2     2 ms     2 ms     2 ms  10.20.0.10\nTrace complete.',
        guidance:
          'Hop 1 now answers from 192.168.10.1 and off-subnet connectivity to 10.20.0.10 is fully restored.',
        badge: 'response',
        tagTitle: 'ROUTED OK',
        tagDetail: 'Hop 1 → 192.168.10.1',
        fromNodeId: 'pc',
        toNodeId: 'srv',
        pathNodeIds: ['pc', 'sw', 'r1', 'srv'],
      },
    ],
    sequenceFlow: {
      id: 's7-f1',
      stepNo: 1,
      prompt: 'Can Host Ping Same-Subnet LAN Neighbors?',
      detail: 'Confirm local Layer 2 access before checking Layer 3 exit.',
      commands: ['ping 192.168.10.11', 'ping 10.20.0.10'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's7-f2-no',
            stepNo: 1,
            prompt: 'Local Link / VLAN Issue',
            detail: 'Inspect cable, NIC status, and switch access VLAN.',
            commands: ['show interfaces status', 'show vlan brief'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's7-f2-yes',
            stepNo: 2,
            prompt: 'Does Host Default Gateway Match Router Interface IP?',
            detail: 'Compare ipconfig output against router show ip int brief.',
            commands: ['ipconfig', 'show ip interface brief'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's7-f3-no',
                  stepNo: 4,
                  prompt: 'Fix Host Default Gateway Typo',
                  detail: 'Update static GW to 192.168.10.1 and re-test trace.',
                  commands: [
                    'netsh interface ip set address "Ethernet" static 192.168.10.40 255.255.255.0 192.168.10.1',
                    'tracert -d 10.20.0.10',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's7-f3-yes',
                  stepNo: 3,
                  prompt: 'Check Upstream Routing / ACLs',
                  detail: 'Gateway matches — inspect router routing table & NAT.',
                  commands: ['show ip route', 'show access-lists'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 8 (Hidden title: Port security violation / err-disabled port)
  // =========================================================================
  {
    id: 'scenario-8',
    number: 8,
    hiddenTitle: 'Port security violation / err-disabled port',
    symptom:
      'An employee plugged an unapproved power-strip-style network box into a wall jack, and the wall jack immediately shut itself off.',
    diagnosis:
      'Switch port Fa0/5 enforces Port Security with a maximum of 1 MAC address and Shutdown violation mode. Plugging in an unauthorized hub/switch introduced multiple MACs, placing Fa0/5 into err-disabled (Secure-shutdown) state.',
    fix: 'Physically remove the unauthorized switch/device from Fa0/5, reconnect only the authorized workstation, and bounce the port with shutdown followed by no shutdown (optionally enable errdisable recovery cause psecure-violation).',
    verify: 'show interfaces status; show port-security interface fa0/5; show port-security address.',
    nodes: [
      { id: 'rogue', label: 'Unauthorized Hub', ip: '2+ MACs Detected', kind: 'client', x: 115, y: 275 },
      { id: 'sw', label: 'Access Switch', ip: 'Fa0/5 · err-disabled', kind: 'switch', x: 385, y: 225 },
      { id: 'r1', label: 'Core Gateway', ip: '192.168.10.1', kind: 'router', x: 645, y: 250 },
    ],
    links: [
      ['rogue', 'sw'],
      ['sw', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check for error-disabled ports on the access switch to identify why the wall jack dropped offline.',
        overlayText:
          'Inspecting Access Switch err-disabled ports — Fa0/5 is shut down due to a psecure-violation.',
        commands: ['show interfaces status err-disabled'],
        sampleOutput:
          'Port      Name               Status       Reason               Err-disabled Vlans\nFa0/5     Desk-Jack-14       err-disabled psecure-violation',
        guidance:
          'Fa0/5 is in err-disabled state specifically because of "psecure-violation". A simple cable reseat will NOT restore an err-disabled port.',
        badge: 'request',
        tagTitle: 'ERR-DISABLED',
        tagDetail: 'Fa0/5 psecure-violation',
        fromNodeId: 'rogue',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect Port Security counters, maximum MAC limit, and violation mode on Fa0/5.',
        overlayText:
          'Checking Port Security details on Fa0/5 — violation count incremented and port entered Secure-shutdown.',
        commands: ['show port-security interface fa0/5'],
        sampleOutput:
          'Port Security              : Enabled\nPort Status                : Secure-shutdown\nViolation Mode             : Shutdown\nMaximum MAC Addresses      : 1\nTotal MAC Addresses        : 1\nLast Source Address:Vlan   : 000c.29aa.99f1:10\nSecurity Violation Count   : 1',
        guidance:
          'Shutdown is the default Port Security violation mode. When a second MAC (000c.29aa.99f1) appeared on Fa0/5, the switch immediately disabled the port and logged the violation.',
        badge: 'dns',
        tagTitle: 'VIOLATION LOG',
        tagDetail: 'Max MAC=1 · Count=1',
        fromNodeId: 'sw',
        toNodeId: 'rogue',
      },
      {
        no: 3,
        instruction:
          'Review the secure MAC address table to distinguish the authorized workstation MAC from the unauthorized device.',
        overlayText:
          'Checking learned secure/sticky MAC bindings on the switch before clearing the violation.',
        commands: ['show port-security address'],
        sampleOutput:
          'Vlan    Mac Address       Type                     Ports   Remaining Age\n----    -----------       ----                     -----   -------------\n  10    a4bb.6d12.04e2    SecureSticky             Fa0/5        -',
        guidance:
          'Fa0/5 is bound to authorized workstation MAC a4bb.6d12.04e2. Do NOT raise the MAC limit blindly — physically remove the unauthorized switch/hub first.',
        badge: 'tcp',
        tagTitle: 'MAC TABLE',
        tagDetail: 'Sticky MAC Verified',
        fromNodeId: 'sw',
        toNodeId: 'r1',
      },
      {
        no: 4,
        instruction:
          'Remove the unauthorized device, then bounce the interface with shutdown and no shutdown to clear err-disabled state.',
        overlayText:
          'After unplugging the rogue switch, administratively cycling Fa0/5 clears the err-disabled lock.',
        commands: [
          'interface fa0/5',
          ' shutdown',
          ' no shutdown',
          'errdisable recovery cause psecure-violation',
        ],
        sampleOutput:
          '%LINK-5-CHANGED: Interface FastEthernet0/5, changed state to administratively down\n%LINK-3-UPDOWN: Interface FastEthernet0/5, changed state to up\n%LINEPROTO-5-UPDOWN: Line protocol on Interface FastEthernet0/5, changed state to up',
        guidance:
          'Always fix the physical violation first, then run shutdown followed by no shutdown. Optional errdisable recovery automatically re-enables ports after the recovery timer (default 300s).',
        badge: 'request',
        tagTitle: 'PORT RECOVERY',
        tagDetail: 'shut → no shut',
        fromNodeId: 'sw',
        toNodeId: 'rogue',
      },
      {
        no: 5,
        instruction:
          'Verify Fa0/5 returns to connected / Secure-up status and confirm the authorized PC reaches the gateway.',
        overlayText:
          'Fa0/5 is back to Secure-up and authorized workstation frames flow cleanly to Core Gateway 192.168.10.1.',
        commands: [
          'show interfaces status',
          'show port-security interface fa0/5',
        ],
        sampleOutput:
          'Port Status                : Secure-up\nSecurity Violation Count   : 0\nFa0/5  Desk-Jack-14  connected  10  a-full  a-100  10/100BaseTX',
        guidance:
          'Port Status now shows Secure-up and the authorized PC has full network connectivity again.',
        badge: 'response',
        tagTitle: 'SECURE-UP',
        tagDetail: 'Fa0/5 Connected OK',
        fromNodeId: 'rogue',
        toNodeId: 'r1',
        pathNodeIds: ['rogue', 'sw', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's8-f1',
      stepNo: 1,
      prompt: 'Is the Port Listed in err-disabled State?',
      detail: 'Inspect switch interface error-disable status.',
      commands: ['show interfaces status err-disabled'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's8-f2-no',
            stepNo: 1,
            prompt: 'Physical / Admin Down Check',
            detail: 'Check cable, patch panel, or admin shutdown state.',
            commands: ['show interfaces status'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's8-f2-yes',
            stepNo: 2,
            prompt: 'Reason = psecure-violation?',
            detail: 'Verify Port Security violation count & offending MAC.',
            commands: ['show port-security interface fa0/5'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's8-f3-no',
                  stepNo: 2,
                  prompt: 'Other Err-Disable Cause',
                  detail: 'Check BPDU Guard, UDLD, or link-flap logs.',
                  commands: ['show logging | include ERR_DISABLE'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's8-f3-yes',
                  stepNo: 3,
                  prompt: 'Remove Unauthorized Switch & Audit MACs',
                  detail: 'Disconnect rogue device and confirm authorized MAC.',
                  commands: ['show port-security address'],
                  next: {
                    id: 's8-f4-recover',
                    stepNo: 4,
                    prompt: 'Bounce Port (shut / no shut) & Verify Secure-up',
                    detail: 'Clear err-disabled lock and confirm connectivity.',
                    commands: [
                      'interface fa0/5 → shutdown → no shutdown',
                      'show port-security interface fa0/5',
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
  // SCENARIO 9 (Hidden title: STP blocking / suboptimal root bridge)
  // =========================================================================
  {
    id: 'scenario-9',
    number: 9,
    hiddenTitle: 'STP blocking / suboptimal root bridge',
    symptom:
      'The whole office network feels painfully slow with random drops, and newly plugged-in computers take about 30 seconds before they work.',
    diagnosis:
      'An edge access switch (Access SW3) was accidentally elected as the STP Root Bridge with a lower priority (24576), forcing high-speed core uplinks into Blocking/Alternate state and funneling all LAN traffic through Access SW3. Missing PortFast on access ports also delays host boot connectivity.',
    fix: 'Configure Core SW1 as the STP Root Bridge (spanning-tree vlan 10 root primary), set Dist SW2 as root secondary, and enable spanning-tree portfast + bpduguard on host-facing access ports.',
    verify: 'show spanning-tree vlan 10; show spanning-tree summary.',
    nodes: [
      { id: 'core', label: 'Core SW1', ip: 'Pri 32768 (Non-Root)', kind: 'switch', x: 135, y: 265 },
      { id: 'dist', label: 'Dist SW2', ip: 'Pri 32768 · Alt Blk', kind: 'switch', x: 390, y: 215 },
      { id: 'acc', label: 'Access SW3', ip: 'Pri 24576 · Root!', kind: 'switch', x: 640, y: 260 },
    ],
    links: [
      ['core', 'dist'],
      ['dist', 'acc'],
      ['core', 'acc'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Inspect Spanning Tree on the Core switch to verify which switch currently holds the Root Bridge role.',
        overlayText:
          'Checking STP Root Bridge election on Core SW1 — Access SW3 unexpectedly owns Priority 24576.',
        commands: ['show spanning-tree vlan 10'],
        sampleOutput:
          'VLAN0010\n  Root ID    Priority    24586 (24576 + sys-id-ext 10)\n             Address     001b.d50c.8810 (Access-SW3)\n             Cost        4\n  Bridge ID  Priority    32778 (priority 32768 sys-id-ext 10)',
        guidance:
          'Lowest Bridge ID wins STP Root election. Because Core SW1 was left at default priority 32768 while Access SW3 had 24576, all Layer 2 traffic detours through the access closet.',
        badge: 'dns',
        tagTitle: 'WRONG ROOT',
        tagDetail: 'Access SW3 Pri 24576',
        fromNodeId: 'acc',
        toNodeId: 'core',
        pathNodeIds: ['acc', 'dist', 'core'],
      },
      {
        no: 2,
        instruction:
          'Inspect blocked ports and check whether host access ports are missing PortFast / BPDU Guard.',
        overlayText:
          'Dist SW2 is blocking its direct high-speed uplink to Core SW1, and host ports wait 30s in STP transitions.',
        commands: ['show spanning-tree summary', 'show spanning-tree blockedports'],
        sampleOutput:
          'Name                   Blocked Interfaces List\n--------------------   ------------------------------------\nVLAN0010               Gi0/1 (Uplink Dist-SW2 <-> Core-SW1)\nPortfast Default       is disabled',
        guidance:
          'The core-to-distribution link is blocked while traffic hairpins through Access SW3. Additionally, without PortFast, access ports trigger TCNs and 30-second forwarding delays when PCs connect.',
        badge: 'request',
        tagTitle: 'BLOCKED CORE',
        tagDetail: 'Core Uplink in BLK',
        fromNodeId: 'dist',
        toNodeId: 'core',
      },
      {
        no: 3,
        instruction:
          'Elect Core SW1 as the primary Root Bridge, Dist SW2 as secondary, and enable PortFast + BPDU Guard on edge ports.',
        overlayText:
          'Lowering Core SW1 STP priority so Core SW1 becomes Root Bridge and optimal uplinks transition to Forwarding.',
        commands: [
          '! On Core SW1:',
          'spanning-tree vlan 10 root primary',
          '! On Dist SW2:',
          'spanning-tree vlan 10 root secondary',
          '! On Access SW3 host ports:',
          'spanning-tree portfast default',
          'spanning-tree portfast bpduguard default',
        ],
        sampleOutput:
          'Core-SW1(config)# spanning-tree vlan 10 root primary\n%STP-6-ROOT_CHANGE: Core-SW1 elected as Root Bridge for VLAN0010 (Priority 20490)',
        guidance:
          'The root primary macro lowers Core SW1 priority below the current root (or set explicit priority 4096). PortFast speeds host links to immediate forwarding while BPDU Guard blocks rogue switches.',
        badge: 'tcp',
        tagTitle: 'ROOT ELECTED',
        tagDetail: 'Core SW1 Root Primary',
        fromNodeId: 'core',
        toNodeId: 'dist',
      },
      {
        no: 4,
        instruction:
          'Verify Core SW1 reports "This bridge is the root" and confirm traffic flows directly across core links.',
        overlayText:
          'Core SW1 is now the Root Bridge; core/distribution uplinks are Forwarding and redundant access link blocks cleanly.',
        commands: ['show spanning-tree vlan 10'],
        sampleOutput:
          'VLAN0010\n  Root ID    Priority    20490\n             This bridge is the root\nInterface   Role Sts Cost  Type\nGi0/1       Desg FWD 4     P2p\nGi0/2       Desg FWD 4     P2p',
        guidance:
          'Core SW1 is now the Root Bridge with all Designated ports Forwarding. Redundant blocking now occurs safely at the access edge.',
        badge: 'response',
        tagTitle: 'OPTIMAL STP',
        tagDetail: 'Core SW1 = Root FWD',
        fromNodeId: 'core',
        toNodeId: 'acc',
        pathNodeIds: ['core', 'dist', 'acc'],
      },
    ],
    sequenceFlow: {
      id: 's9-f1',
      stepNo: 1,
      prompt: 'Is Core SW1 Currently the STP Root Bridge?',
      detail: 'Run show spanning-tree vlan 10 on the Core switch.',
      commands: ['show spanning-tree vlan 10'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's9-f2-no',
            stepNo: 3,
            prompt: 'Elect Core as Root Bridge',
            detail: 'Set Core primary & Distribution secondary priority.',
            commands: [
              'spanning-tree vlan 10 root primary',
              'spanning-tree vlan 10 root secondary',
            ],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's9-f2-yes',
            stepNo: 2,
            prompt: 'Are Access Ports Using PortFast + BPDU Guard?',
            detail: 'Check for 30-second host delays or TCN floods.',
            commands: ['show spanning-tree summary'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's9-f3-no',
                  stepNo: 3,
                  prompt: 'Enable PortFast & BPDU Guard',
                  detail: 'Apply on edge access ports only (never trunks).',
                  commands: [
                    'spanning-tree portfast default',
                    'spanning-tree portfast bpduguard default',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's9-f3-yes',
                  stepNo: 4,
                  prompt: 'Verify Optimal Forwarding Paths',
                  detail: 'Confirm core links are FWD and edge link blocks.',
                  commands: ['show spanning-tree vlan 10'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 10 (Hidden title: Speed / duplex mismatch)
  // =========================================================================
  {
    id: 'scenario-10',
    number: 10,
    hiddenTitle: 'Speed / duplex mismatch',
    symptom:
      'The connection looks "green" and active, but saving files takes forever and calls keep stuttering and dropping.',
    diagnosis:
      'The access switch uplink (Fa0/24) is hardcoded to 100Mb/s Full-duplex while the router interface (G0/0) is set to auto-negotiation. When one side disables auto-negotiation, the other side falls back to Half-duplex, causing severe CRC errors and late collisions.',
    fix: 'Configure both ends to match — best practice is speed auto and duplex auto on both sides (or explicitly hardcode both sides identically), then clear counters and verify zero new errors.',
    verify: 'show interfaces fa0/24; show interfaces g0/0; clear counters.',
    nodes: [
      { id: 'pc', label: 'LAN Client', ip: '192.168.10.20', kind: 'client', x: 105, y: 275 },
      { id: 'sw', label: 'Access Switch', ip: 'Fa0/24 · 100/Full', kind: 'switch', x: 365, y: 225 },
      { id: 'r1', label: 'Gateway R1', ip: 'G0/0 · 100/Half', kind: 'router', x: 645, y: 255 },
    ],
    links: [
      ['pc', 'sw'],
      ['sw', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify the switch-to-router link is UP/UP to rule out a disconnected cable or shut port.',
        overlayText:
          'Confirming the uplink between Access Switch Fa0/24 and Gateway R1 G0/0 is physically up/up despite poor throughput.',
        commands: ['show interfaces status', 'show ip interface brief'],
        sampleOutput:
          'Fa0/24  Uplink-to-R1   connected   trunk   full    100  10/100BaseTX\nGigabitEthernet0/0     192.168.10.1   YES manual  up   up',
        guidance:
          'Both interfaces are up/up, yet file transfers crawl. Whenever an UP/UP link suffers slow speeds and packet loss, inspect Layer 1 error counters and duplex settings immediately.',
        badge: 'dns',
        tagTitle: 'UP/UP SLOW',
        tagDetail: 'Link Up · High Latency',
        fromNodeId: 'pc',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect interface speed, duplex, CRC errors, and late collisions on BOTH the switch and router.',
        overlayText:
          'Comparing Fa0/24 (Full-duplex, rising CRC errors) against G0/0 (Half-duplex, heavy late collisions).',
        commands: ['show interfaces fa0/24', 'show interfaces g0/0'],
        sampleOutput:
          '! Switch Fa0/24:\n  Full-duplex, 100Mb/s\n  1482 input errors, 1482 CRC, 0 frame, 0 overrun\n\n! Router G0/0:\n  Half-duplex, 100Mb/s\n  942 collisions, 814 late collision',
        guidance:
          'Classic CCNA signature: Full-duplex side accumulates CRC/input errors while the Half-duplex side logs heavy collisions and late collisions.',
        badge: 'request',
        tagTitle: 'DUPLEX MISMATCH',
        tagDetail: 'CRC + Late Collisions',
        fromNodeId: 'sw',
        toNodeId: 'r1',
      },
      {
        no: 3,
        instruction:
          'Compare the running-config of both interfaces to confirm why auto-negotiation failed.',
        overlayText:
          'Switch Fa0/24 has hardcoded speed/duplex while Router G0/0 uses auto-negotiation, forcing R1 into Half-duplex.',
        commands: [
          'show running-config interface fa0/24',
          'show running-config interface g0/0',
        ],
        sampleOutput:
          'interface FastEthernet0/24\n speed 100\n duplex full\n!\ninterface GigabitEthernet0/0\n duplex auto\n speed auto',
        guidance:
          'Never hardcode one side while leaving the peer on auto — IEEE 802.3u falls back to Half-duplex when auto-negotiation pulses are not received.',
        badge: 'tcp',
        tagTitle: 'CONFIG AUDIT',
        tagDetail: 'Hardcoded vs Auto',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 4,
        instruction:
          'Set both ends to auto-negotiation (or match both identically), clear counters, and confirm zero new errors.',
        overlayText:
          'Both Fa0/24 and G0/0 now negotiate Full-duplex cleanly — latency drops and zero new CRC/late collisions appear.',
        commands: [
          'interface fa0/24',
          ' speed auto',
          ' duplex auto',
          'clear counters',
          'show interfaces fa0/24',
        ],
        sampleOutput:
          'Full-duplex, 100Mb/s, media type is 10/100BaseTX\n  0 input errors, 0 CRC, 0 collisions, 0 late collision',
        guidance:
          'Both sides now operate cleanly at Full-duplex with 0 CRC errors and 0 late collisions, restoring full throughput.',
        badge: 'response',
        tagTitle: 'FULL-DUPLEX OK',
        tagDetail: '0 CRC · 0 Collisions',
        fromNodeId: 'pc',
        toNodeId: 'r1',
        pathNodeIds: ['pc', 'sw', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's10-f1',
      stepNo: 1,
      prompt: 'Is Link UP/UP With Slow Transfers & Loss?',
      detail: 'Confirm physical link status before checking error counters.',
      commands: ['show interfaces status'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's10-f2-no',
            stepNo: 1,
            prompt: 'Physical Link Down',
            detail: 'Check cabling, SFP transceiver, or admin shutdown.',
            commands: ['show ip interface brief'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's10-f2-yes',
            stepNo: 2,
            prompt: 'Do Counters Show CRC Errors + Late Collisions?',
            detail: 'Compare show interfaces on both sides of the link.',
            commands: ['show interfaces fa0/24', 'show interfaces g0/0'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's10-f3-no',
                  stepNo: 2,
                  prompt: 'Check Congestion / QoS / WAN',
                  detail: 'Inspect interface utilization, drops, and routing.',
                  commands: ['show interfaces | include rate|drops'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's10-f3-yes',
                  stepNo: 3,
                  prompt: 'Identify Hardcoded vs Auto Mismatch',
                  detail: 'One side hardcoded Full forces peer to Half-duplex.',
                  commands: ['show running-config interface fa0/24'],
                  next: {
                    id: 's10-f4-fix',
                    stepNo: 4,
                    prompt: 'Align Both Ends to Auto & Clear Counters',
                    detail: 'Verify Full-duplex and 0 new CRC/late collisions.',
                    commands: [
                      'speed auto & duplex auto',
                      'clear counters && show interfaces fa0/24',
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
  // SCENARIO 11 (Hidden title: Native VLAN mismatch)
  // =========================================================================
  {
    id: 'scenario-11',
    number: 11,
    hiddenTitle: 'Native VLAN mismatch',
    symptom:
      'Error warnings keep popping up on the network log, and remote management connections between two office switches keep flickering out.',
    diagnosis:
      'Switch A has Native VLAN 1 on trunk G0/1 while Switch B has Native VLAN 99 on trunk G0/1. Because Native VLAN frames cross 802.1Q trunks untagged, both switches place received untagged frames into different VLANs, triggering CDP alerts and STP PVID_Inc blocking.',
    fix: 'Configure the exact same Native VLAN on both ends of the trunk link (switchport trunk native vlan 99 on Switch A G0/1) and verify STP clears the inconsistent port.',
    verify: 'show interfaces trunk; show spanning-tree inconsistentports; show logging.',
    nodes: [
      { id: 'sw1', label: 'Switch A', ip: 'G0/1 · Native VLAN 1', kind: 'switch', x: 145, y: 260 },
      { id: 'sw2', label: 'Switch B', ip: 'G0/1 · Native VLAN 99', kind: 'switch', x: 620, y: 245 },
    ],
    links: [['sw1', 'sw2']],
    steps: [
      {
        no: 1,
        instruction:
          'Check switch syslog messages for recurring Layer 2 trunk or discovery warnings.',
        overlayText:
          'Switch A and Switch B are logging CDP mismatch warnings every 60 seconds across trunk G0/1.',
        commands: ['show logging'],
        sampleOutput:
          '%CDP-4-NATIVE_VLAN_MISMATCH: Native VLAN mismatch discovered on GigabitEthernet0/1 (1), with SwitchB GigabitEthernet0/1 (99).\n%SPANTREE-2-RECV_PVID_ERR: Received BPDU with inconsistent peer vlan id 99 on GigabitEthernet0/1 VLAN1.',
        guidance:
          'Both CDP and Spanning Tree immediately flag the exact port (Gi0/1) and mismatched VLAN IDs (1 vs 99).',
        badge: 'request',
        tagTitle: 'CDP WARNING',
        tagDetail: 'Native 1 vs 99',
        fromNodeId: 'sw1',
        toNodeId: 'sw2',
      },
      {
        no: 2,
        instruction:
          'Compare trunk parameters on both switches using show interfaces trunk.',
        overlayText:
          'Confirming Switch A Gi0/1 shows Native VLAN 1 while Switch B Gi0/1 shows Native VLAN 99.',
        commands: ['show interfaces trunk'],
        sampleOutput:
          '! Switch A:\nPort        Mode         Encapsulation  Status        Native vlan\nGi0/1       on           802.1q         trunking      1\n\n! Switch B:\nPort        Mode         Encapsulation  Status        Native vlan\nGi0/1       on           802.1q         trunking      99',
        guidance:
          'Any untagged frame leaving Switch A (VLAN 1) is received by Switch B and silently placed into VLAN 99 — leaking traffic between VLANs and breaking management reachability.',
        badge: 'dns',
        tagTitle: 'TRUNK AUDIT',
        tagDetail: 'PVID 1 ≠ PVID 99',
        fromNodeId: 'sw2',
        toNodeId: 'sw1',
      },
      {
        no: 3,
        instruction:
          'Check whether Spanning Tree has placed the mismatched VLANs into inconsistent blocking state.',
        overlayText:
          'Inspecting STP inconsistent ports — VLAN 1 and VLAN 99 are blocked on Gi0/1 due to PVID inconsistency.',
        commands: ['show spanning-tree inconsistentports'],
        sampleOutput:
          'Name                 Interface                Inconsistency\n-------------------- ------------------------ ------------------\nVLAN0001             GigabitEthernet0/1       Port VLAN ID Mismatch\nVLAN0099             GigabitEthernet0/1       Port VLAN ID Mismatch',
        guidance:
          'STP protects the network from cross-VLAN loops by blocking mismatched native VLANs with PVID_Inc until both ends agree.',
        badge: 'tcp',
        tagTitle: 'STP PVID_INC',
        tagDetail: 'Blocked VLAN 1 & 99',
        fromNodeId: 'sw1',
        toNodeId: 'sw2',
      },
      {
        no: 4,
        instruction:
          'Align the Native VLAN to 99 on Switch A G0/1 and verify the trunk and STP state recover cleanly.',
        overlayText:
          'Both switches now share Native VLAN 99 on Gi0/1 — STP unblocks the port and CDP warnings cease.',
        commands: [
          '! On Switch A:',
          'interface g0/1',
          ' switchport trunk native vlan 99',
          'show interfaces trunk',
          'show spanning-tree inconsistentports',
        ],
        sampleOutput:
          'Port        Mode         Encapsulation  Status        Native vlan\nGi0/1       on           802.1q         trunking      99\n%SPANTREE-2-UNBLOCK_CONSIST_PORT: Unblocking GigabitEthernet0/1 on VLAN0099.',
        guidance:
          'Both ends now match on Native VLAN 99, STP restores forwarding automatically, and CDP warnings stop.',
        badge: 'response',
        tagTitle: 'NATIVE SYNCED',
        tagDetail: 'Both Sides VLAN 99',
        fromNodeId: 'sw1',
        toNodeId: 'sw2',
      },
    ],
    sequenceFlow: {
      id: 's11-f1',
      stepNo: 1,
      prompt: 'Are CDP Native VLAN Mismatch Warnings Logged?',
      detail: 'Inspect console/syslog for %CDP-4-NATIVE_VLAN_MISMATCH.',
      commands: ['show logging'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's11-f2-no',
            stepNo: 2,
            prompt: 'Check Allowed VLANs & Mode',
            detail: 'Inspect trunk mode and allowed VLAN list directly.',
            commands: ['show interfaces trunk'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's11-f2-yes',
            stepNo: 2,
            prompt: 'Compare Native VLAN on Both Trunk Ends',
            detail: 'Switch A = VLAN 1 vs Switch B = VLAN 99.',
            commands: ['show interfaces trunk', 'show spanning-tree inconsistentports'],
            next: {
              id: 's11-f3-fix',
              stepNo: 4,
              prompt: 'Align Native VLAN on Both Switches & Verify STP',
              detail: 'Match unused dedicated Native VLAN (99) on both sides.',
              commands: [
                'interface g0/1 → switchport trunk native vlan 99',
                'show spanning-tree inconsistentports',
              ],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 12 (Hidden title: Wrong ACL placement / implicit deny)
  // =========================================================================
  {
    id: 'scenario-12',
    number: 12,
    hiddenTitle: 'Wrong ACL placement / implicit deny',
    symptom:
      'Right after IT turned on a new security rule, everyone in the Sales department lost access to both company files and the internet.',
    diagnosis:
      'An Extended ACL applied inbound on G0/0 contains only a deny statement (blocking Telnet) without a trailing permit ip any any entry, causing all legitimate traffic to hit the invisible implicit deny any at the end of the ACL.',
    fix: 'Add permit ip any any to the end of the ACL (and ensure Extended ACLs are applied inbound closest to the source), then verify permit hit counters increment.',
    verify: 'show access-lists; show ip interface g0/0; ping 10.10.5.50.',
    nodes: [
      { id: 'pc', label: 'Sales PC', ip: '192.168.20.15', kind: 'client', x: 105, y: 275 },
      { id: 'r1', label: 'Branch R1', ip: 'G0/0 · ACL Applied', kind: 'router', x: 385, y: 225 },
      { id: 'srv', label: 'App Server', ip: '10.10.5.50', kind: 'server', x: 660, y: 260 },
    ],
    links: [
      ['pc', 'r1'],
      ['r1', 'srv'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Test connectivity from a Sales host to an internal server and observe whether packets are administratively filtered.',
        overlayText:
          'Sales PC (192.168.20.15) attempts to reach App Server 10.10.5.50, but Branch R1 drops the packets.',
        commands: ['ping 10.10.5.50'],
        sampleOutput:
          'Reply from 192.168.20.1: Destination net unreachable (or Administratively Prohibited)\nPackets: Sent = 4, Received = 0, Lost = 4 (100% loss)',
        guidance:
          'Traffic stops right at Branch R1 immediately after a recent security change — check interface ACL bindings first.',
        badge: 'request',
        tagTitle: 'TRAFFIC BLOCKED',
        tagDetail: 'Dropped at R1 G0/0',
        fromNodeId: 'pc',
        toNodeId: 'r1',
      },
      {
        no: 2,
        instruction:
          'Inspect the router interface to see which ACL is applied and in which direction (in vs out).',
        overlayText:
          'Checking Branch R1 G0/0 to verify the active access-group name and direction (Inbound vs Outbound).',
        commands: ['show ip interface g0/0 | include access list'],
        sampleOutput:
          '  Outgoing access list is not set\n  Inbound  access list is BLOCK_TELNET',
        guidance:
          'ACL BLOCK_TELNET is bound Inbound on G0/0 (closest to the Sales source — correct placement for an Extended ACL). Now inspect its ACE lines.',
        badge: 'dns',
        tagTitle: 'ACL BINDING',
        tagDetail: 'In: BLOCK_TELNET',
        fromNodeId: 'r1',
        toNodeId: 'pc',
      },
      {
        no: 3,
        instruction:
          'Display the ACL entries and hit counters to see why legitimate traffic is being dropped.',
        overlayText:
          'Inspecting BLOCK_TELNET rules — only a deny rule exists, so every other packet hits the implicit deny any.',
        commands: ['show access-lists BLOCK_TELNET'],
        sampleOutput:
          'Extended IP access list BLOCK_TELNET\n    10 deny tcp 192.168.20.0 0.0.0.255 any eq telnet\n    ! (Invisible implicit deny ip any any drops ALL other traffic!)',
        guidance:
          'Every Cisco IOS ACL ends with an invisible "deny ip any any". An ACL with only deny rules blocks 100% of traffic unless at least one explicit permit statement is included.',
        badge: 'request',
        tagTitle: 'IMPLICIT DENY',
        tagDetail: 'Missing permit ip any',
        fromNodeId: 'pc',
        toNodeId: 'r1',
      },
      {
        no: 4,
        instruction:
          'Add an explicit permit ip any any at the end of the ACL (and verify direction if misplaced).',
        overlayText:
          'Appending sequence 20 permit ip any any to BLOCK_TELNET so non-Telnet traffic passes through R1.',
        commands: [
          'ip access-list extended BLOCK_TELNET',
          ' 20 permit ip any any',
        ],
        sampleOutput:
          'Extended IP access list BLOCK_TELNET\n    10 deny tcp 192.168.20.0 0.0.0.255 any eq telnet\n    20 permit ip any any',
        guidance:
          'Sequence 10 continues blocking Telnet (TCP 23) while sequence 20 explicitly permits all other legitimate business traffic.',
        badge: 'tcp',
        tagTitle: 'ADD PERMIT',
        tagDetail: '20 permit ip any any',
        fromNodeId: 'r1',
        toNodeId: 'srv',
      },
      {
        no: 5,
        instruction:
          'Verify hit counters increment on the permit rule and confirm Sales PC can reach the App Server.',
        overlayText:
          'Sales PC traffic now matches sequence 20 permit ip any any and reaches App Server 10.10.5.50 cleanly.',
        commands: ['show access-lists BLOCK_TELNET', 'ping 10.10.5.50'],
        sampleOutput:
          '    10 deny tcp 192.168.20.0 0.0.0.255 any eq telnet\n    20 permit ip any any (12 matches)\nReply from 10.10.5.50: bytes=32 time=2ms TTL=63',
        guidance:
          'Permit matches are incrementing and Telnet remains blocked while all legitimate server and internet traffic flows normally.',
        badge: 'response',
        tagTitle: 'ACL FIXED',
        tagDetail: 'Permit Matches OK',
        fromNodeId: 'pc',
        toNodeId: 'srv',
        pathNodeIds: ['pc', 'r1', 'srv'],
      },
    ],
    sequenceFlow: {
      id: 's12-f1',
      stepNo: 2,
      prompt: 'Is ACL Applied on Correct Interface & Direction?',
      detail: 'Extended ACLs go closest to source (in); Standard closest to dest.',
      commands: ['show ip interface g0/0 | include access list'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's12-f2-no',
            stepNo: 2,
            prompt: 'Fix Interface / Direction',
            detail: 'Remove wrong binding and apply in correct direction.',
            commands: ['no ip access-group <name> out', 'ip access-group <name> in'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's12-f2-yes',
            stepNo: 3,
            prompt: 'Does ACL End With an Explicit permit Statement?',
            detail: 'Inspect ACE order and hit counters.',
            commands: ['show access-lists'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's12-f3-no',
                  stepNo: 4,
                  prompt: 'Add permit ip any any',
                  detail: 'Prevent legitimate traffic from hitting implicit deny.',
                  commands: [
                    'ip access-list extended BLOCK_TELNET',
                    '20 permit ip any any',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's12-f3-yes',
                  stepNo: 5,
                  prompt: 'Check Top-Down ACE Order & Verify Matches',
                  detail: 'Ensure no broad deny shadows a specific permit below it.',
                  commands: ['show access-lists', 'ping 10.10.5.50'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 13 (Hidden title: EtherChannel / LACP misconfiguration)
  // =========================================================================
  {
    id: 'scenario-13',
    number: 13,
    hiddenTitle: 'EtherChannel / LACP misconfiguration',
    symptom:
      'One of the backup lines linking two main switches stopped working, making the office slower and removing the safety net if a cable breaks.',
    diagnosis:
      'Switch A is configured with static EtherChannel (channel-group 1 mode on) while Switch B uses LACP (channel-group 1 mode active). Mode "on" does not send LACPDUs, so Switch B leaves its ports standalone/down instead of bundling Port-Channel 1.',
    fix: 'Align both switches to compatible LACP modes (channel-group 1 mode active on both sides) and verify matching speed, duplex, trunk mode, native VLAN, and allowed VLANs across all member ports.',
    verify: 'show etherchannel summary; show interfaces port-channel 1; show lacp neighbor.',
    nodes: [
      { id: 'sw1', label: 'Switch A', ip: 'Po1 · Mode On', kind: 'switch', x: 145, y: 260 },
      { id: 'sw2', label: 'Switch B', ip: 'Po1 · LACP Active', kind: 'switch', x: 620, y: 245 },
    ],
    links: [['sw1', 'sw2']],
    steps: [
      {
        no: 1,
        instruction:
          'Check EtherChannel status flags on both switches to see whether Port-Channel 1 is down (SD) or ports are standalone (I).',
        overlayText:
          'Inspecting EtherChannel bundle flags — Po1 is down (SD) and member ports fail to join the bundle.',
        commands: ['show etherchannel summary'],
        sampleOutput:
          '! Switch B:\nGroup  Port-channel  Protocol    Ports\n------+-------------+-----------+--------------------------------\n1      Po1(SD)         LACP      Gi0/1(I)   Gi0/2(I)\n! Flags: (SD)=Layer2 Down, (I)=Stand-alone (not bundled)',
        guidance:
          'Healthy Layer 2 EtherChannels show Po1(SU) with member ports marked (P) for In Port-Channel. Seeing (SD) and (I) or (s) suspended indicates a negotiation or parameter mismatch.',
        badge: 'request',
        tagTitle: 'PO1 DOWN (SD)',
        tagDetail: 'Ports Stand-Alone (I)',
        fromNodeId: 'sw2',
        toNodeId: 'sw1',
      },
      {
        no: 2,
        instruction:
          'Compare the channel-group protocol and mode on the member interfaces of both switches.',
        overlayText:
          'Comparing Gi0/1–2 configs — Switch A uses mode on (no protocol) while Switch B expects LACP active.',
        commands: ['show running-config interface range g0/1 - 2'],
        sampleOutput:
          '! Switch A:\ninterface range GigabitEthernet0/1 - 2\n channel-group 1 mode on\n!\n! Switch B:\ninterface range GigabitEthernet0/1 - 2\n channel-group 1 mode active',
        guidance:
          'Static "mode on" NEVER forms a bundle with LACP ("active"/"passive") or PAgP ("desirable"/"auto"). Both sides must use the same protocol and compatible modes.',
        badge: 'dns',
        tagTitle: 'MODE MISMATCH',
        tagDetail: 'On ≠ LACP Active',
        fromNodeId: 'sw1',
        toNodeId: 'sw2',
      },
      {
        no: 3,
        instruction:
          'Verify member ports share identical speed, duplex, trunk mode, native VLAN, and allowed VLAN lists.',
        overlayText:
          'Confirming Gi0/1 and Gi0/2 on both switches match in speed, duplex, and 802.1Q trunk parameters.',
        commands: ['show interfaces status', 'show interfaces trunk'],
        sampleOutput:
          'Gi0/1  connected  trunk  a-full  a-1000  10/100/1000BaseTX\nGi0/2  connected  trunk  a-full  a-1000  10/100/1000BaseTX',
        guidance:
          'All EtherChannel requirements match (1000Mb/s, full-duplex, 802.1Q trunk, identical VLANs) — fixing the channel-group mode will bring Po1 up.',
        badge: 'tcp',
        tagTitle: 'PORT PARITY',
        tagDetail: 'Speed/Duplex/VLAN OK',
        fromNodeId: 'sw2',
        toNodeId: 'sw1',
      },
      {
        no: 4,
        instruction:
          'Change Switch A to LACP active mode and verify Po1 transitions to (SU) with bundled (P) member ports.',
        overlayText:
          'Switch A and Switch B exchange LACPDUs and bundle Gi0/1–2 into active 2 Gbps Port-Channel 1 (SU).',
        commands: [
          '! On Switch A:',
          'interface range g0/1 - 2',
          ' no channel-group 1',
          ' channel-group 1 mode active',
          'show etherchannel summary',
        ],
        sampleOutput:
          'Group  Port-channel  Protocol    Ports\n------+-------------+-----------+--------------------------------\n1      Po1(SU)         LACP      Gi0/1(P)   Gi0/2(P)',
        guidance:
          'Po1(SU) with Gi0/1(P) and Gi0/2(P) confirms an active LACP EtherChannel providing combined bandwidth and seamless link failover.',
        badge: 'response',
        tagTitle: 'PO1 BUNDLED (SU)',
        tagDetail: 'Gi0/1(P) Gi0/2(P)',
        fromNodeId: 'sw1',
        toNodeId: 'sw2',
      },
    ],
    sequenceFlow: {
      id: 's13-f1',
      stepNo: 1,
      prompt: 'Does show etherchannel summary Show Po1(SU) + (P)?',
      detail: 'Inspect Port-Channel and member interface flags.',
      commands: ['show etherchannel summary'],
      branches: {
        yes: {
          label: 'YES',
          node: {
            id: 's13-f2-yes',
            stepNo: 4,
            prompt: 'EtherChannel Bundle Healthy',
            detail: 'Verify load-balancing method or STP path cost.',
            commands: ['show etherchannel load-balance'],
          },
        },
        no: {
          label: 'NO',
          node: {
            id: 's13-f2-no',
            stepNo: 2,
            prompt: 'Do Both Switches Use Compatible Modes?',
            detail: 'LACP Active/Passive or PAgP Desirable/Auto (not On vs Active).',
            commands: ['show running-config interface range g0/1 - 2'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's13-f3-no',
                  stepNo: 4,
                  prompt: 'Align Both Sides to LACP Active',
                  detail: 'Replace mismatched mode and verify Po1(SU).',
                  commands: [
                    'channel-group 1 mode active',
                    'show etherchannel summary',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's13-f3-yes',
                  stepNo: 3,
                  prompt: 'Fix Member Speed, Duplex, Trunk or VLAN Mismatch',
                  detail: 'All member links must have identical L1/L2 attributes.',
                  commands: ['show interfaces status', 'show interfaces trunk'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 14 (Hidden title: DHCP pool exhaustion)
  // =========================================================================
  {
    id: 'scenario-14',
    number: 14,
    hiddenTitle: 'DHCP pool exhaustion',
    symptom:
      "Newly hired employees and Wi-Fi users can't get online, while older wired desk computers keep working like nothing happened.",
    diagnosis:
      'All usable IPv4 addresses in the office DHCP scope are currently leased out (100% pool utilization), often caused by overly long lease timers or rapid Wi-Fi/BYOD growth on a small /24 subnet.',
    fix: 'Shorten the DHCP lease duration (e.g., lease 0 8 for 8 hours), clear stale bindings/conflicts if needed, or expand the subnet and DHCP scope (e.g., /24 to /23).',
    verify: 'show ip dhcp pool; show ip dhcp binding; ipconfig /renew (on new device).',
    nodes: [
      { id: 'newpc', label: 'New Laptop', ip: '169.254.x.x (APIPA)', kind: 'client', x: 105, y: 275 },
      { id: 'sw', label: 'Office Switch', ip: 'VLAN 20', kind: 'switch', x: 325, y: 230 },
      { id: 'r1', label: 'DHCP Router', ip: 'Pool 100% Full', kind: 'router', x: 615, y: 245 },
    ],
    links: [
      ['newpc', 'sw'],
      ['sw', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Compare ipconfig /all on a newly connected device against an already-working office device.',
        overlayText:
          'New Laptop gets 169.254.x.x APIPA while existing VLAN 20 hosts hold valid leases — ruling out relay failure.',
        commands: ['ipconfig /all'],
        sampleOutput:
          '! New Laptop:   IPv4 Address: 169.254.82.14 (APIPA)\n! Existing PC:  IPv4 Address: 192.168.20.118  DHCP Server: 192.168.20.1',
        guidance:
          'Because existing hosts in the same VLAN already hold leases from 192.168.20.1, the VLAN and DHCP service are reachable — check remaining pool capacity.',
        badge: 'dns',
        tagTitle: 'NEW HOST APIPA',
        tagDetail: 'Existing PCs Work',
        fromNodeId: 'newpc',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect DHCP pool utilization on the DHCP router to check how many addresses remain free.',
        overlayText:
          'Checking DHCP Router pool statistics — 244 of 244 assignable addresses are leased (0 free).',
        commands: ['show ip dhcp pool'],
        sampleOutput:
          'Pool OFFICE_VLAN20 :\n Utilization mark (high/low)    : 100 / 0\n Subnet size (first/next)       : 0 / 0\n Total addresses                : 254\n Leased addresses               : 244\n Excluded addresses             : 10\n Pending event                  : none\n Current index  IP address range                    Leased/Excluded/Total\n 192.168.20.1   192.168.20.1 - 192.168.20.254       244 / 10 / 254',
        guidance:
          '244 leased + 10 excluded = 254 total usable IPs in /24 — zero addresses remain to offer new clients!',
        badge: 'request',
        tagTitle: 'POOL 100% FULL',
        tagDetail: '244/244 Leased · 0 Free',
        fromNodeId: 'sw',
        toNodeId: 'r1',
      },
      {
        no: 3,
        instruction:
          'Inspect active lease bindings and DHCP conflicts to identify stale long-term leases or conflicting IPs.',
        overlayText:
          'Reviewing active DHCP bindings and conflicts — 7-day leases hold IPs for departed guest/Wi-Fi devices.',
        commands: ['show ip dhcp binding', 'show ip dhcp conflict'],
        sampleOutput:
          'IP address       Client-ID/Hardware address   Lease expiration        Type\n192.168.20.11    01a4.bb6d.1102.31            Dec 25 2026 09:14 AM    Automatic\n... (244 active bindings; 7-day lease timer)',
        guidance:
          'Long 7-day leases on a high-turnover Wi-Fi/office VLAN tie up addresses long after laptops leave. Also clear any stale conflict entries with clear ip dhcp conflict *.',
        badge: 'tcp',
        tagTitle: 'STALE LEASES',
        tagDetail: '7-Day Lease Hold',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 4,
        instruction:
          'Shorten the lease time (or expand the subnet to /23), clear stale bindings, and verify the new device gets a lease.',
        overlayText:
          'Lowering lease duration to 8 hours frees addresses — New Laptop immediately receives 192.168.20.52.',
        commands: [
          'ip dhcp pool OFFICE_VLAN20',
          ' lease 0 8',
          'clear ip dhcp binding *',
          'show ip dhcp pool',
          '! On New Laptop: ipconfig /renew',
        ],
        sampleOutput:
          'Leased addresses : 168 / 254 (76 available)\nNew Laptop IPv4  : 192.168.20.52 (Subnet 255.255.255.0)',
        guidance:
          'Reducing lease time to 8 hours frees unused BYOD/Wi-Fi addresses; if peak concurrent devices exceed 240, expand the subnet (e.g. /24 → /23) or segment Wi-Fi onto its own VLAN.',
        badge: 'response',
        tagTitle: 'POOL FREED',
        tagDetail: 'Lease 8h · IP Assigned',
        fromNodeId: 'r1',
        toNodeId: 'newpc',
        pathNodeIds: ['r1', 'sw', 'newpc'],
      },
    ],
    sequenceFlow: {
      id: 's14-f1',
      stepNo: 1,
      prompt: 'Do Existing Hosts in the Same VLAN Still Have Valid Leases?',
      detail: 'Compare new APIPA host against working peers.',
      commands: ['ipconfig /all'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's14-f2-no',
            stepNo: 1,
            prompt: 'DHCP Service or Relay Outage',
            detail: 'Check DHCP server process, VLAN, or ip helper-address.',
            commands: ['show running-config interface g0/0'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's14-f2-yes',
            stepNo: 2,
            prompt: 'Is the DHCP Pool at 100% Utilization (0 Free)?',
            detail: 'Check Leased + Excluded vs Total addresses.',
            commands: ['show ip dhcp pool', 'show ip dhcp conflict'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's14-f3-no',
                  stepNo: 3,
                  prompt: 'Check Switch Port / DHCP Snooping',
                  detail: 'Verify port VLAN, PortFast, and trusted uplink.',
                  commands: ['show ip dhcp snooping'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's14-f3-yes',
                  stepNo: 4,
                  prompt: 'Shorten Lease Time or Expand Subnet (/23)',
                  detail: 'Clear stale bindings & conflicts, then renew client.',
                  commands: [
                    'lease 0 8',
                    'clear ip dhcp binding * && show ip dhcp pool',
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
  // SCENARIO 15 (Hidden title: HSRP / FHRP failover failure)
  // =========================================================================
  {
    id: 'scenario-15',
    number: 15,
    hiddenTitle: 'HSRP / FHRP failover failure',
    symptom:
      'When the main internet box broke, the whole office went offline even though a backup box was plugged in and turned on.',
    diagnosis:
      'Hosts (or the DHCP default-router option) were pointed to R1\'s physical IP (192.168.10.2) instead of the HSRP Virtual IP (192.168.10.1), and/or standby preemption and group parameters were misaligned so failover or failback failed.',
    fix: 'Point host/DHCP default-router to the HSRP Virtual IP (192.168.10.1), ensure matching HSRP group/version/VIP on R1 and R2, and configure standby 1 preempt on both routers.',
    verify: 'show standby brief; show standby; ipconfig; ping 8.8.8.8 (during failover test).',
    nodes: [
      { id: 'pc', label: 'LAN Host', ip: 'GW 192.168.10.2!', kind: 'client', x: 105, y: 275 },
      { id: 'sw', label: 'Access Switch', ip: 'VIP 192.168.10.1', kind: 'switch', x: 335, y: 235 },
      { id: 'r1', label: 'R1 (Failed)', ip: '192.168.10.2 · Down', kind: 'router', x: 585, y: 125 },
      { id: 'r2', label: 'R2 (Standby)', ip: '192.168.10.3 · Active', kind: 'router', x: 635, y: 285 },
    ],
    links: [
      ['pc', 'sw'],
      ['sw', 'r1'],
      ['sw', 'r2'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check the host\'s Default Gateway IP and test pinging the Virtual IP (192.168.10.1) versus R1\'s physical IP (192.168.10.2).',
        overlayText:
          'Host Default Gateway points to failed R1 physical IP (.2) while Virtual IP 192.168.10.1 is alive on R2!',
        commands: ['ipconfig', 'ping 192.168.10.1', 'ping 192.168.10.2'],
        sampleOutput:
          '   Default Gateway . . . . . . : 192.168.10.2  ! <-- Physical R1 IP, NOT VIP!\nReply from 192.168.10.1: bytes=32 time=1ms TTL=255\nRequest timed out (192.168.10.2)',
        guidance:
          'If hosts point to a router\'s physical IP instead of the shared FHRP Virtual IP (192.168.10.1), standby failover cannot save them when that router goes down.',
        badge: 'request',
        tagTitle: 'PHYSICAL GW',
        tagDetail: 'Host Uses .2 Not VIP .1',
        fromNodeId: 'pc',
        toNodeId: 'r1',
        pathNodeIds: ['pc', 'sw', 'r1'],
      },
      {
        no: 2,
        instruction:
          'Inspect HSRP group state, priority, and Virtual IP on the surviving standby router (R2).',
        overlayText:
          'Checking show standby brief on R2 to confirm whether R2 took over Active state for VIP 192.168.10.1.',
        commands: ['show standby brief'],
        sampleOutput:
          'Interface   Grp  Pri P State   Active          Standby         Virtual IP\nGi0/0       1    100   Active  local           unknown         192.168.10.1\n! Notice blank "P" column: Preempt is NOT enabled!',
        guidance:
          'Confirm both routers share the same Group number, HSRP version (v1 vs v2), and Virtual IP. Notice the missing "P" flag — preemption is disabled.',
        badge: 'dns',
        tagTitle: 'STANDBY BRIEF',
        tagDetail: 'R2 Active · No Preempt',
        fromNodeId: 'r2',
        toNodeId: 'sw',
      },
      {
        no: 3,
        instruction:
          'Run detailed show standby on R1 and R2 to verify preemption, timers, and WAN interface tracking.',
        overlayText:
          'Checking detailed HSRP parameters — preemption disabled prevents R1 from reclaiming Active after recovery.',
        commands: ['show standby'],
        sampleOutput:
          'GigabitEthernet0/0 - Group 1 (version 2)\n  State is Active\n  Virtual IP address is 192.168.10.1\n  Active virtual MAC address is 0000.0c9f.f001\n  Preemption disabled',
        guidance:
          'Without standby 1 preempt, a higher-priority router (or a router recovering from an outage) cannot preempt the current Active router. Also verify HSRP version matches on both peers.',
        badge: 'tcp',
        tagTitle: 'PREEMPT OFF',
        tagDetail: 'Version & Track Check',
        fromNodeId: 'sw',
        toNodeId: 'r2',
      },
      {
        no: 4,
        instruction:
          'Update DHCP/host default-router to Virtual IP 192.168.10.1 and enable standby 1 preempt on both routers.',
        overlayText:
          'Pointing clients to Virtual IP 192.168.10.1 and enabling HSRP preemption on R1 and R2.',
        commands: [
          '! On DHCP Server:',
          'ip dhcp pool LAN_VLAN10',
          ' default-router 192.168.10.1',
          '! On R1 & R2 G0/0:',
          'interface g0/0',
          ' standby version 2',
          ' standby 1 ip 192.168.10.1',
          ' standby 1 preempt',
        ],
        sampleOutput:
          'R1(config-if)# standby 1 priority 110\nR1(config-if)# standby 1 preempt\n%HSRP-5-STATECHANGE: GigabitEthernet0/0 Grp 1 state Standby -> Active',
        guidance:
          'Every client now uses the shared Virtual IP 192.168.10.1 (vMAC 0000.0c9f.f001), and standby 1 preempt ensures deterministic Active/Standby roles.',
        badge: 'request',
        tagTitle: 'VIP + PREEMPT',
        tagDetail: 'GW → .1 · Preempt On',
        fromNodeId: 'r2',
        toNodeId: 'pc',
        pathNodeIds: ['r2', 'sw', 'pc'],
      },
      {
        no: 5,
        instruction:
          'Verify Active/Standby roles with show standby brief and confirm seamless host failover.',
        overlayText:
          'Clients now fail over seamlessly to R2 via Virtual IP 192.168.10.1 without losing external connectivity.',
        commands: ['show standby brief', 'ping 8.8.8.8'],
        sampleOutput:
          'Interface   Grp  Pri P State   Active          Standby         Virtual IP\nGi0/0       1    110 P Active  local           192.168.10.3    192.168.10.1\nReply from 8.8.8.8: bytes=32 time=14ms TTL=117',
        guidance:
          'The "P" flag confirms preemption is active and host traffic switches cleanly between R1 and R2 via VIP 192.168.10.1.',
        badge: 'response',
        tagTitle: 'FAILOVER OK',
        tagDetail: 'VIP .1 · Preempt (P)',
        fromNodeId: 'pc',
        toNodeId: 'r2',
        pathNodeIds: ['pc', 'sw', 'r2'],
      },
    ],
    sequenceFlow: {
      id: 's15-f1',
      stepNo: 1,
      prompt: 'Does Host Default Gateway Point to the Virtual IP (.1)?',
      detail: 'Compare ipconfig Default Gateway against HSRP VIP.',
      commands: ['ipconfig', 'ping 192.168.10.1'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's15-f2-no',
            stepNo: 4,
            prompt: 'Fix Host / DHCP Default Router to VIP',
            detail: 'Point clients to 192.168.10.1 instead of physical IP.',
            commands: ['default-router 192.168.10.1', 'ipconfig /renew'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's15-f2-yes',
            stepNo: 2,
            prompt: 'Did Standby Router Transition to Active State?',
            detail: 'Inspect HSRP group, version, VIP, and timers on R2.',
            commands: ['show standby brief', 'show standby'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's15-f3-no',
                  stepNo: 4,
                  prompt: 'Match HSRP Version, Group & VIP',
                  detail: 'Align standby version 2 and VIP on both routers.',
                  commands: [
                    'standby version 2',
                    'standby 1 ip 192.168.10.1',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's15-f3-yes',
                  stepNo: 3,
                  prompt: 'Enable Preemption & Interface Tracking',
                  detail: 'Ensure higher-priority router reclaims Active cleanly.',
                  commands: [
                    'standby 1 priority 110',
                    'standby 1 preempt',
                    'show standby brief',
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
  // SCENARIO 16 (4 STEPS — Hidden title: Spanning Tree Root Guard violation)
  // =========================================================================
  {
    id: 'scenario-16',
    number: 16,
    hiddenTitle: 'Spanning Tree Root Guard violation',
    symptom:
      "Two office switches plugged directly together with a working cable are stuck showing orange lights and won't pass any data.",
    diagnosis:
      'Distribution Switch Gi0/1 has Spanning Tree Root Guard enabled to protect the Core Root Bridge. When a newly connected Access Switch advertised a superior BPDU (lower Bridge Priority 4096), Root Guard immediately placed Gi0/1 into root-inconsistent (blocking) state, turning the link LEDs amber and halting traffic.',
    fix: 'Raise the STP priority on the downstream Access Switch above the Root Bridge (e.g., no spanning-tree vlan 10 priority 4096 or set priority 32768). Once superior BPDUs stop arriving, Root Guard automatically recovers Gi0/1 back to Forwarding state.',
    verify: 'show spanning-tree inconsistentports; show spanning-tree vlan 10; show interfaces status.',
    nodes: [
      { id: 'dist', label: 'Dist SW1 (Root)', ip: 'Gi0/1 · Root Guard', kind: 'switch', x: 145, y: 260 },
      { id: 'acc', label: 'New Access SW2', ip: 'Gi0/1 · Pri 4096!', kind: 'switch', x: 620, y: 245 },
    ],
    links: [['dist', 'acc']],
    steps: [
      {
        no: 1,
        instruction:
          'Check switch interface status and syslog messages to see why a physically good link shows amber LEDs and drops frames.',
        overlayText:
          'Dist SW1 Gi0/1 is physically up (connected), yet syslog shows STP Root Guard blocking the port due to a superior BPDU.',
        commands: ['show interfaces status', 'show logging | include ROOTGUARD'],
        sampleOutput:
          'Gi0/1   Uplink-to-SW2   connected   trunk   a-full  a-1000  10/100/1000BaseTX\n%SPANTREE-2-ROOTGUARD_BLOCK: Root guard blocking port GigabitEthernet0/1 on VLAN0010.',
        guidance:
          'Unlike BPDU Guard (which puts a port into err-disabled), Root Guard leaves the link physically up while blocking forwarding with an amber STP LED and logging ROOTGUARD_BLOCK.',
        badge: 'request',
        tagTitle: 'ROOTGUARD BLOCK',
        tagDetail: 'Superior BPDU Rx',
        fromNodeId: 'acc',
        toNodeId: 'dist',
      },
      {
        no: 2,
        instruction:
          'Inspect inconsistent Spanning Tree ports and VLAN 10 port states on the Distribution switch.',
        overlayText:
          'Running show spanning-tree inconsistentports confirms Gi0/1 is in Root Inconsistent (BKN*) state on VLAN 10.',
        commands: ['show spanning-tree inconsistentports', 'show spanning-tree vlan 10'],
        sampleOutput:
          'Name                 Interface                Inconsistency\n-------------------- ------------------------ ------------------\nVLAN0010             GigabitEthernet0/1       Root Inconsistent\n\nGi0/1  Desg BKN* 4   128.1  P2p *ROOT_Inc',
        guidance:
          'The *ROOT_Inc status confirms Gi0/1 received a superior BPDU from Access SW2 attempting to claim the Root Bridge role.',
        badge: 'dns',
        tagTitle: 'BKN* ROOT_INC',
        tagDetail: 'Gi0/1 Blocked by STP',
        fromNodeId: 'dist',
        toNodeId: 'acc',
      },
      {
        no: 3,
        instruction:
          'Check the STP bridge priority configured on the newly connected Access Switch (SW2).',
        overlayText:
          'Inspecting Access SW2 reveals a leftover priority of 4096 — lower than Dist SW1 Root Bridge priority 8192.',
        commands: ['show spanning-tree vlan 10', 'show running-config | include spanning-tree'],
        sampleOutput:
          '! On New Access SW2:\nspanning-tree vlan 10 priority 4096   ! <-- Lower than Core/Dist Root (8192)!',
        guidance:
          'A reused switch brought in from another lab still had priority 4096 configured, causing it to advertise superior BPDUs upstream and trip Root Guard.',
        badge: 'tcp',
        tagTitle: 'ROGUE PRIORITY',
        tagDetail: 'SW2 Pri 4096 < 8192',
        fromNodeId: 'acc',
        toNodeId: 'dist',
      },
      {
        no: 4,
        instruction:
          'Remove the low STP priority on Access SW2 and verify Root Guard automatically unblocks Gi0/1 back to Forwarding.',
        overlayText:
          'Once Access SW2 returns to default priority 32768, superior BPDUs cease and Dist SW1 Gi0/1 transitions to FWD.',
        commands: [
          '! On Access SW2:',
          'no spanning-tree vlan 10 priority 4096',
          '! On Dist SW1 (verify auto-recovery):',
          'show spanning-tree inconsistentports',
          'show spanning-tree vlan 10',
        ],
        sampleOutput:
          '%SPANTREE-2-ROOTGUARD_UNBLOCK: Root guard unblocking port GigabitEthernet0/1 on VLAN0010.\nGi0/1  Desg FWD 4   128.1  P2p',
        guidance:
          'Root Guard recovers automatically without needing shut/no shut as soon as superior BPDUs stop arriving — link LEDs turn green and traffic flows normally.',
        badge: 'response',
        tagTitle: 'AUTO-UNBLOCKED',
        tagDetail: 'Gi0/1 Desg FWD OK',
        fromNodeId: 'dist',
        toNodeId: 'acc',
      },
    ],
    sequenceFlow: {
      id: 's16-f1',
      stepNo: 1,
      prompt: 'Is Link Physically Up Yet Showing Amber STP LEDs?',
      detail: 'Check interface status and STP logs on the upstream switch.',
      commands: ['show interfaces status', 'show logging | include ROOTGUARD'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's16-f2-no',
            stepNo: 1,
            prompt: 'Check Err-Disabled / Physical Layer',
            detail: 'Inspect BPDU Guard err-disable or cabling faults.',
            commands: ['show interfaces status err-disabled'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's16-f2-yes',
            stepNo: 2,
            prompt: 'Does Port Show BKN* *ROOT_Inc?',
            detail: 'Verify Root Inconsistent state in Spanning Tree.',
            commands: ['show spanning-tree inconsistentports'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's16-f3-no',
                  stepNo: 2,
                  prompt: 'Check PVID_Inc / Loop Guard',
                  detail: 'Look for Native VLAN mismatch or unidirectional link.',
                  commands: ['show interfaces trunk'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's16-f3-yes',
                  stepNo: 3,
                  prompt: 'Audit Downstream Switch STP Priority',
                  detail: 'Find leftover low priority advertising superior BPDUs.',
                  commands: ['show running-config | include spanning-tree'],
                  next: {
                    id: 's16-f4-fix',
                    stepNo: 4,
                    prompt: 'Reset Downstream Priority & Verify Auto-Unblock',
                    detail: 'Root Guard unblocks Gi0/1 automatically to FWD.',
                    commands: [
                      'no spanning-tree vlan 10 priority 4096',
                      'show spanning-tree vlan 10',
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
  // SCENARIO 17 (5 STEPS — Hidden title: Extended ACL blocking Guest DNS & web traffic)
  // =========================================================================
  {
    id: 'scenario-17',
    number: 17,
    hiddenTitle: 'Extended ACL blocking Guest DNS & web traffic',
    symptom:
      "Visitors on the Guest Wi-Fi can connect to the office box, but web pages won't load right after a new security update went live.",
    diagnosis:
      'The new Extended ACL (GUEST_IN) applied inbound on the Guest gateway subinterface (G0/0.50) blocks RFC 1918 internal subnets and permits HTTP (80), but forgot to permit DNS (UDP 53) and HTTPS (TCP 443), causing DNS queries and modern websites to hit the implicit deny.',
    fix: 'Add explicit permit udp 192.168.50.0 0.0.0.255 any eq domain and permit tcp 192.168.50.0 0.0.0.255 any eq 443 statements in GUEST_IN (after denying internal subnets and before the implicit deny).',
    verify: 'show access-lists GUEST_IN; show ip interface g0/0.50; nslookup example.com.',
    nodes: [
      { id: 'guest', label: 'Guest Laptop', ip: '192.168.50.14', kind: 'client', x: 105, y: 275 },
      { id: 'r1', label: 'Edge Router', ip: 'G0/0.50 · GUEST_IN', kind: 'router', x: 315, y: 230 },
      { id: 'dns', label: 'Public DNS', ip: '8.8.8.8 · UDP 53', kind: 'dns', x: 545, y: 120 },
      { id: 'web', label: 'HTTPS Web', ip: '93.184.216.34 :443', kind: 'server', x: 655, y: 270 },
    ],
    links: [
      ['guest', 'r1'],
      ['r1', 'dns'],
      ['r1', 'web'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify the Guest host can ping its local gateway, then test DNS lookup and external connectivity.',
        overlayText:
          'Guest Laptop pings Gateway 192.168.50.1 cleanly, confirming local VLAN/gateway work, while DNS & web fail.',
        commands: ['ping 192.168.50.1', 'nslookup example.com'],
        sampleOutput:
          'Reply from 192.168.50.1: bytes=32 time<1ms TTL=255\nDNS request timed out.\n*** Request to 8.8.8.8 timed-out',
        guidance:
          'Local Layer 2/3 access to the gateway works, so the newly deployed router policy is filtering outbound Guest traffic.',
        badge: 'dns',
        tagTitle: 'GW OK · DNS FAIL',
        tagDetail: 'UDP 53 & 443 Blocked',
        fromNodeId: 'guest',
        toNodeId: 'r1',
      },
      {
        no: 2,
        instruction:
          'Check which ACL is bound to the Guest gateway interface and confirm its direction (in vs out).',
        overlayText:
          'Inspecting Edge Router G0/0.50 confirms Extended ACL GUEST_IN is applied inbound on the Guest subinterface.',
        commands: ['show ip interface g0/0.50 | include access list'],
        sampleOutput:
          '  Outgoing access list is not set\n  Inbound  access list is GUEST_IN',
        guidance:
          'Applying an Extended ACL inbound on the Guest source interface (G0/0.50) is the right direction; now inspect its entries.',
        badge: 'tcp',
        tagTitle: 'ACL DIRECTION',
        tagDetail: 'G0/0.50 In: GUEST_IN',
        fromNodeId: 'r1',
        toNodeId: 'guest',
      },
      {
        no: 3,
        instruction:
          'Inspect the ACE rules and match counters inside GUEST_IN to see which ports are allowed or dropped.',
        overlayText:
          'GUEST_IN permits TCP 80 (HTTP) only — DNS (UDP 53) and HTTPS (TCP 443) are missing and hit the implicit deny!',
        commands: ['show access-lists GUEST_IN'],
        sampleOutput:
          'Extended IP access list GUEST_IN\n    10 deny ip 192.168.50.0 0.0.0.255 10.0.0.0 0.255.255.255\n    20 permit tcp 192.168.50.0 0.0.0.255 any eq www\n    30 deny ip any any log (48 matches)   ! <-- Dropping UDP 53 & TCP 443!',
        guidance:
          'Sequence 30 logs 48 dropped packets because UDP 53 (domain) and TCP 443 (HTTPS) were never permitted above the final deny.',
        badge: 'request',
        tagTitle: 'MISSING PERMITS',
        tagDetail: 'No UDP 53 or TCP 443',
        fromNodeId: 'guest',
        toNodeId: 'dns',
        pathNodeIds: ['guest', 'r1', 'dns'],
      },
      {
        no: 4,
        instruction:
          'Insert permit rules for DNS (UDP 53) and HTTPS (TCP 443) above the final deny while keeping internal corporate networks blocked.',
        overlayText:
          'Adding sequence 22 (UDP 53) and sequence 25 (TCP 443) to GUEST_IN before sequence 30 deny ip any any.',
        commands: [
          'ip access-list extended GUEST_IN',
          ' 22 permit udp 192.168.50.0 0.0.0.255 any eq domain',
          ' 25 permit tcp 192.168.50.0 0.0.0.255 any eq 443',
        ],
        sampleOutput:
          '    10 deny ip 192.168.50.0 0.0.0.255 10.0.0.0 0.255.255.255\n    20 permit tcp 192.168.50.0 0.0.0.255 any eq www\n    22 permit udp 192.168.50.0 0.0.0.255 any eq domain\n    25 permit tcp 192.168.50.0 0.0.0.255 any eq 443\n    30 deny ip any any log',
        guidance:
          'Sequence numbers let you insert rules precisely above the final deny without rebuilding the entire ACL, while sequence 10 continues isolating internal corporate subnets.',
        badge: 'tcp',
        tagTitle: 'UPDATE ACL',
        tagDetail: 'Permit 53 & 443',
        fromNodeId: 'r1',
        toNodeId: 'web',
      },
      {
        no: 5,
        instruction:
          'Verify DNS queries and HTTPS web access succeed and confirm permit counters increment in show access-lists.',
        overlayText:
          'Guest Laptop DNS queries resolve via 8.8.8.8 and HTTPS connections reach port 443 cleanly.',
        commands: ['nslookup example.com', 'show access-lists GUEST_IN'],
        sampleOutput:
          'Name:    example.com\nAddress: 93.184.216.34\n\n    22 permit udp 192.168.50.0 0.0.0.255 any eq domain (6 matches)\n    25 permit tcp 192.168.50.0 0.0.0.255 any eq 443 (18 matches)',
        guidance:
          'Both UDP 53 and TCP 443 hit counters increment while corporate 10.0.0.0/8 remains protected by sequence 10.',
        badge: 'response',
        tagTitle: 'GUEST WEB OK',
        tagDetail: 'DNS & HTTPS Allowed',
        fromNodeId: 'guest',
        toNodeId: 'web',
        pathNodeIds: ['guest', 'r1', 'web'],
      },
    ],
    sequenceFlow: {
      id: 's17-f1',
      stepNo: 1,
      prompt: 'Can Guest Host Ping Its Local Gateway (192.168.50.1)?',
      detail: 'Confirm local VLAN connectivity before checking policy.',
      commands: ['ping 192.168.50.1', 'nslookup example.com'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's17-f2-no',
            stepNo: 1,
            prompt: 'Local VLAN / Gateway Fault',
            detail: 'Inspect switchport VLAN and subinterface encapsulation.',
            commands: ['show ip interface brief'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's17-f2-yes',
            stepNo: 2,
            prompt: 'Is ACL Applied in the Right Direction & Permitting UDP 53 / TCP 443?',
            detail: 'Inspect G0/0.50 ACL direction and ACE sequence order.',
            commands: [
              'show ip interface g0/0.50 | include access list',
              'show access-lists GUEST_IN',
            ],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's17-f3-no',
                  stepNo: 4,
                  prompt: 'Permit DNS (UDP 53) & HTTPS (TCP 443)',
                  detail: 'Insert permits above the final deny in GUEST_IN.',
                  commands: [
                    '22 permit udp 192.168.50.0 0.0.0.255 any eq domain',
                    '25 permit tcp 192.168.50.0 0.0.0.255 any eq 443',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's17-f3-yes',
                  stepNo: 5,
                  prompt: 'Check NAT & Upstream Firewall Policy',
                  detail: 'Verify Guest subnet matches NAT overload & upstream FW.',
                  commands: ['show ip nat translations'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 18 (4 STEPS — Hidden title: IPv6 SLAAC failure (missing ipv6 unicast-routing))
  // =========================================================================
  {
    id: 'scenario-18',
    number: 18,
    hiddenTitle: 'IPv6 SLAAC failure (missing ipv6 unicast-routing / suppressed RA)',
    symptom:
      'A newer device joins the network with a basic local link, but never gets a full address to reach the outside world.',
    diagnosis:
      'Cisco IOS routers do NOT forward IPv6 packets or send ICMPv6 Router Advertisements (RAs) until ipv6 unicast-routing is enabled globally (and RAs are not suppressed on the interface). Without RAs advertising the /64 prefix, clients only auto-generate a link-local fe80:: address.',
    fix: 'Enable ipv6 unicast-routing in global configuration mode and remove any ipv6 nd ra suppress command on the client-facing interface.',
    verify: 'show ipv6 interface g0/0; show running-config | include ipv6; ipconfig /all (on client).',
    nodes: [
      { id: 'pc', label: 'IPv6 Client', ip: 'fe80::10 (No GUA)', kind: 'client', x: 110, y: 275 },
      { id: 'sw', label: 'LAN Switch', ip: 'VLAN 10', kind: 'switch', x: 375, y: 225 },
      { id: 'r1', label: 'IPv6 Router', ip: '2001:db8:10::1/64', kind: 'router', x: 640, y: 250 },
    ],
    links: [
      ['pc', 'sw'],
      ['sw', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Inspect the IPv6 client adapter configuration to confirm it has only a link-local address and no default gateway.',
        overlayText:
          'The IPv6 client generated fe80::10 and sent Router Solicitations (RS) to ff02::2, but received no Router Advertisement.',
        commands: ['ipconfig /all'],
        sampleOutput:
          '   Link-local IPv6 Address . . : fe80::a4bb:6dff:fe12:04e2%12\n   IPv6 Address. . . . . . . . : (none)\n   Default Gateway . . . . . . : (none)',
        guidance:
          'Every IPv6 host creates an fe80:: link-local address automatically, but SLAAC requires an ICMPv6 Router Advertisement (RA) containing a /64 prefix from the local router.',
        badge: 'dns',
        tagTitle: 'NO RA RECEIVED',
        tagDetail: 'Link-Local Only (fe80::)',
        fromNodeId: 'pc',
        toNodeId: 'r1',
        pathNodeIds: ['pc', 'sw', 'r1'],
      },
      {
        no: 2,
        instruction:
          'Inspect the router\'s client-facing IPv6 interface to confirm the /64 prefix, joined multicast groups, and RA status.',
        overlayText:
          'Checking show ipv6 interface g0/0 — the router is NOT joined to All-Routers multicast (FF02::2) and sends no RAs!',
        commands: ['show ipv6 interface g0/0'],
        sampleOutput:
          'GigabitEthernet0/0 is up, line protocol is up\n  IPv6 is enabled, link-local address is FE80::1\n  Global unicast address(es):\n    2001:DB8:10::1, subnet is 2001:DB8:10::/64\n  Joined group address(es):\n    FF02::1  (Missing FF02::2 All-Routers!)\n  ND router advertisements are NOT being sent',
        guidance:
          'Notice two huge clues: FF02::2 (All-Routers multicast) is missing from Joined group addresses, and ND router advertisements are NOT being sent.',
        badge: 'request',
        tagTitle: 'NO FF02::2',
        tagDetail: 'RAs Not Being Sent',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 3,
        instruction:
          'Check global and interface IPv6 configuration for missing ipv6 unicast-routing or ipv6 nd ra suppress.',
        overlayText:
          'Auditing R1 running-config reveals ipv6 unicast-routing was never enabled globally (and checking RA suppression).',
        commands: [
          'show running-config | include ipv6 unicast-routing',
          'show running-config interface g0/0',
        ],
        sampleOutput:
          '! (No output for ipv6 unicast-routing!)\ninterface GigabitEthernet0/0\n ipv6 address 2001:DB8:10::1/64\n ipv6 nd ra suppress all',
        guidance:
          'Without global ipv6 unicast-routing, a Cisco router behaves like an IPv6 host and ignores Router Solicitations. Removing ipv6 nd ra suppress ensures RAs advertise the /64 prefix.',
        badge: 'tcp',
        tagTitle: 'MISSING ROUTING',
        tagDetail: 'unicast-routing Off',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 4,
        instruction:
          'Enable ipv6 unicast-routing globally, remove RA suppression on G0/0, and verify the client receives a 2001:db8:10::/64 GUA.',
        overlayText:
          'Router R1 joins FF02::2 and broadcasts ICMPv6 RAs — the client immediately builds a 2001:db8:10::/64 GUA via SLAAC.',
        commands: [
          'ipv6 unicast-routing',
          'interface g0/0',
          ' no ipv6 nd ra suppress all',
          'show ipv6 interface g0/0',
        ],
        sampleOutput:
          'Joined group address(es): FF02::1  FF02::2\nND advertised reachable time is 0, ND router advertisements live for 1800s\n! Client IPv6: 2001:db8:10::a4bb:6dff:fe12:4e2  GW: fe80::1',
        guidance:
          'R1 now joins FF02::2 and sends Router Advertisements so IPv6 clients automatically configure their Global Unicast Address and FE80::1 default gateway.',
        badge: 'response',
        tagTitle: 'SLAAC ACTIVE',
        tagDetail: '2001:db8:10::/64 OK',
        fromNodeId: 'r1',
        toNodeId: 'pc',
        pathNodeIds: ['r1', 'sw', 'pc'],
      },
    ],
    sequenceFlow: {
      id: 's18-f1',
      stepNo: 2,
      prompt: 'Is Router Joined to FF02::2 (All-Routers Multicast)?',
      detail: 'Run show ipv6 interface g0/0 on the gateway router.',
      commands: ['show ipv6 interface g0/0'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's18-f2-no',
            stepNo: 4,
            prompt: 'Enable ipv6 unicast-routing Globally',
            detail: 'Activates IPv6 routing and FF02::2 RS listening.',
            commands: ['ipv6 unicast-routing'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's18-f2-yes',
            stepNo: 3,
            prompt: 'Are RAs Suppressed or Prefix Length ≠ /64?',
            detail: 'SLAAC requires a /64 prefix and active RAs.',
            commands: ['show running-config interface g0/0'],
            branches: {
              yes: {
                label: 'YES',
                node: {
                  id: 's18-f3-yes',
                  stepNo: 4,
                  prompt: 'Remove RA Suppress & Fix /64 Prefix',
                  detail: 'Re-enable ND RAs and verify client GUA.',
                  commands: [
                    'no ipv6 nd ra suppress all',
                    'show ipv6 interface g0/0',
                  ],
                },
              },
              no: {
                label: 'NO',
                node: {
                  id: 's18-f3-no',
                  stepNo: 4,
                  prompt: 'Check RA Guard / M-Flag on Switch',
                  detail: 'Ensure switch RA Guard is not blocking router port.',
                  commands: ['show ipv6 nd raguard policy'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 19 (5 STEPS — Hidden title: Wireless roaming failure (AP trunk VLAN / mobility mismatch))
  // =========================================================================
  {
    id: 'scenario-19',
    number: 19,
    hiddenTitle: 'Wireless roaming failure (AP trunk VLAN / mobility mismatch)',
    symptom:
      'Employees on Wi-Fi keep getting kicked offline whenever they walk with their laptops from one floor to another.',
    diagnosis:
      'AP-Floor2\'s switchport trunk is missing the corporate wireless client VLAN (VLAN 30) in its allowed list (or the Floor 2 WLC/FlexConnect AP uses a mismatched Mobility Group / VLAN mapping), causing Layer 2 client traffic and DHCP renewals to drop immediately when roaming from Floor 1 to Floor 2.',
    fix: 'Add the missing client VLAN (VLAN 30) to the Floor 2 AP switchport trunk (switchport trunk allowed vlan add 30) and verify both controllers/APs share the exact same Mobility Group name and WLAN-to-VLAN mapping.',
    verify: 'show interfaces trunk (Floor 2 switch); show ap summary; show wireless mobility summary.',
    nodes: [
      { id: 'client', label: 'Roaming Laptop', ip: 'SSID: Corp-WiFi', kind: 'client', x: 105, y: 275 },
      { id: 'ap1', label: 'Floor 1 AP/SW', ip: 'VLAN 30 OK', kind: 'switch', x: 300, y: 150 },
      { id: 'ap2', label: 'Floor 2 AP/SW', ip: 'VLAN 30 Missing!', kind: 'switch', x: 325, y: 295 },
      { id: 'wlc', label: 'WLC / Core', ip: 'Mgmt 10.0.10.5', kind: 'server', x: 640, y: 230 },
    ],
    links: [
      ['client', 'ap1'],
      ['client', 'ap2'],
      ['ap1', 'wlc'],
      ['ap2', 'wlc'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify both Floor 1 and Floor 2 Access Points are registered and online on the Wireless LAN Controller.',
        overlayText:
          'Confirming AP-Floor1 and AP-Floor2 are both joined via CAPWAP to the WLC so the issue is isolated to roaming/VLAN forwarding.',
        commands: ['show ap summary'],
        sampleOutput:
          'AP Name      Slots  AP Model    Ethernet MAC       Location   IP Address   State\nAP-Floor1    2      C9120AXI    00a3.8e11.2010     Floor-1    10.0.10.21   Registered\nAP-Floor2    2      C9120AXI    00a3.8e11.2022     Floor-2    10.0.10.22   Registered',
        guidance:
          'Both APs are Registered on the WLC (management CAPWAP works), meaning the disconnect occurs specifically when client data frames shift to Floor 2.',
        badge: 'dns',
        tagTitle: 'APS ONLINE',
        tagDetail: 'CAPWAP Registered',
        fromNodeId: 'ap1',
        toNodeId: 'wlc',
      },
      {
        no: 2,
        instruction:
          'Inspect client session and roaming events on the WLC when the user walks from Floor 1 to Floor 2.',
        overlayText:
          'Roaming Laptop associates with AP-Floor2, but loses connectivity immediately as frames drop on Floor 2.',
        commands: ['show wireless client mac-address a4bb.6d12.04e2 detail'],
        sampleOutput:
          'Client State        : Associated (AP-Floor2)\nVLAN ID             : 30 (Corp-WiFi)\nPolicy Profile      : Flex-Corp-Local-Switch\nMobility Role       : Local  (Traffic blackholed on Floor-2 switchport!)',
        guidance:
          'Because the WLAN uses FlexConnect local switching (or separate floor VLANs), AP-Floor2 must have VLAN 30 carried across its switchport trunk.',
        badge: 'request',
        tagTitle: 'ROAM DROP',
        tagDetail: 'Dropped on Floor-2 AP',
        fromNodeId: 'client',
        toNodeId: 'ap2',
      },
      {
        no: 3,
        instruction:
          'Check the switchport trunk configuration feeding AP-Floor2 and compare allowed VLANs against AP-Floor1.',
        overlayText:
          'Inspecting Floor 2 Switch Gi0/8 — VLAN 10 (AP Mgmt) is allowed, but client VLAN 30 is missing from the trunk!',
        commands: ['show interfaces trunk', 'show vlan brief'],
        sampleOutput:
          '! Floor 2 Switch Gi0/8 (AP-Floor2):\nPort    Mode   Encapsulation  Status    Native vlan\nGi0/8   on     802.1q         trunking  10\nVlans allowed on trunk: 10,20   ! <-- Client VLAN 30 is MISSING!',
        guidance:
          'AP-Floor2 stays registered on Native VLAN 10, which hides the problem until a client roams onto VLAN 30 and gets dropped by the switchport.',
        badge: 'request',
        tagTitle: 'MISSING VLAN 30',
        tagDetail: 'Floor 2 Trunk Pruned',
        fromNodeId: 'ap2',
        toNodeId: 'wlc',
      },
      {
        no: 4,
        instruction:
          'Verify Mobility Group alignment across controllers/APs and add VLAN 30 to the Floor 2 switch and AP trunk.',
        overlayText:
          'Creating VLAN 30, adding it to Gi0/8 trunk on Floor 2 Switch, and confirming matching WLC Mobility Group.',
        commands: [
          '! On Floor 2 Switch:',
          'vlan 30',
          ' name Corp-WiFi',
          'interface g0/8',
          ' switchport trunk allowed vlan add 30',
          '! On WLC (verify Mobility Group):',
          'show wireless mobility summary',
        ],
        sampleOutput:
          'Mobility Domain Name : CORP-CAMPUS (Matches across Floor 1 & Floor 2)\nGi0/8 Vlans allowed on trunk: 10,20,30',
        guidance:
          'Both floors now carry VLAN 30 on their AP trunks and share the exact same Mobility Domain Name for fast Layer 2 roaming.',
        badge: 'tcp',
        tagTitle: 'VLAN + MOBILITY',
        tagDetail: 'Added VLAN 30 to Gi0/8',
        fromNodeId: 'ap2',
        toNodeId: 'wlc',
      },
      {
        no: 5,
        instruction:
          'Confirm seamless roaming between Floor 1 and Floor 2 while running a continuous ping from the wireless laptop.',
        overlayText:
          'Laptop roams cleanly from AP-Floor1 to AP-Floor2 on VLAN 30 with zero session drops.',
        commands: ['show interfaces trunk', 'ping -t 10.0.10.1'],
        sampleOutput:
          'Reply from 10.0.10.1: bytes=32 time=3ms TTL=255 (AP-Floor1)\nReply from 10.0.10.1: bytes=32 time=4ms TTL=255 (AP-Floor2 — Roamed!)',
        guidance:
          'Clients now retain their IPv4 lease and active TCP sessions seamlessly when moving between floors.',
        badge: 'response',
        tagTitle: 'ROAMING OK',
        tagDetail: 'Zero Packet Drop',
        fromNodeId: 'client',
        toNodeId: 'wlc',
        pathNodeIds: ['client', 'ap2', 'wlc'],
      },
    ],
    sequenceFlow: {
      id: 's19-f1',
      stepNo: 1,
      prompt: 'Are Both Floor 1 & Floor 2 APs Registered on WLC?',
      detail: 'Confirm CAPWAP tunnels are up before debugging roaming.',
      commands: ['show ap summary'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's19-f2-no',
            stepNo: 1,
            prompt: 'Fix AP CAPWAP / Option 43 / Mgmt VLAN',
            detail: 'Verify AP management IP, PoE, and UDP 5246/5247.',
            commands: ['show ip dhcp binding'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's19-f2-yes',
            stepNo: 3,
            prompt: 'Is Client VLAN 30 Allowed on Floor 2 AP Trunk & Mobility Matched?',
            detail: 'Check Floor 2 switch trunk & WLC mobility domain.',
            commands: ['show interfaces trunk', 'show wireless mobility summary'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's19-f3-no',
                  stepNo: 4,
                  prompt: 'Add VLAN 30 to Floor 2 Trunk & Align Mobility',
                  detail: 'Ensure identical client VLAN and mobility group.',
                  commands: [
                    'vlan 30',
                    'switchport trunk allowed vlan add 30',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's19-f3-yes',
                  stepNo: 5,
                  prompt: 'Verify Seamless Roaming Ping & Signal Overlap',
                  detail: 'Check 15–20% RF cell overlap and DHCP scope.',
                  commands: ['ping -t 10.0.10.1'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 20 (4 STEPS — Hidden title: SSH management failure (VTY ACL / missing RSA key or transport))
  // =========================================================================
  {
    id: 'scenario-20',
    number: 20,
    hiddenTitle: 'SSH management failure (VTY ACL / missing RSA key or transport)',
    symptom:
      'IT cannot log in remotely to manage a network device—every attempt just times out—and the older login method is turned off.',
    diagnosis:
      'Remote SSH login to the router is failing because the VTY lines either have an access-class ACL blocking the admin subnet (10.10.99.0/24), are missing transport input ssh, or lack generated RSA crypto keys.',
    fix: 'Ensure a domain name and 2048-bit RSA key exist (crypto key generate rsa modulus 2048), set transport input ssh and login local on line vty 0 4, and permit the admin subnet in the VTY access-class ACL.',
    verify: 'show ip ssh; show running-config | section line vty; show ssh.',
    nodes: [
      { id: 'admin', label: 'Admin PC', ip: '10.10.99.50', kind: 'client', x: 110, y: 275 },
      { id: 'sw', label: 'Mgmt Switch', ip: 'VLAN 99', kind: 'switch', x: 375, y: 225 },
      { id: 'r1', label: 'Core Router', ip: '10.10.99.1 · TCP 22', kind: 'router', x: 640, y: 250 },
    ],
    links: [
      ['admin', 'sw'],
      ['sw', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify whether the SSH daemon is enabled and check RSA key status on the router.',
        overlayText:
          'Running show ip ssh on Core Router to verify SSHv2 is active and RSA crypto keys have been generated.',
        commands: ['show ip ssh'],
        sampleOutput:
          'SSH Enabled - version 2.0\nAuthentication timeout: 120 secs; Authentication retries: 3\n! (If "SSH Disabled", run ip domain-name & crypto key generate rsa modulus 2048)',
        guidance:
          'SSHv2 is enabled here (RSA keys exist). If show ip ssh says Disabled, set ip domain-name corp.local and run crypto key generate rsa modulus 2048 first.',
        badge: 'dns',
        tagTitle: 'SSH STATUS',
        tagDetail: 'Verify SSHv2 & Keys',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect VTY line configuration to check transport input, login method, and applied access-class ACLs.',
        overlayText:
          'Inspecting line vty 0 4 — transport input ssh is configured, with access-class ADMIN_SSH filtering inbound sessions.',
        commands: ['show running-config | section line vty'],
        sampleOutput:
          'line vty 0 4\n access-class ADMIN_SSH in\n login local\n transport input ssh',
        guidance:
          'Confirm transport input ssh (not none or telnet) and login local are present. Notice access-class ADMIN_SSH in restricts which source IPs may connect.',
        badge: 'tcp',
        tagTitle: 'VTY LINES',
        tagDetail: 'access-class ADMIN_SSH',
        fromNodeId: 'admin',
        toNodeId: 'r1',
        pathNodeIds: ['admin', 'sw', 'r1'],
      },
      {
        no: 3,
        instruction:
          'Inspect the VTY access-class ACL to verify whether the administrator\'s subnet (10.10.99.50) is permitted.',
        overlayText:
          'Checking show access-lists ADMIN_SSH — only 10.10.10.0/24 is permitted; Admin PC 10.10.99.50 is silently dropped!',
        commands: ['show access-lists ADMIN_SSH'],
        sampleOutput:
          'Standard IP access list ADMIN_SSH\n    10 permit 10.10.10.0, wildcard bits 0.0.0.255\n    ! Admin subnet 10.10.99.0/24 is MISSING → hits implicit deny!',
        guidance:
          'Because Admin PC (10.10.99.50) is on the new management VLAN 99, ADMIN_SSH drops its TCP port 22 SYN packets, causing SSH timeouts.',
        badge: 'request',
        tagTitle: 'VTY ACL DROP',
        tagDetail: '10.10.99.50 Denied',
        fromNodeId: 'admin',
        toNodeId: 'r1',
        pathNodeIds: ['admin', 'sw', 'r1'],
      },
      {
        no: 4,
        instruction:
          'Permit the management subnet in ADMIN_SSH (and verify RSA keys/transport input ssh), then verify active SSH login.',
        overlayText:
          'Permitting 10.10.99.0/24 in ADMIN_SSH allows encrypted SSHv2 login from Admin PC to Core Router.',
        commands: [
          'ip access-list standard ADMIN_SSH',
          ' 20 permit 10.10.99.0 0.0.0.255',
          '! Verify active session:',
          'show ssh',
        ],
        sampleOutput:
          'Connection Version Mode Encryption  Hmac         State                 Username\n0          2.0     IN   aes256-ctr  hmac-sha2-256 Session started      netadmin',
        guidance:
          'Encrypted SSHv2 management is restored for the authorized management VLAN while keeping Telnet disabled and unauthorized subnets blocked.',
        badge: 'response',
        tagTitle: 'SSH ACTIVE',
        tagDetail: 'AES-256 Session Up',
        fromNodeId: 'r1',
        toNodeId: 'admin',
        pathNodeIds: ['r1', 'sw', 'admin'],
      },
    ],
    sequenceFlow: {
      id: 's20-f1',
      stepNo: 1,
      prompt: 'Does show ip ssh Report SSHv2 Enabled?',
      detail: 'Confirm domain-name and RSA 2048-bit keys exist.',
      commands: ['show ip ssh'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's20-f2-no',
            stepNo: 1,
            prompt: 'Generate RSA Keys & Enable SSHv2',
            detail: 'Configure hostname, domain-name, and 2048-bit RSA key.',
            commands: [
              'ip domain-name corp.local',
              'crypto key generate rsa modulus 2048',
              'ip ssh version 2',
            ],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's20-f2-yes',
            stepNo: 2,
            prompt: 'Are VTY Lines Set to transport input ssh & Admin IP Permitted?',
            detail: 'Inspect line vty 0 4 and VTY access-class ACL.',
            commands: [
              'show running-config | section line vty',
              'show access-lists ADMIN_SSH',
            ],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's20-f3-no',
                  stepNo: 4,
                  prompt: 'Fix VTY Transport / Permit Admin Subnet',
                  detail: 'Enable transport input ssh & add admin subnet to ACL.',
                  commands: [
                    'transport input ssh',
                    '20 permit 10.10.99.0 0.0.0.255',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's20-f3-yes',
                  stepNo: 4,
                  prompt: 'Verify Local User & Active SSH Session',
                  detail: 'Confirm username/secret exists and check show ssh.',
                  commands: ['show ssh'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 21 (4 STEPS — Hidden title: NTP synchronization failure)
  // =========================================================================
  {
    id: 'scenario-21',
    number: 21,
    hiddenTitle: 'NTP synchronization failure',
    symptom:
      "Timestamps in the company's security logs are out of order and off by several hours across different office devices.",
    diagnosis:
      'Network devices are not synchronized via NTP because the router points to an incorrect/unreachable NTP server IP (or uses a misconfigured NTP source interface / missing authentication key) and lacks accurate timezone/timestamp logging.',
    fix: 'Configure the reachable NTP server IP (ntp server 10.0.50.123), bind a reachable source interface (ntp source Loopback0) with matching auth key if required, and enable service timestamps log datetime msec.',
    verify: 'show ntp status; show ntp associations; show clock detail.',
    nodes: [
      { id: 'r1', label: 'Branch Router', ip: 'Unsync · Stratum 16', kind: 'router', x: 115, y: 270 },
      { id: 'sw', label: 'Core Network', ip: 'UDP 123', kind: 'switch', x: 375, y: 225 },
      { id: 'ntp', label: 'NTP Server', ip: '10.0.50.123 · Stratum 1', kind: 'server', x: 640, y: 250 },
    ],
    links: [
      ['r1', 'sw'],
      ['sw', 'ntp'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check the router system clock and NTP synchronization status to confirm whether time is drifting.',
        overlayText:
          'Running show clock detail and show ntp status confirms the Branch Router clock is unsynchronized (Stratum 16).',
        commands: ['show clock detail', 'show ntp status'],
        sampleOutput:
          '*03:12:44.102 UTC Mon Mar 1 1993\nTime source is hardware calendar\nClock is unsynchronized, stratum 16, no reference clock',
        guidance:
          'Stratum 16 means the device has no valid NTP time source, causing Syslog entries and certificate timestamps to drift wildly.',
        badge: 'request',
        tagTitle: 'STRATUM 16',
        tagDetail: 'Clock Unsynchronized',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect configured NTP server associations to check reachability (reach value) and poll status.',
        overlayText:
          'Inspecting show ntp associations — reach is 0 against 10.0.50.199 (wrong IP) so UDP 123 polls fail!',
        commands: ['show ntp associations', 'show running-config | include ntp'],
        sampleOutput:
          '  address         ref clock       st   when   poll reach  delay  offset   disp\n ~10.0.50.199     .INIT.          16      -     64     0  0.000   0.000 15937.\n! Running-config: ntp server 10.0.50.199 (Typo — real server is 10.0.50.123)',
        guidance:
          'A "reach" value of 0 and ref clock ".INIT." means no NTP replies have been received. Also check if ntp source or ntp authentication-key mismatches are blocking responses.',
        badge: 'dns',
        tagTitle: 'REACH = 0',
        tagDetail: 'Wrong NTP IP .199',
        fromNodeId: 'r1',
        toNodeId: 'ntp',
        pathNodeIds: ['r1', 'sw', 'ntp'],
      },
      {
        no: 3,
        instruction:
          'Fix the NTP server IP, set a reachable source interface, and standardize Syslog timestamps across devices.',
        overlayText:
          'Pointing Branch Router to NTP Server 10.0.50.123 over UDP 123 and enabling millisecond log timestamps.',
        commands: [
          'no ntp server 10.0.50.199',
          'ntp server 10.0.50.123',
          'ntp source Loopback0',
          'service timestamps log datetime msec localtime show-timezone',
        ],
        sampleOutput:
          'Branch-R1(config)# ntp server 10.0.50.123\nBranch-R1(config)# service timestamps log datetime msec localtime show-timezone',
        guidance:
          'Always verify the router can ping 10.0.50.123 from its NTP source interface and that UDP port 123 is permitted by ACLs/firewalls.',
        badge: 'tcp',
        tagTitle: 'NTP CONFIGURED',
        tagDetail: 'Poll 10.0.50.123 :123',
        fromNodeId: 'r1',
        toNodeId: 'ntp',
        pathNodeIds: ['r1', 'sw', 'ntp'],
      },
      {
        no: 4,
        instruction:
          'Verify NTP synchronization (stratum < 16, asterisk * synced peer) and confirm accurate clock timestamps.',
        overlayText:
          'NTP Server 10.0.50.123 replies — Branch Router locks at Stratum 2 (* synced) and Syslog timestamps align.',
        commands: ['show ntp status', 'show ntp associations', 'show clock detail'],
        sampleOutput:
          'Clock is synchronized, stratum 2, reference is 10.0.50.123\n*~10.0.50.123     .GPS.            1     12     64   377  1.842  -0.214  0.941',
        guidance:
          'The leading asterisk (*) and reach 377 confirm reliable NTP sync so security logs correlate accurately across all devices.',
        badge: 'response',
        tagTitle: 'NTP SYNCED (*)',
        tagDetail: 'Stratum 2 · Reach 377',
        fromNodeId: 'ntp',
        toNodeId: 'r1',
        pathNodeIds: ['ntp', 'sw', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's21-f1',
      stepNo: 1,
      prompt: 'Does show ntp status Show Clock Synchronized?',
      detail: 'Inspect stratum level and reference clock.',
      commands: ['show ntp status', 'show clock detail'],
      branches: {
        yes: {
          label: 'YES',
          node: {
            id: 's21-f2-yes',
            stepNo: 3,
            prompt: 'Fix Timezone & Syslog Timestamp Format',
            detail: 'Align clock timezone & service timestamps across gear.',
            commands: ['service timestamps log datetime msec localtime'],
          },
        },
        no: {
          label: 'NO',
          node: {
            id: 's21-f2-no',
            stepNo: 2,
            prompt: 'Is NTP Server IP Reachable & Auth Key Matched?',
            detail: 'Check reach value (0 = unreachable) and UDP 123.',
            commands: ['show ntp associations', 'ping 10.0.50.123'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's21-f3-no',
                  stepNo: 3,
                  prompt: 'Fix NTP Server IP / Source / UDP 123',
                  detail: 'Point to valid server and reachable source interface.',
                  commands: [
                    'ntp server 10.0.50.123',
                    'ntp source Loopback0',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's21-f3-yes',
                  stepNo: 4,
                  prompt: 'Verify NTP Authentication Key & Stratum 2 Sync',
                  detail: 'Ensure trusted-key matches and reach climbs to 377.',
                  commands: ['show ntp associations', 'show ntp status'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 22 (5 STEPS — Hidden title: OSPF network type mismatch (Point-to-Point vs Broadcast))
  // =========================================================================
  {
    id: 'scenario-22',
    number: 22,
    hiddenTitle: 'OSPF network type mismatch (Point-to-Point vs Broadcast)',
    symptom:
      "IT added a new branch office to the network map, and the main system knows it exists, but traffic still won't go there.",
    diagnosis:
      'Core R1 Gi0/1 is configured as OSPF network type Point-to-Point while Branch R2 Gi0/1 uses Broadcast (both default to 10s/40s timers, so adjacency still reaches FULL and LSAs populate the LSDB!). Because Point-to-Point expects a Type-1 Router LSA while Broadcast advertises a Type-2 Network LSA (DR), SPF fails to install the branch route into the RIB.',
    fix: 'Align the OSPF network type on both ends of the link (configure ip ospf network point-to-point on Branch R2 Gi0/1 to match Core R1) so SPF calculates and installs the branch route cleanly.',
    verify: 'show ip ospf interface g0/1; show ip ospf neighbor; show ip route ospf.',
    nodes: [
      { id: 'core', label: 'Core R1', ip: 'Gi0/1 · Point-to-Point', kind: 'router', x: 120, y: 265 },
      { id: 'sw', label: 'WAN Transit', ip: '10.0.12.0/30', kind: 'switch', x: 375, y: 225 },
      { id: 'branch', label: 'Branch R2', ip: 'Gi0/1 · Broadcast!', kind: 'router', x: 635, y: 250 },
    ],
    links: [
      ['core', 'sw'],
      ['sw', 'branch'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify the branch subnet (172.16.40.0/24) is missing from the Core router\'s routing table, yet present in its OSPF LSDB.',
        overlayText:
          'Core R1 sees 172.16.40.0/24 inside show ip ospf database, yet refuses to install it into show ip route ospf!',
        commands: ['show ip route ospf', 'show ip ospf database'],
        sampleOutput:
          '! show ip route ospf: (172.16.40.0/24 is MISSING!)\n\n! show ip ospf database:\n  Router Link States (Area 0)\n  Link ID         ADV Router      Age   Seq#       Link count\n  2.2.2.2         2.2.2.2         142   0x80000004 2  (Contains 172.16.40.0/24)',
        guidance:
          'Whenever a route exists in the OSPF database (LSDB) but is absent from the routing table (RIB), check for an OSPF network type mismatch (or Area/MTU/DR discrepancy).',
        badge: 'dns',
        tagTitle: 'IN LSDB · NO RIB',
        tagDetail: 'Route Missing in RIB',
        fromNodeId: 'core',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect OSPF neighbor state on Core R1 — note whether adjacency reached FULL and check the DR/BDR column.',
        overlayText:
          'Core R1 shows FULL/  - (Point-to-Point, no DR) while Branch R2 shows FULL/DR — a classic network type mismatch!',
        commands: ['show ip ospf neighbor'],
        sampleOutput:
          '! On Core R1:\nNeighbor ID   Pri  State     Dead Time   Address     Interface\n2.2.2.2         0  FULL/  -  00:00:36    10.0.12.2   GigabitEthernet0/1\n\n! On Branch R2:\nNeighbor ID   Pri  State     Dead Time   Address     Interface\n1.1.1.1         1  FULL/DR   00:00:34    10.0.12.1   GigabitEthernet0/1',
        guidance:
          'Point-to-Point and Broadcast both use Hello 10s / Dead 40s, so neighbors reach FULL! Seeing "FULL/ -" on one side and "FULL/DR" on the other immediately exposes the mismatch.',
        badge: 'request',
        tagTitle: 'FULL/- VS FULL/DR',
        tagDetail: 'Neighbor Mismatch',
        fromNodeId: 'core',
        toNodeId: 'branch',
        pathNodeIds: ['core', 'sw', 'branch'],
      },
      {
        no: 3,
        instruction:
          'Compare the configured OSPF Network Type on Gi0/1 across both Core R1 and Branch R2.',
        overlayText:
          'show ip ospf interface g0/1 confirms Core R1 uses Network Type POINT_TO_POINT while Branch R2 uses BROADCAST.',
        commands: ['show ip ospf interface g0/1 | include Network Type|Area'],
        sampleOutput:
          '! Core R1:   Process ID 1, Router ID 1.1.1.1, Network Type POINT_TO_POINT, Cost: 1\n! Branch R2: Process ID 1, Router ID 2.2.2.2, Network Type BROADCAST, Cost: 1',
        guidance:
          'Because R2 expects a Type-2 Network LSA from a DR while R1 omits DR election on a Point-to-Point link, SPF cannot stitch the two sides of the topology graph together.',
        badge: 'request',
        tagTitle: 'NET TYPE SPLIT',
        tagDetail: 'P2P ≠ Broadcast',
        fromNodeId: 'branch',
        toNodeId: 'core',
        pathNodeIds: ['branch', 'sw', 'core'],
      },
      {
        no: 4,
        instruction:
          'Configure matching OSPF network type (ip ospf network point-to-point) on Branch R2 Gi0/1.',
        overlayText:
          'Setting Branch R2 Gi0/1 to ip ospf network point-to-point aligns both ends so SPF computes the path cleanly.',
        commands: [
          '! On Branch R2:',
          'interface g0/1',
          ' ip ospf network point-to-point',
        ],
        sampleOutput:
          '%OSPF-5-ADJCHG: Process 1, Nbr 1.1.1.1 on GigabitEthernet0/1 from LOADING to FULL, Loading Done',
        guidance:
          'Matching both ends as Point-to-Point skips unnecessary DR/BDR election on /30 transit links and aligns LSA generation.',
        badge: 'tcp',
        tagTitle: 'ALIGN P2P',
        tagDetail: 'Both Ends P2P',
        fromNodeId: 'branch',
        toNodeId: 'core',
        pathNodeIds: ['branch', 'sw', 'core'],
      },
      {
        no: 5,
        instruction:
          'Verify the branch subnet (172.16.40.0/24) is now installed in Core R1\'s routing table and reachable via ping.',
        overlayText:
          'SPF succeeds — Core R1 installs O 172.16.40.0/24 [110/2] via 10.0.12.2 and pings the branch office!',
        commands: ['show ip route ospf', 'ping 172.16.40.1'],
        sampleOutput:
          'O        172.16.40.0/24 [110/2] via 10.0.12.2, 00:00:14, GigabitEthernet0/1\nSuccess rate is 100 percent (5/5)',
        guidance:
          'The branch route now appears cleanly as an OSPF (O) route in the RIB with full end-to-end reachability.',
        badge: 'response',
        tagTitle: 'OSPF ROUTE UP',
        tagDetail: '172.16.40.0/24 in RIB',
        fromNodeId: 'core',
        toNodeId: 'branch',
        pathNodeIds: ['core', 'sw', 'branch'],
      },
    ],
    sequenceFlow: {
      id: 's22-f1',
      stepNo: 1,
      prompt: 'Is the Branch Subnet in the OSPF LSDB Yet Missing From RIB?',
      detail: 'Compare show ip ospf database against show ip route ospf.',
      commands: ['show ip ospf database', 'show ip route ospf'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's22-f2-no',
            stepNo: 2,
            prompt: 'Neighbor Adjacency or Passive Interface Issue',
            detail: 'Check Area match, timers, and passive-interface.',
            commands: ['show ip ospf neighbor', 'show ip protocols'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's22-f2-yes',
            stepNo: 3,
            prompt: 'Do Both Ends Match OSPF Network Type (P2P vs Broadcast)?',
            detail: 'Look for FULL/- on one side and FULL/DR on the peer.',
            commands: ['show ip ospf interface g0/1'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's22-f3-no',
                  stepNo: 4,
                  prompt: 'Align Both Sides to Point-to-Point',
                  detail: 'Match network type so SPF installs the route.',
                  commands: [
                    'interface g0/1 → ip ospf network point-to-point',
                    'show ip route ospf',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's22-f3-yes',
                  stepNo: 5,
                  prompt: 'Check Better AD Route or Distribute-List Filter',
                  detail: 'Verify no static route or inbound filter blocks RIB install.',
                  commands: ['show ip route 172.16.40.0'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 23 (4 STEPS — Hidden title: Voice VLAN & PoE port misconfiguration)
  // =========================================================================
  {
    id: 'scenario-23',
    number: 23,
    hiddenTitle: 'Voice VLAN & PoE port misconfiguration',
    symptom:
      "Desk phones won't turn on or connect to the phone system after being moved to a different wall jack and switch.",
    diagnosis:
      'The new switch access port (Fa0/12) has PoE disabled (power inline never) and is missing switchport voice vlan 150, preventing the IP phone from powering on over Ethernet or receiving tagged Voice VLAN DHCP/TFTP registration options.',
    fix: 'Enable PoE (power inline auto), assign the Voice VLAN (switchport voice vlan 150), and trust CoS QoS markings (mls qos trust cos) on the phone switchport.',
    verify: 'show power inline fa0/12; show interfaces fa0/12 switchport; show cdp neighbors.',
    nodes: [
      { id: 'phone', label: 'VoIP Desk Phone', ip: 'No Power / VLAN 150', kind: 'client', x: 110, y: 275 },
      { id: 'sw', label: 'New PoE Switch', ip: 'Fa0/12 · PoE Off', kind: 'switch', x: 375, y: 225 },
      { id: 'cucm', label: 'Call Manager', ip: '10.0.150.10 · VLAN 150', kind: 'server', x: 645, y: 250 },
    ],
    links: [
      ['phone', 'sw'],
      ['sw', 'cucm'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check Power over Ethernet (PoE) status and power budget on the new switch port feeding the desk phone.',
        overlayText:
          'Running show power inline on the new switch reveals Fa0/12 is administratively set to "off" (power inline never).',
        commands: ['show power inline fa0/12'],
        sampleOutput:
          'Interface Admin  Oper       Power   Device              Class Max\n                            (Watts)\n--------- ------ ---------- ------- ------------------- ----- ----\nFa0/12    off    off        0.0     n/a                 n/a   15.4',
        guidance:
          'Admin "off" means power inline never was configured on Fa0/12, cutting IEEE 802.3af/at PoE power to the desk phone.',
        badge: 'request',
        tagTitle: 'POE DISABLED',
        tagDetail: 'Fa0/12 Admin: off',
        fromNodeId: 'sw',
        toNodeId: 'phone',
      },
      {
        no: 2,
        instruction:
          'Inspect the access and voice VLAN assignment on Fa0/12 via show interfaces switchport.',
        overlayText:
          'Inspecting Fa0/12 switchport details — Data VLAN 10 is assigned, but Voice VLAN is set to "none"!',
        commands: ['show interfaces fa0/12 switchport'],
        sampleOutput:
          'Operational Mode: static access\nAccess Mode VLAN: 10 (Data)\nVoice VLAN: none   ! <-- Missing Voice VLAN 150!',
        guidance:
          'Without switchport voice vlan 150, even a powered phone falls into Data VLAN 10 and never receives DHCP Option 150 pointing to the Call Manager.',
        badge: 'dns',
        tagTitle: 'NO VOICE VLAN',
        tagDetail: 'Voice VLAN: none',
        fromNodeId: 'phone',
        toNodeId: 'sw',
      },
      {
        no: 3,
        instruction:
          'Enable PoE (power inline auto), configure switchport voice vlan 150, and enable QoS CoS trust on Fa0/12.',
        overlayText:
          'Enabling power inline auto and switchport voice vlan 150 powers the phone and places voice frames in VLAN 150.',
        commands: [
          'interface fa0/12',
          ' power inline auto',
          ' switchport mode access',
          ' switchport access vlan 10',
          ' switchport voice vlan 150',
          ' mls qos trust cos',
        ],
        sampleOutput:
          '%ILPOWER-7-DETECT: Interface Fa0/12: Power Device detected: IEEE PD\n%ILPOWER-5-POWER_GRANTED: Interface Fa0/12: Power granted (7.0 Watts)',
        guidance:
          'The switch detects the IEEE PoE phone, grants 7.0W, and negotiates Voice VLAN 150 over CDP/LLDP-MED while keeping attached PCs in Data VLAN 10.',
        badge: 'tcp',
        tagTitle: 'POE + VLAN 150',
        tagDetail: '7.0W Granted · VoIP OK',
        fromNodeId: 'sw',
        toNodeId: 'phone',
      },
      {
        no: 4,
        instruction:
          'Verify PoE draw, CDP/LLDP phone discovery, and registration with the Call Manager.',
        overlayText:
          'VoIP Desk Phone powers on, joins Voice VLAN 150, and registers cleanly with Call Manager 10.0.150.10.',
        commands: ['show power inline fa0/12', 'show cdp neighbors'],
        sampleOutput:
          'Fa0/12    auto   on         7.0     IP Phone 8841       2     15.4\nSEP001BD5...  Fas 0/12   154   H P M  IP Phone 8841  Port 1',
        guidance:
          'Fa0/12 shows PoE "on" (7.0W) and CDP identifies the registered Cisco IP Phone on Voice VLAN 150.',
        badge: 'response',
        tagTitle: 'PHONE ONLINE',
        tagDetail: 'Registered · VLAN 150',
        fromNodeId: 'phone',
        toNodeId: 'cucm',
        pathNodeIds: ['phone', 'sw', 'cucm'],
      },
    ],
    sequenceFlow: {
      id: 's23-f1',
      stepNo: 1,
      prompt: 'Is Switch Port Delivering PoE Power (Admin: auto, Oper: on)?',
      detail: 'Verify inline power status and switch PoE wattage budget.',
      commands: ['show power inline fa0/12'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's23-f2-no',
            stepNo: 3,
            prompt: 'Enable PoE on Port',
            detail: 'Remove power inline never and check PoE budget.',
            commands: ['interface fa0/12 → power inline auto'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's23-f2-yes',
            stepNo: 2,
            prompt: 'Is switchport voice vlan 150 Assigned & CDP/LLDP Active?',
            detail: 'Verify Voice VLAN and Option 150 reachability.',
            commands: ['show interfaces fa0/12 switchport'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's23-f3-no',
                  stepNo: 3,
                  prompt: 'Assign Voice VLAN 150 & Trust CoS',
                  detail: 'Allow phone to join Voice VLAN & reach Call Manager.',
                  commands: [
                    'switchport voice vlan 150',
                    'mls qos trust cos',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's23-f3-yes',
                  stepNo: 4,
                  prompt: 'Verify Phone Discovery & Call Manager Registration',
                  detail: 'Check CDP neighbors and DHCP Option 150.',
                  commands: ['show cdp neighbors', 'show power inline fa0/12'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 24 (5 STEPS — Hidden title: Static NAT interface / outside ACL misconfiguration)
  // =========================================================================
  {
    id: 'scenario-24',
    number: 24,
    hiddenTitle: 'Static NAT interface / outside ACL misconfiguration',
    symptom:
      "IT set up a public address for the company's new website, but customers outside the office still can't open the secure page.",
    diagnosis:
      'Although the static NAT port-forwarding rule exists, external HTTPS traffic fails because the WAN interface (G0/1) is missing ip nat outside and the inbound outside ACL (OUTSIDE_IN) does not permit TCP port 443 to the public Inside Global IP (203.0.113.50).',
    fix: 'Apply ip nat outside on WAN interface G0/1 (and ip nat inside on LAN G0/0) and add permit tcp any host 203.0.113.50 eq 443 to OUTSIDE_IN.',
    verify: 'show ip nat statistics; show access-lists OUTSIDE_IN; show ip nat translations.',
    nodes: [
      { id: 'ext', label: 'External User', ip: '198.51.100.22', kind: 'client', x: 105, y: 275 },
      { id: 'isp', label: 'Internet WAN', ip: 'TCP 443 → .50', kind: 'cloud', x: 300, y: 215 },
      { id: 'r1', label: 'Edge Router', ip: 'G0/1 Out · G0/0 In', kind: 'router', x: 490, y: 230 },
      { id: 'web', label: 'Internal Web', ip: '192.168.10.50 :443', kind: 'server', x: 670, y: 265 },
    ],
    links: [
      ['ext', 'isp'],
      ['isp', 'r1'],
      ['r1', 'web'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify the static NAT / port-forwarding configuration line on the edge router for typos in IP or port.',
        overlayText:
          'Checking Edge Router static NAT statement — TCP 443 maps public 203.0.113.50 to internal 192.168.10.50.',
        commands: ['show running-config | include ip nat'],
        sampleOutput:
          'ip nat inside source static tcp 192.168.10.50 443 203.0.113.50 443 extendable',
        guidance:
          'The static NAT mapping itself is syntactically correct (Inside Local 192.168.10.50:443 ↔ Inside Global 203.0.113.50:443). Next check interface NAT roles.',
        badge: 'dns',
        tagTitle: 'STATIC NAT RULE',
        tagDetail: '203.0.113.50:443 OK',
        fromNodeId: 'r1',
        toNodeId: 'web',
      },
      {
        no: 2,
        instruction:
          'Inspect show ip nat statistics to confirm both Inside and Outside interfaces are properly assigned.',
        overlayText:
          'show ip nat statistics shows Outside interfaces: (none) — G0/1 is missing ip nat outside so NAT never triggers!',
        commands: ['show ip nat statistics'],
        sampleOutput:
          'Total active translations: 1 (1 static, 0 dynamic; 1 extended)\nOutside interfaces: (none!)   ! <-- Missing ip nat outside on G0/1!\nInside interfaces:\n  GigabitEthernet0/0\nHits: 0  Misses: 18',
        guidance:
          'Zero NAT hits and an empty "Outside interfaces" list confirm ip nat outside was never applied to the WAN interface G0/1.',
        badge: 'request',
        tagTitle: 'NO NAT OUTSIDE',
        tagDetail: 'G0/1 Missing Role',
        fromNodeId: 'isp',
        toNodeId: 'r1',
      },
      {
        no: 3,
        instruction:
          'Check whether an inbound WAN firewall ACL on G0/1 is blocking external TCP 443 traffic before NAT runs.',
        overlayText:
          'Inspecting OUTSIDE_IN on G0/1 — remember inbound WAN ACLs are evaluated against the Inside Global IP BEFORE NAT!',
        commands: [
          'show ip interface g0/1 | include access list',
          'show access-lists OUTSIDE_IN',
        ],
        sampleOutput:
          'Inbound access list is OUTSIDE_IN\nExtended IP access list OUTSIDE_IN\n    10 permit tcp any host 203.0.113.50 eq 80\n    20 deny ip any any log (32 matches)   ! <-- Port 443 is blocked!',
        guidance:
          'Inbound outside-to-inside packets are checked against OUTSIDE_IN BEFORE NAT translates the destination IP — so OUTSIDE_IN must permit TCP 443 to public IP 203.0.113.50.',
        badge: 'request',
        tagTitle: 'WAN ACL DROP',
        tagDetail: 'TCP 443 Denied on G0/1',
        fromNodeId: 'ext',
        toNodeId: 'r1',
        pathNodeIds: ['ext', 'isp', 'r1'],
      },
      {
        no: 4,
        instruction:
          'Apply ip nat outside on G0/1 and permit TCP port 443 to 203.0.113.50 in OUTSIDE_IN.',
        overlayText:
          'Applying ip nat outside on G0/1 and permitting TCP 443 to 203.0.113.50 so external HTTPS reaches NAT.',
        commands: [
          'interface g0/1',
          ' ip nat outside',
          'ip access-list extended OUTSIDE_IN',
          ' 15 permit tcp any host 203.0.113.50 eq 443',
        ],
        sampleOutput:
          'Outside interfaces: GigabitEthernet0/1\n15 permit tcp any host 203.0.113.50 eq 443',
        guidance:
          'G0/1 now participates in outside-to-inside NAT translation and OUTSIDE_IN allows inbound HTTPS to the public VIP.',
        badge: 'tcp',
        tagTitle: 'NAT + ACL FIX',
        tagDetail: 'G0/1 Out + TCP 443',
        fromNodeId: 'r1',
        toNodeId: 'web',
      },
      {
        no: 5,
        instruction:
          'Verify active HTTPS translations and incrementing NAT hits when external users connect on port 443.',
        overlayText:
          'External HTTPS requests to 203.0.113.50:443 translate cleanly to 192.168.10.50:443 and return responses!',
        commands: ['show ip nat translations', 'show ip nat statistics'],
        sampleOutput:
          'Pro Inside global         Inside local          Outside local         Outside global\ntcp 203.0.113.50:443      192.168.10.50:443     198.51.100.22:53210   198.51.100.22:53210\nHits: 24  Misses: 0',
        guidance:
          'Active TCP 443 translation rows and rising NAT Hits confirm external users can reach the internal web server.',
        badge: 'response',
        tagTitle: 'HTTPS 443 LIVE',
        tagDetail: 'Static NAT Hits OK',
        fromNodeId: 'ext',
        toNodeId: 'web',
        pathNodeIds: ['ext', 'isp', 'r1', 'web'],
      },
    ],
    sequenceFlow: {
      id: 's24-f1',
      stepNo: 2,
      prompt: 'Are ip nat inside (LAN) & ip nat outside (WAN) Both Configured?',
      detail: 'Check show ip nat statistics interface lists.',
      commands: ['show ip nat statistics'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's24-f2-no',
            stepNo: 4,
            prompt: 'Apply Missing NAT Interface Role',
            detail: 'Set ip nat inside on G0/0 and ip nat outside on G0/1.',
            commands: ['interface g0/1 → ip nat outside'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's24-f2-yes',
            stepNo: 3,
            prompt: 'Does Inbound WAN ACL Permit TCP 443 to Public IP (203.0.113.50)?',
            detail: 'WAN inbound ACL matches Inside Global IP before NAT.',
            commands: ['show access-lists OUTSIDE_IN'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's24-f3-no',
                  stepNo: 4,
                  prompt: 'Permit TCP 443 on OUTSIDE_IN',
                  detail: 'Add permit rule above final deny and re-test.',
                  commands: ['15 permit tcp any host 203.0.113.50 eq 443'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's24-f3-yes',
                  stepNo: 5,
                  prompt: 'Verify Live Translations & Server Gateway',
                  detail: 'Confirm server points back to R1 and hits rise.',
                  commands: ['show ip nat translations'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 25 (4 STEPS — Hidden title: Floating static route AD / next-hop misconfiguration)
  // =========================================================================
  {
    id: 'scenario-25',
    number: 25,
    hiddenTitle: 'Floating static route AD / next-hop misconfiguration',
    symptom:
      'The main internet path went down, and the backup path that was supposed to kick in automatically never took over.',
    diagnosis:
      'The floating static backup route was configured with an invalid Administrative Distance or points to a next-hop IP (10.0.23.2) whose backup interface/next-hop is unreachable or shadowed by a wrong AD/summary route, preventing IOS from installing the backup route into the RIB when OSPF (AD 110) withdraws.',
    fix: 'Verify the backup next-hop is reachable over the backup WAN link and configure the floating static route with an Administrative Distance strictly higher than OSPF (e.g., ip route 10.50.0.0 255.255.255.0 10.0.23.2 130).',
    verify: 'show ip route 10.50.0.0; show running-config | include ip route; ping 10.50.0.10.',
    nodes: [
      { id: 'hq', label: 'HQ Router', ip: 'OSPF AD 110 · Backup', kind: 'router', x: 115, y: 270 },
      { id: 'pri', label: 'Primary Link', ip: '10.0.12.2 · DOWN', kind: 'cloud', x: 375, y: 145 },
      { id: 'bak', label: 'Backup Link', ip: '10.0.23.2 · AD 130', kind: 'cloud', x: 375, y: 300 },
      { id: 'br', label: 'Branch 10.50.0/24', ip: '10.50.0.10', kind: 'server', x: 645, y: 240 },
    ],
    links: [
      ['hq', 'pri'],
      ['pri', 'br'],
      ['hq', 'bak'],
      ['bak', 'br'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check the routing table after the primary dynamic route drops to confirm whether the floating static route installed.',
        overlayText:
          'Primary OSPF route (AD 110) withdrew when Primary Link failed, yet 10.50.0.0/24 is NOT in the RIB!',
        commands: ['show ip route 10.50.0.0', 'show ip route static'],
        sampleOutput:
          '% Subnet not in table\n! Primary OSPF route [110/2] vanished, and floating static backup did NOT appear!',
        guidance:
          'A floating static route only enters the RIB if its configured next-hop IP is currently reachable (via an UP/UP connected interface or valid recursive route).',
        badge: 'request',
        tagTitle: 'NO FAILOVER',
        tagDetail: 'Backup Missing in RIB',
        fromNodeId: 'hq',
        toNodeId: 'pri',
      },
      {
        no: 2,
        instruction:
          'Inspect the configured floating static route syntax, Administrative Distance, and backup interface/next-hop reachability.',
        overlayText:
          'Checking running-config reveals a mistyped backup next-hop (10.0.23.22 instead of 10.0.23.2) and wrong AD!',
        commands: [
          'show running-config | include ip route',
          'show ip interface brief',
          'ping 10.0.23.2',
        ],
        sampleOutput:
          'ip route 10.50.0.0 255.255.255.0 10.0.23.22 110  ! <-- Wrong AD (110=OSPF!) & wrong next-hop .22!\nGigabitEthernet0/2  10.0.23.1  YES manual  up  up\n! Ping to real backup peer 10.0.23.2 succeeds (5/5)',
        guidance:
          'Two issues found: (1) AD 110 ties OSPF instead of floating higher (use AD 130 > 110), and (2) mistyped next-hop 10.0.23.22 (or a down backup link) prevents route installation.',
        badge: 'dns',
        tagTitle: 'AD / HOP FAULT',
        tagDetail: 'AD 110 & Wrong Hop',
        fromNodeId: 'hq',
        toNodeId: 'bak',
      },
      {
        no: 3,
        instruction:
          'Remove the invalid static route and configure the floating static route with AD 130 (> OSPF 110) and reachable backup next-hop 10.0.23.2.',
        overlayText:
          'Installing ip route 10.50.0.0 255.255.255.0 10.0.23.2 130 so it stays standby behind OSPF (110) and activates on failure.',
        commands: [
          'no ip route 10.50.0.0 255.255.255.0 10.0.23.22 110',
          'ip route 10.50.0.0 255.255.255.0 10.0.23.2 130',
        ],
        sampleOutput:
          'HQ-R1(config)# ip route 10.50.0.0 255.255.255.0 10.0.23.2 130',
        guidance:
          'Because 130 > 110 (OSPF), the static route stays hidden while OSPF is healthy and automatically floats into the RIB whenever OSPF withdraws.',
        badge: 'tcp',
        tagTitle: 'SET AD 130',
        tagDetail: 'Backup Hop 10.0.23.2',
        fromNodeId: 'hq',
        toNodeId: 'bak',
      },
      {
        no: 4,
        instruction:
          'Verify the floating static route [130/0] installs immediately when Primary Link is down and traffic reaches 10.50.0.10.',
        overlayText:
          'With Primary Link down, S 10.50.0.0/24 [130/0] via 10.0.23.2 takes over immediately and reaches Branch 10.50.0.10!',
        commands: ['show ip route 10.50.0.0', 'ping 10.50.0.10'],
        sampleOutput:
          'S        10.50.0.0/24 [130/0] via 10.0.23.2, GigabitEthernet0/2\nSuccess rate is 100 percent (5/5)',
        guidance:
          'The backup static route [130/0] now takes over automatically during primary outages and yields cleanly back to OSPF [110/2] once the primary link recovers.',
        badge: 'response',
        tagTitle: 'BACKUP ACTIVE',
        tagDetail: 'S [130/0] via 10.0.23.2',
        fromNodeId: 'hq',
        toNodeId: 'br',
        pathNodeIds: ['hq', 'bak', 'br'],
      },
    ],
    sequenceFlow: {
      id: 's25-f1',
      stepNo: 1,
      prompt: 'Does Floating Static Route Appear in RIB When Primary Drops?',
      detail: 'Inspect show ip route 10.50.0.0 during failover.',
      commands: ['show ip route 10.50.0.0', 'show ip route static'],
      branches: {
        yes: {
          label: 'YES',
          node: {
            id: 's25-f2-yes',
            stepNo: 4,
            prompt: 'Check Return Route on Branch Router',
            detail: 'Confirm remote branch also fails over its return path.',
            commands: ['ping 10.50.0.10', 'traceroute 10.50.0.10'],
          },
        },
        no: {
          label: 'NO',
          node: {
            id: 's25-f2-no',
            stepNo: 2,
            prompt: 'Is Backup AD > Primary AD (e.g. 130 > 110) & Next-Hop Reachable?',
            detail: 'Verify static route AD and ping backup next-hop.',
            commands: [
              'show running-config | include ip route',
              'ping 10.0.23.2',
            ],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's25-f3-no',
                  stepNo: 3,
                  prompt: 'Fix Floating Static AD (130) & Valid Next-Hop',
                  detail: 'Replace bad entry and verify failover to [130/0].',
                  commands: [
                    'ip route 10.50.0.0 255.255.255.0 10.0.23.2 130',
                    'show ip route 10.50.0.0',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's25-f3-yes',
                  stepNo: 4,
                  prompt: 'Verify Primary Route Actually Withdrew (IP SLA)',
                  detail: 'If primary exit stayed up, add IP SLA object tracking.',
                  commands: ['show ip route 10.50.0.0'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 26 (4 STEPS — Hidden title: Internal DNS A-record / domain-suffix mismatch)
  // =========================================================================
  {
    id: 'scenario-26',
    number: 26,
    hiddenTitle: 'Internal DNS A-record / domain-suffix mismatch',
    symptom:
      "Staff can open a company app by typing its number address and can browse normal websites, but the app's friendly name won't load.",
    diagnosis:
      'External resolution works because public queries forward cleanly, while internal hostname lookups fail because the internal DNS zone holds a stale A-record pointing intranet.corp.local to a retired server IP (10.20.5.14 instead of 10.20.5.40) and/or the DHCP scope lacks domain-name corp.local for short-hostname lookups.',
    fix: 'Update the internal DNS A-record (or IOS DNS host entry) for intranet.corp.local to 10.20.5.40, configure domain-name corp.local in the DHCP pool, and flush the client DNS cache (ipconfig /flushdns).',
    verify: 'nslookup intranet.corp.local; show hosts; ipconfig /flushdns && ping intranet.corp.local.',
    nodes: [
      { id: 'pc', label: 'Employee PC', ip: '192.168.10.30', kind: 'client', x: 105, y: 275 },
      { id: 'r1', label: 'Core Router', ip: '192.168.10.1', kind: 'router', x: 305, y: 230 },
      { id: 'dns', label: 'Internal DNS', ip: '10.0.50.53', kind: 'dns', x: 545, y: 120 },
      { id: 'app', label: 'Intranet App', ip: '10.20.5.40', kind: 'server', x: 655, y: 270 },
    ],
    links: [
      ['pc', 'r1'],
      ['r1', 'dns'],
      ['r1', 'app'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify direct IP reachability to the internal server (10.20.5.40) and confirm external domains resolve normally.',
        overlayText:
          'Employee PC pings 10.20.5.40 directly and resolves public domains, isolating the issue to the internal hostname record.',
        commands: ['ping 10.20.5.40', 'nslookup example.com'],
        sampleOutput:
          'Reply from 10.20.5.40: bytes=32 time=2ms TTL=63\n\nServer:  dns01.corp.local (10.0.50.53)\nName:    example.com\nAddress: 93.184.216.34',
        guidance:
          'Direct IP access to 10.20.5.40 works and the internal DNS server (10.0.50.53) is online and forwarding public queries — so the fault is specific to the internal zone record or DNS suffix.',
        badge: 'tcp',
        tagTitle: 'IP & EXT DNS OK',
        tagDetail: '10.20.5.40 Reachable',
        fromNodeId: 'pc',
        toNodeId: 'app',
        pathNodeIds: ['pc', 'r1', 'app'],
      },
      {
        no: 2,
        instruction:
          'Query the internal DNS server for the application FQDN and short hostname to inspect the returned A-record and search suffix.',
        overlayText:
          'Querying 10.0.50.53 for intranet.corp.local returns stale IP 10.20.5.14, and DHCP clients lack domain-name corp.local!',
        commands: ['nslookup intranet.corp.local 10.0.50.53', 'ipconfig /all'],
        sampleOutput:
          'Server:  dns01.corp.local\nAddress: 10.0.50.53\n\nName:    intranet.corp.local\nAddress: 10.20.5.14   ! <-- Stale A-record (real server is 10.20.5.40!)\nConnection-specific DNS Suffix  . : (blank)',
        guidance:
          'Two issues appear: (1) the A-record still points to old IP 10.20.5.14 after a server migration, and (2) blank DNS suffix prevents short names like "http://intranet" from appending corp.local.',
        badge: 'request',
        tagTitle: 'STALE A-RECORD',
        tagDetail: 'Returns .14 Not .40',
        fromNodeId: 'pc',
        toNodeId: 'dns',
        pathNodeIds: ['pc', 'r1', 'dns'],
      },
      {
        no: 3,
        instruction:
          'Update the internal DNS A-record to 10.20.5.40 and add domain-name corp.local to the router DHCP pool.',
        overlayText:
          'Correcting the A-record on Internal DNS (10.20.5.40) and adding domain-name corp.local to the DHCP scope.',
        commands: [
          '! Update DNS zone record / IOS DNS table:',
          'ip host intranet.corp.local 10.20.5.40',
          'ip dhcp pool LAN_VLAN10',
          ' domain-name corp.local',
        ],
        sampleOutput:
          'Core-R1(config)# ip host intranet.corp.local 10.20.5.40\nCore-R1(dhcp-config)# domain-name corp.local',
        guidance:
          'Updating the authoritative A-record fixes FQDN lookups while DHCP Option 15 (domain-name) lets users type short hostnames cleanly.',
        badge: 'dns',
        tagTitle: 'UPDATE RECORD',
        tagDetail: 'intranet → 10.20.5.40',
        fromNodeId: 'r1',
        toNodeId: 'dns',
      },
      {
        no: 4,
        instruction:
          'Flush the workstation DNS resolver cache, renew DHCP options, and verify hostname access.',
        overlayText:
          'After flushing cached negative/stale entries, Employee PC resolves intranet.corp.local to 10.20.5.40 and connects.',
        commands: ['ipconfig /flushdns', 'ipconfig /renew', 'ping intranet'],
        sampleOutput:
          'Successfully flushed the DNS Resolver Cache.\nPinging intranet.corp.local [10.20.5.40] with 32 bytes of data:\nReply from 10.20.5.40: bytes=32 time=2ms TTL=63',
        guidance:
          'Always flush the local DNS cache after changing an A-record so clients do not wait for the old TTL to expire.',
        badge: 'response',
        tagTitle: 'HOSTNAME OK',
        tagDetail: 'intranet → 10.20.5.40',
        fromNodeId: 'pc',
        toNodeId: 'app',
        pathNodeIds: ['pc', 'r1', 'app'],
      },
    ],
    sequenceFlow: {
      id: 's26-f1',
      stepNo: 1,
      prompt: 'Can Host Reach Server IP (10.20.5.40) & Resolve Public Domains?',
      detail: 'Confirm L3 routing and DNS server reachability first.',
      commands: ['ping 10.20.5.40', 'nslookup example.com'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's26-f2-no',
            stepNo: 1,
            prompt: 'Troubleshoot Routing or DNS Server Outage',
            detail: 'Check IP route to server or UDP 53 reachability.',
            commands: ['tracert 10.20.5.40'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's26-f2-yes',
            stepNo: 2,
            prompt: 'Does nslookup Return the Correct A-Record (10.20.5.40)?',
            detail: 'Check authoritative internal zone record & DNS suffix.',
            commands: ['nslookup intranet.corp.local 10.0.50.53'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's26-f3-no',
                  stepNo: 3,
                  prompt: 'Fix Internal A-Record & DHCP domain-name',
                  detail: 'Update record to 10.20.5.40 and flush client cache.',
                  commands: [
                    'ip host intranet.corp.local 10.20.5.40',
                    'ipconfig /flushdns && ping intranet',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's26-f3-yes',
                  stepNo: 4,
                  prompt: 'Flush Stale Local Cache / Hosts File',
                  detail: 'Clear client resolver cache and check local hosts file.',
                  commands: ['ipconfig /flushdns'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 27 (4 STEPS — Hidden title: Asymmetric routing stateful firewall drop)
  // =========================================================================
  {
    id: 'scenario-27',
    number: 27,
    hiddenTitle: 'Asymmetric routing stateful firewall drop',
    symptom:
      'Connections between two branch offices start working for a second and then freeze up or drop, while quick test messages only work sometimes.',
    diagnosis:
      'Outbound TCP SYN packets from Branch A travel via Primary Firewall R1, but Branch B sends return SYN-ACK packets back through Secondary Router R2 (higher OSPF cost mismatch). Because R2/Firewall never saw the initial TCP SYN in its stateful session table, it drops out-of-state TCP packets.',
    fix: 'Align OSPF interface costs (ip ospf cost 10 on primary transit, ip ospf cost 100 on backup transit on BOTH sides) so forward and return traffic traverse the exact same symmetric path.',
    verify: 'traceroute <branch-b-ip>; show ip ospf interface; show ip route ospf.',
    nodes: [
      { id: 'ba', label: 'Branch A Host', ip: '10.10.1.20', kind: 'client', x: 105, y: 270 },
      { id: 'fw1', label: 'Primary FW-R1', ip: 'Stateful Inspect', kind: 'router', x: 375, y: 140 },
      { id: 'r2', label: 'Secondary R2', ip: 'Backup WAN Path', kind: 'router', x: 375, y: 300 },
      { id: 'bb', label: 'Branch B Server', ip: '10.20.1.50', kind: 'server', x: 650, y: 245 },
    ],
    links: [
      ['ba', 'fw1'],
      ['fw1', 'bb'],
      ['ba', 'r2'],
      ['r2', 'bb'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Run traceroute from Branch A to Branch B, then run traceroute in reverse from Branch B to Branch A.',
        overlayText:
          'Forward traffic exits via Primary FW-R1 (10.0.1.1), while return traffic comes back via Secondary R2 (10.0.2.2)!',
        commands: [
          '! From Branch A: traceroute 10.20.1.50',
          '! From Branch B: traceroute 10.10.1.20',
        ],
        sampleOutput:
          '! Branch A -> B:  1  10.0.1.1 (FW-R1)   2  10.20.1.50\n! Branch B -> A:  1  10.0.2.2 (Sec-R2)  2  10.10.1.20  ! <-- Asymmetric path!',
        guidance:
          'Asymmetric routing is harmless on stateless routers, but breaks TCP whenever a stateful firewall or ZBFW sits on only one leg of the path.',
        badge: 'request',
        tagTitle: 'ASYMMETRIC PATH',
        tagDetail: 'Fwd FW-R1 ≠ Ret R2',
        fromNodeId: 'bb',
        toNodeId: 'ba',
        pathNodeIds: ['bb', 'r2', 'ba'],
      },
      {
        no: 2,
        instruction:
          'Check stateful inspection drop logs on the firewall/router to confirm out-of-state TCP resets or drops.',
        overlayText:
          'Stateful inspection drops TCP ACK/DATA packets because FW-R1 saw SYN without SYN-ACK.',
        commands: ['show logging | include Invalid|DROP|SESSION'],
        sampleOutput:
          '%FW-6-DROP_PKT: Dropping tcp session 10.10.1.20:52411 -> 10.20.1.50:443 due to Half-Open / Asymmetric Invalid ACK',
        guidance:
          'Because FW-R1 saw the outbound SYN but never saw the return SYN-ACK (which bypassed it via R2), FW-R1 tears down the half-open TCP session.',
        badge: 'dns',
        tagTitle: 'STATEFUL DROP',
        tagDetail: 'Half-Open TCP Dropped',
        fromNodeId: 'ba',
        toNodeId: 'fw1',
      },
      {
        no: 3,
        instruction:
          'Compare OSPF interface costs on both ends of the Primary and Secondary WAN links.',
        overlayText:
          'Branch B left Secondary R2 link at OSPF cost 1 while Primary FW-R1 link had cost 10, pulling return traffic onto R2.',
        commands: ['show ip ospf interface brief', 'show ip route 10.10.1.0'],
        sampleOutput:
          '! Branch B Routing Table:\nInterface    PID   Area   IP Address/Mask    Cost  State\nGi0/1 (FW1)  1     0      10.0.1.2/30        10    P2P\nGi0/2 (R2)   1     0      10.0.2.1/30        1     P2P   ! <-- Lower cost pulls return path!',
        guidance:
          'Branch A prefers FW-R1 (cost 10 vs 100), while Branch B prefers R2 (cost 1 vs 10). OSPF metrics must be tuned symmetrically on both ends.',
        badge: 'tcp',
        tagTitle: 'COST MISMATCH',
        tagDetail: 'Branch B Cost 1 on R2',
        fromNodeId: 'bb',
        toNodeId: 'r2',
      },
      {
        no: 4,
        instruction:
          'Raise the OSPF cost on Branch B\'s backup link (ip ospf cost 100) so both forward and return paths traverse FW-R1.',
        overlayText:
          'Both directions now route symmetrically through Primary FW-R1 — TCP 3-way handshakes and sessions stay rock solid.',
        commands: [
          '! On Branch B Backup Interface Gi0/2:',
          'interface g0/2',
          ' ip ospf cost 100',
          'traceroute 10.10.1.20',
        ],
        sampleOutput:
          '! Branch B -> A:  1  10.0.1.1 (FW-R1)   2  10.10.1.20  (Symmetric!)\nTCP 443 Session State: ESTABLISHED',
        guidance:
          'Forward and return traffic now share the primary firewall path symmetrically while keeping R2 (cost 100) ready as an automatic failover path.',
        badge: 'response',
        tagTitle: 'SYMMETRIC PATH',
        tagDetail: 'TCP Sessions Stable',
        fromNodeId: 'ba',
        toNodeId: 'bb',
        pathNodeIds: ['ba', 'fw1', 'bb'],
      },
    ],
    sequenceFlow: {
      id: 's27-f1',
      stepNo: 1,
      prompt: 'Do Forward & Reverse Traceroutes Take the Same Hop Path?',
      detail: 'Compare traceroute A→B against B→A.',
      commands: ['traceroute 10.20.1.50', 'traceroute 10.10.1.20'],
      branches: {
        yes: {
          label: 'YES',
          node: {
            id: 's27-f2-yes',
            stepNo: 2,
            prompt: 'Check TCP MSS / PMTUD Blackhole',
            detail: 'Test df-bit ping and ip tcp adjust-mss 1360.',
            commands: ['ping 10.20.1.50 size 1472 df-bit'],
          },
        },
        no: {
          label: 'NO (Asymmetric)',
          node: {
            id: 's27-f2-no',
            stepNo: 2,
            prompt: 'Is Stateful Firewall Dropping Half-Open Return Packets?',
            detail: 'Inspect firewall logs and OSPF link costs on both sides.',
            commands: [
              'show logging | include DROP',
              'show ip ospf interface brief',
            ],
            next: {
              id: 's27-f3-fix',
              stepNo: 4,
              prompt: 'Align Symmetric OSPF Costs on Backup Link',
              detail: 'Set ip ospf cost 100 on both ends of backup path.',
              commands: ['interface g0/2 → ip ospf cost 100'],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 28 (5 STEPS — Hidden title: DHCP Snooping untrusted uplink)
  // =========================================================================
  {
    id: 'scenario-28',
    number: 28,
    hiddenTitle: 'DHCP Snooping untrusted uplink',
    symptom:
      'Right after IT tightened security on a floor switch, computers plugged into it stopped getting network addresses.',
    diagnosis:
      'When ip dhcp snooping was enabled on VLAN 10, every switchport defaulted to untrusted. Because the uplink port (Gi0/1) toward the legitimate DHCP server/router was left untrusted (and/or Option 82 insertion lacked giaddr), the switch drops all incoming DHCP Offer and ACK packets from the server.',
    fix: 'Configure ip dhcp snooping trust on the legitimate uplink trunk/router port (Gi0/1) only, leaving all end-host access ports untrusted (and run no ip dhcp snooping information option if the IOS DHCP server drops zero-giaddr Option 82 packets).',
    verify: 'show ip dhcp snooping; show ip dhcp snooping binding; ipconfig /renew.',
    nodes: [
      { id: 'pc', label: 'VLAN 10 Client', ip: '0.0.0.0 → APIPA', kind: 'client', x: 105, y: 275 },
      { id: 'sw', label: 'Hardened SW1', ip: 'Gi0/1 Untrusted!', kind: 'switch', x: 375, y: 225 },
      { id: 'dhcp', label: 'DHCP Router', ip: '192.168.10.1', kind: 'router', x: 640, y: 250 },
    ],
    links: [
      ['pc', 'sw'],
      ['sw', 'dhcp'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Attempt ipconfig /renew on a VLAN 10 host and check switch logs for dropped server DHCP responses.',
        overlayText:
          'Client sends DHCP Discover, DHCP Router replies with DHCP Offer, and Hardened SW1 drops the Offer at Gi0/1!',
        commands: ['ipconfig /renew', 'show logging | include DHCP_SNOOPING'],
        sampleOutput:
          '%DHCP_SNOOPING-5-DHCP_SNOOPING_UNTRUSTED_PORT: DHCP_SNOOPING drop message on untrusted port GigabitEthernet0/1, message type: DHCPOFFER',
        guidance:
          'DHCP Snooping blocks server-to-client messages (DHCPOFFER, DHCPACK, DHCPNAK) arriving on any untrusted port to stop rogue DHCP servers.',
        badge: 'request',
        tagTitle: 'OFFER DROPPED',
        tagDetail: 'Gi0/1 Untrusted Drop',
        fromNodeId: 'dhcp',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Run show ip dhcp snooping to inspect active VLANs, Option 82 status, and which interfaces are trusted.',
        overlayText:
          'show ip dhcp snooping reveals ZERO trusted interfaces — uplink Gi0/1 defaulted to untrusted!',
        commands: ['show ip dhcp snooping'],
        sampleOutput:
          'Switch DHCP snooping is enabled\nDHCP snooping is configured on following VLANs: 10\nInsertion of option 82 is enabled\nInterface                  Trusted    Allow option    Rate limit (pps)\n-----------------------    -------    ------------    ----------------\n! (No interfaces listed as Trusted — all ports are untrusted!)',
        guidance:
          'By default, enabling DHCP Snooping marks every port on the switch untrusted until you explicitly trust the uplink facing the legitimate DHCP server.',
        badge: 'dns',
        tagTitle: 'ZERO TRUSTED',
        tagDetail: 'All Ports Untrusted',
        fromNodeId: 'sw',
        toNodeId: 'dhcp',
      },
      {
        no: 3,
        instruction:
          'Verify via CDP/LLDP that Gi0/1 is indeed the legitimate uplink connected to the DHCP Router.',
        overlayText:
          'Confirming Gi0/1 connects directly to DHCP Router R1 before granting DHCP Snooping trust.',
        commands: ['show cdp neighbors'],
        sampleOutput:
          'Device ID        Local Intrfce     Holdtme    Capability  Platform  Port ID\nCore-DHCP-R1     Gig 0/1           152        R S I       ISR4321   Gig 0/0',
        guidance:
          'Never trust access ports! Always confirm physical uplink topology with CDP/LLDP so only genuine infrastructure uplinks are marked trusted.',
        badge: 'tcp',
        tagTitle: 'VERIFY UPLINK',
        tagDetail: 'Gi0/1 → Core-DHCP-R1',
        fromNodeId: 'sw',
        toNodeId: 'dhcp',
      },
      {
        no: 4,
        instruction:
          'Configure ip dhcp snooping trust on uplink Gi0/1 (and disable Option 82 if using a local IOS DHCP router without relay).',
        overlayText:
          'Marking Gi0/1 trusted permits DHCPOFFER and DHCPACK messages from Core-DHCP-R1 while keeping access ports protected.',
        commands: [
          'interface g0/1',
          ' ip dhcp snooping trust',
          'exit',
          'no ip dhcp snooping information option',
        ],
        sampleOutput:
          'Interface                  Trusted    Allow option    Rate limit (pps)\n-----------------------    -------    ------------    ----------------\nGigabitEthernet0/1         yes        yes             unlimited',
        guidance:
          'Disabling Option 82 (no ip dhcp snooping information option) prevents local Cisco IOS DHCP servers from rejecting un-relayed packets carrying zero-giaddr Option 82.',
        badge: 'tcp',
        tagTitle: 'TRUST UPLINK',
        tagDetail: 'Gi0/1 Trusted: yes',
        fromNodeId: 'dhcp',
        toNodeId: 'sw',
      },
      {
        no: 5,
        instruction:
          'Renew the client IPv4 lease and verify the switch populates its DHCP Snooping Binding Database.',
        overlayText:
          'VLAN 10 Client receives 192.168.10.25 and SW1 records the MAC-to-IP binding for DAI and IP Source Guard!',
        commands: ['ipconfig /renew', 'show ip dhcp snooping binding'],
        sampleOutput:
          'MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface\n------------------  ---------------  ----------  -------------  ----  ---------\nA4:BB:6D:12:04:E2   192.168.10.25    86400       dhcp-snooping   10    FastEthernet0/3',
        guidance:
          'The host receives its lease cleanly and SW1 builds the Snooping Binding table needed by Dynamic ARP Inspection.',
        badge: 'response',
        tagTitle: 'BINDING RECORDED',
        tagDetail: '192.168.10.25 Bound',
        fromNodeId: 'dhcp',
        toNodeId: 'pc',
        pathNodeIds: ['dhcp', 'sw', 'pc'],
      },
    ],
    sequenceFlow: {
      id: 's28-f1',
      stepNo: 2,
      prompt: 'Is the Uplink Toward the DHCP Server Marked Trusted?',
      detail: 'Run show ip dhcp snooping on the access switch.',
      commands: ['show ip dhcp snooping'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's28-f2-no',
            stepNo: 4,
            prompt: 'Trust Legitimate Uplink Port (Gi0/1)',
            detail: 'Allow server DHCPOFFER/DHCPACK frames inbound.',
            commands: ['interface g0/1 → ip dhcp snooping trust'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's28-f2-yes',
            stepNo: 4,
            prompt: 'Is Local IOS DHCP Dropping Option 82 (Zero giaddr)?',
            detail: 'Local IOS DHCP servers drop Option 82 unless disabled/trusted.',
            commands: ['show logging | include DHCP'],
            branches: {
              yes: {
                label: 'YES',
                node: {
                  id: 's28-f3-yes',
                  stepNo: 4,
                  prompt: 'Disable Option 82 Insertion on Access Switch',
                  detail: 'Run no ip dhcp snooping information option.',
                  commands: ['no ip dhcp snooping information option'],
                },
              },
              no: {
                label: 'NO',
                node: {
                  id: 's28-f3-no',
                  stepNo: 5,
                  prompt: 'Verify Rate Limit & Binding Table',
                  detail: 'Ensure access rate-limit did not err-disable port.',
                  commands: ['show ip dhcp snooping binding'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 29 (4 STEPS — Hidden title: Dynamic ARP Inspection (DAI) blocking static-IP server)
  // =========================================================================
  {
    id: 'scenario-29',
    number: 29,
    hiddenTitle: 'Dynamic ARP Inspection (DAI) blocking static-IP server',
    symptom:
      'One important office server with a permanent address lost all network access after a security update, while regular employee PCs kept working.',
    diagnosis:
      'Dynamic ARP Inspection (DAI) validates ARP packets on untrusted ports against the DHCP Snooping Binding Database. Because the file server (192.168.10.50) uses a static IP rather than DHCP, it has no DHCP snooping entry—causing DAI to drop all its ARP Replies unless an ARP access-list is configured.',
    fix: 'Create a static arp access-list mapping the server\'s IP (192.168.10.50) and MAC address, and apply ip arp inspection filter <acl> vlan 10 on the switch.',
    verify: 'show ip arp inspection vlan 10; show arp access-list; show ip arp inspection statistics.',
    nodes: [
      { id: 'srv', label: 'Static-IP Server', ip: '192.168.10.50 (Static)', kind: 'server', x: 110, y: 270 },
      { id: 'sw', label: 'Access SW1 (DAI)', ip: 'VLAN 10 · DAI Active', kind: 'switch', x: 375, y: 225 },
      { id: 'pc', label: 'DHCP Workstation', ip: '192.168.10.25 (Works)', kind: 'client', x: 645, y: 260 },
    ],
    links: [
      ['srv', 'sw'],
      ['sw', 'pc'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check switch syslog messages and DAI drop statistics on VLAN 10 when pinging the static-IP server.',
        overlayText:
          'Access SW1 logs %SW_DAI-4-DHCP_SNOOPING_DENY and drops ARP packets from Static-IP Server 192.168.10.50!',
        commands: ['show logging | include SW_DAI', 'show ip arp inspection statistics vlan 10'],
        sampleOutput:
          '%SW_DAI-4-DHCP_SNOOPING_DENY: 1 Invalid ARPs (Res) on Fa0/10, vlan 10.([0050.56aa.2050/192.168.10.50/a4bb.6d12.04e2/192.168.10.25])\n Vlan      Forwarded        Dropped     DHCP Drops      ACL Drops\n ----      ---------        -------     ----------      ---------\n   10            418             27             27              0',
        guidance:
          '27 "DHCP Drops" confirm DAI rejected ARP responses from Fa0/10 (192.168.10.50 / 0050.56aa.2050) because that IP/MAC pair is missing from DHCP Snooping.',
        badge: 'request',
        tagTitle: 'DAI ARP DROP',
        tagDetail: '27 Invalid ARPs Fa0/10',
        fromNodeId: 'srv',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect the DHCP Snooping Binding Database to confirm why DHCP clients work while the static server is missing.',
        overlayText:
          'Workstation .25 appears in show ip dhcp snooping binding, while Static-IP Server .50 never requested DHCP.',
        commands: ['show ip dhcp snooping binding'],
        sampleOutput:
          'MacAddress          IpAddress        Lease(sec)  Type           VLAN  Interface\n------------------  ---------------  ----------  -------------  ----  ---------\nA4:BB:6D:12:04:E2   192.168.10.25    84120       dhcp-snooping   10    FastEthernet0/3\n! (192.168.10.50 is absent because it uses a static IP!)',
        guidance:
          'Static hosts never run DORA, so DAI requires an explicit ARP Access-List filter (never mark an end-server port as "ip arp inspection trust" unnecessarily, or a compromised server could ARP-spoof the VLAN!).',
        badge: 'dns',
        tagTitle: 'NO DHCP ENTRY',
        tagDetail: '.50 Missing in Table',
        fromNodeId: 'sw',
        toNodeId: 'pc',
      },
      {
        no: 3,
        instruction:
          'Configure a static ARP access-list for 192.168.10.50 and bind it to VLAN 10 with ip arp inspection filter.',
        overlayText:
          'Creating arp access-list STATIC_SERVERS for 192.168.10.50 -> 0050.56aa.2050 and applying it to VLAN 10 DAI.',
        commands: [
          'arp access-list STATIC_SERVERS',
          ' permit ip host 192.168.10.50 mac host 0050.56aa.2050',
          'exit',
          'ip arp inspection filter STATIC_SERVERS vlan 10',
        ],
        sampleOutput:
          'ARP access list STATIC_SERVERS\n    permit ip host 192.168.10.50 mac host 0050.56aa.2050',
        guidance:
          'DAI checks ARP ACLs BEFORE checking the DHCP Snooping table (note: do NOT add the "static" keyword at the end of filter command unless you want to block DHCP fallback for the whole VLAN!).',
        badge: 'tcp',
        tagTitle: 'ARP ACL FILTER',
        tagDetail: 'Permit .50 + MAC',
        fromNodeId: 'sw',
        toNodeId: 'srv',
      },
      {
        no: 4,
        instruction:
          'Verify ACL-permitted ARP counters increment and confirm workstations can ping the static-IP server.',
        overlayText:
          'DAI permits ARP replies for 192.168.10.50 via STATIC_SERVERS while continuing to protect all DHCP hosts.',
        commands: ['show ip arp inspection vlan 10', 'ping 192.168.10.50'],
        sampleOutput:
          'Vlan     Configuration    Operation   ACL Match          Static ACL\n----     -------------    ---------   ---------          ----------\n  10     Enabled          Active      STATIC_SERVERS     No\nReply from 192.168.10.50: bytes=32 time<1ms TTL=128',
        guidance:
          'Static ACL = No confirms DAI checks STATIC_SERVERS first and still falls back to DHCP Snooping bindings for all dynamic workstations.',
        badge: 'response',
        tagTitle: 'DAI VERIFIED',
        tagDetail: 'Static + DHCP Both OK',
        fromNodeId: 'srv',
        toNodeId: 'pc',
        pathNodeIds: ['srv', 'sw', 'pc'],
      },
    ],
    sequenceFlow: {
      id: 's29-f1',
      stepNo: 1,
      prompt: 'Are %SW_DAI-4-DHCP_SNOOPING_DENY Drops Logged on the Server Port?',
      detail: 'Inspect DAI statistics and syslog on VLAN 10.',
      commands: ['show ip arp inspection statistics vlan 10'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's29-f2-no',
            stepNo: 1,
            prompt: 'Check VLAN / IP Conflict / Firewall',
            detail: 'Verify server NIC, access VLAN, and host firewall.',
            commands: ['show interfaces status'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's29-f2-yes',
            stepNo: 2,
            prompt: 'Does Server Use a Static IP (Absent From Snooping Table)?',
            detail: 'Static hosts have no DHCP snooping binding entry.',
            commands: ['show ip dhcp snooping binding'],
            branches: {
              yes: {
                label: 'YES',
                node: {
                  id: 's29-f3-yes',
                  stepNo: 3,
                  prompt: 'Create ARP ACL & Bind DAI Filter (Without static Flag)',
                  detail: 'Permit exact IP + MAC pair while preserving DHCP check.',
                  commands: [
                    'arp access-list STATIC_SERVERS',
                    'permit ip host 192.168.10.50 mac host 0050.56aa.2050',
                    'ip arp inspection filter STATIC_SERVERS vlan 10',
                  ],
                },
              },
              no: {
                label: 'NO',
                node: {
                  id: 's29-f3-no',
                  stepNo: 4,
                  prompt: 'Trust Inter-Switch Uplink Trunk for DAI',
                  detail: 'Run ip arp inspection trust on switch-to-switch trunks.',
                  commands: ['interface g0/1 → ip arp inspection trust'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 30 (4 STEPS — Hidden title: Port Security sticky MAC mismatch (Restrict mode))
  // =========================================================================
  {
    id: 'scenario-30',
    number: 30,
    hiddenTitle: 'Port Security sticky MAC mismatch (Restrict mode)',
    symptom:
      'An employee replaced their old desk PC with a new laptop, and the wall jack stopped working right away while logging security alerts.',
    diagnosis:
      'Switch port Fa0/8 is configured with switchport port-security mac-address sticky (maximum 1) and violation restrict. Unlike Shutdown mode (which err-disables the port), Restrict mode keeps the link UP/UP while silently dropping all frames from the new laptop MAC and incrementing violation/syslog counters.',
    fix: 'Remove the retired PC\'s sticky MAC from the interface running-config (no switchport port-security mac-address sticky <old-mac>) and clear port-security sticky so the switch learns the replacement laptop\'s MAC.',
    verify: 'show port-security interface fa0/8; show port-security address; ping 192.168.10.1.',
    nodes: [
      { id: 'laptop', label: 'New Laptop', ip: 'MAC d89e.f344.1120', kind: 'client', x: 110, y: 275 },
      { id: 'sw', label: 'Access SW1', ip: 'Fa0/8 · Restrict Drop', kind: 'switch', x: 380, y: 225 },
      { id: 'r1', label: 'LAN Gateway', ip: '192.168.10.1', kind: 'router', x: 645, y: 250 },
    ],
    links: [
      ['laptop', 'sw'],
      ['sw', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check physical link state and syslog alerts on Fa0/8 — notice the port stays connected (not err-disabled) yet drops frames.',
        overlayText:
          'Fa0/8 shows UP/connected, yet SW1 logs %PORT_SECURITY-2-PSECURE_VIOLATION and drops every frame from New Laptop.',
        commands: ['show interfaces status | include Fa0/8', 'show logging | include PSECURE'],
        sampleOutput:
          'Fa0/8   Cubicle-08    connected    10   a-full  a-1000 10/100/1000BaseTX\n%PORT_SECURITY-2-PSECURE_VIOLATION: Security violation occurred, caused by MAC address d89e.f344.1120 on port FastEthernet0/8.',
        guidance:
          'Because the port is still "connected" while logging PSECURE_VIOLATION, the port is using Violation Mode: Restrict (Protect drops silently without syslog; Shutdown err-disables the port).',
        badge: 'request',
        tagTitle: 'RESTRICT DROP',
        tagDetail: 'Link Up · Frames Dropped',
        fromNodeId: 'laptop',
        toNodeId: 'sw',
      },
      {
        no: 2,
        instruction:
          'Inspect Port Security settings and sticky MAC bindings on Fa0/8.',
        overlayText:
          'show port-security interface fa0/8 shows Violation Mode: Restrict, Max MAC: 1, and old PC sticky MAC locked in config.',
        commands: ['show port-security interface fa0/8', 'show running-config interface fa0/8'],
        sampleOutput:
          'Port Status                : Secure-up\nViolation Mode             : Restrict\nMaximum MAC Addresses      : 1\nSticky MAC Addresses       : 1\nLast Source Address:Vlan   : d89e.f344.1120:10\nSecurity Violation Count   : 64\n!\n switchport port-security mac-address sticky 001c.b399.4401',
        guidance:
          'Sticky learning wrote the old desk PC\'s MAC (001c.b399.4401) directly into running-config, so unplugging the old PC does NOT age that MAC out.',
        badge: 'dns',
        tagTitle: 'OLD STICKY MAC',
        tagDetail: 'Locked to 001c.b399.4401',
        fromNodeId: 'sw',
        toNodeId: 'laptop',
      },
      {
        no: 3,
        instruction:
          'Remove the retired PC\'s sticky MAC from Fa0/8 configuration so Port Security can dynamically learn the new laptop MAC.',
        overlayText:
          'Deleting old sticky MAC 001c.b399.4401 from Fa0/8 frees the single secure slot for New Laptop.',
        commands: [
          'interface fa0/8',
          ' no switchport port-security mac-address sticky 001c.b399.4401',
          'end',
          'clear port-security sticky interface fa0/8',
        ],
        sampleOutput:
          'SW1# show port-security address | include Fa0/8\n  10    d89e.f344.1120    SecureSticky             Fa0/8        -',
        guidance:
          'Once the old sticky MAC is removed from running-config, the first frame from the authorized replacement laptop binds d89e.f344.1120 as the new SecureSticky address (remember copy run start!).',
        badge: 'tcp',
        tagTitle: 'RE-BIND STICKY',
        tagDetail: 'Learned d89e.f344.1120',
        fromNodeId: 'laptop',
        toNodeId: 'sw',
      },
      {
        no: 4,
        instruction:
          'Save configuration to NVRAM and confirm violation counters stop incrementing while gateway ping succeeds.',
        overlayText:
          'New Laptop passes Port Security cleanly on Fa0/8 and communicates with LAN Gateway 192.168.10.1.',
        commands: [
          'copy running-config startup-config',
          'show port-security interface fa0/8',
        ],
        sampleOutput:
          'Port Status                : Secure-up\nSticky MAC Addresses       : 1 (d89e.f344.1120)\nSecurity Violation Count   : 64 (No new increments — ping 192.168.10.1 OK)',
        guidance:
          'Saving to startup-config ensures the new sticky MAC persists across switch reboots without locking out the user.',
        badge: 'response',
        tagTitle: 'LAPTOP ONLINE',
        tagDetail: 'Sticky Updated & Saved',
        fromNodeId: 'laptop',
        toNodeId: 'r1',
        pathNodeIds: ['laptop', 'sw', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's30-f1',
      stepNo: 1,
      prompt: 'Is Port UP Yet Logging %PORT_SECURITY-2-PSECURE_VIOLATION?',
      detail: 'Restrict mode keeps link UP while dropping unauthorized MACs.',
      commands: ['show port-security interface fa0/8'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's30-f2-no',
            stepNo: 1,
            prompt: 'Check Shutdown Mode (err-disabled) or VLAN',
            detail: 'Inspect err-disabled status if link went completely dark.',
            commands: ['show interfaces status err-disabled'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's30-f2-yes',
            stepNo: 2,
            prompt: 'Is Retired PC Sticky MAC Hardcoded in Running-Config?',
            detail: 'Sticky MACs do not age out automatically on cable swap.',
            commands: ['show running-config interface fa0/8'],
            next: {
              id: 's30-f3-fix',
              stepNo: 3,
              prompt: 'Remove Old Sticky MAC, Learn New Laptop & Save Config',
              detail: 'Clear old entry and run copy run start.',
              commands: [
                'no switchport port-security mac-address sticky 001c.b399.4401',
                'copy running-config startup-config',
              ],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 31 (5 STEPS — Hidden title: Router-on-a-Stick 802.1Q encapsulation VLAN mismatch)
  // =========================================================================
  {
    id: 'scenario-31',
    number: 31,
    hiddenTitle: 'Router-on-a-Stick 802.1Q encapsulation VLAN mismatch',
    symptom:
      'People in the same department can talk to each other, but nobody can reach other departments or the main office gateway.',
    diagnosis:
      'In this Router-on-a-Stick setup, the router subinterfaces swapped their 802.1Q VLAN tags (G0/0.10 was configured with encapsulation dot1Q 20 while holding 192.168.10.1, and G0/0.20 had encapsulation dot1Q 10 with 192.168.20.1), and/or the parent physical interface / switch uplink trunk was misconfigured.',
    fix: 'Re-assign matching 802.1Q VLAN IDs and gateway IPs on each subinterface (encapsulation dot1Q 10 with 192.168.10.1/24 on G0/0.10, and encapsulation dot1Q 20 with 192.168.20.1/24 on G0/0.20) and ensure switch port Gi0/1 is an 802.1Q trunk.',
    verify: 'show vlans; show ip interface brief; show interfaces trunk; ping 192.168.20.10.',
    nodes: [
      { id: 'v10', label: 'VLAN 10 Host', ip: '192.168.10.10/24', kind: 'client', x: 105, y: 155 },
      { id: 'v20', label: 'VLAN 20 Host', ip: '192.168.20.10/24', kind: 'client', x: 105, y: 295 },
      { id: 'sw', label: 'Switch SW1', ip: 'Gi0/1 802.1Q Trunk', kind: 'switch', x: 355, y: 230 },
      { id: 'r1', label: 'ROAS Router R1', ip: 'G0/0.10 & G0/0.20', kind: 'router', x: 635, y: 230 },
    ],
    links: [
      ['v10', 'sw'],
      ['v20', 'sw'],
      ['sw', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify intra-VLAN pings succeed while pinging each VLAN\'s Default Gateway (192.168.10.1 and 192.168.20.1) fails.',
        overlayText:
          'Same-VLAN Layer 2 switching works on SW1, but tagged frames sent to Router R1 gateways receive no ARP reply.',
        commands: ['ping 192.168.10.1', 'ping 192.168.20.1'],
        sampleOutput:
          'Pinging 192.168.10.1: Request timed out.\nPinging 192.168.20.1: Request timed out.',
        guidance:
          'When intra-VLAN traffic works on both VLANs yet neither gateway responds, focus immediately on the switch-to-router trunk link and Router-on-a-Stick subinterfaces.',
        badge: 'request',
        tagTitle: 'GATEWAYS DOWN',
        tagDetail: '.10.1 & .20.1 Timeout',
        fromNodeId: 'v10',
        toNodeId: 'r1',
        pathNodeIds: ['v10', 'sw', 'r1'],
      },
      {
        no: 2,
        instruction:
          'Confirm the switch uplink to the router (Gi0/1) is an active 802.1Q trunk permitting VLANs 10 and 20.',
        overlayText:
          'Checking SW1 show interfaces trunk — Gi0/1 is trunking 802.1q and allows VLANs 10 and 20.',
        commands: ['show interfaces trunk'],
        sampleOutput:
          'Port        Mode         Encapsulation  Status        Native vlan\nGi0/1       on           802.1q         trunking      99\nVlans allowed and active in management domain: 10,20,99',
        guidance:
          'The switch trunk is healthy and tagging VLANs 10 and 20 properly, isolating the fault to Router R1.',
        badge: 'dns',
        tagTitle: 'SW TRUNK OK',
        tagDetail: 'VLANs 10 & 20 Active',
        fromNodeId: 'sw',
        toNodeId: 'r1',
      },
      {
        no: 3,
        instruction:
          'Check parent interface G0/0 and subinterface status on Router R1, then inspect 802.1Q VLAN mappings with show vlans.',
        overlayText:
          'Inspecting show vlans on R1 — G0/0.10 (192.168.10.1) is tagged with dot1Q VLAN 20, and G0/0.20 is tagged with VLAN 10!',
        commands: [
          'show ip interface brief',
          'show running-config | section interface GigabitEthernet0/0',
        ],
        sampleOutput:
          'interface GigabitEthernet0/0.10\n encapsulation dot1Q 20      ! <-- Wrong! Tagged for VLAN 20 instead of 10!\n ip address 192.168.10.1 255.255.255.0\n!\ninterface GigabitEthernet0/0.20\n encapsulation dot1Q 10      ! <-- Wrong! Tagged for VLAN 10 instead of 20!\n ip address 192.168.20.1 255.255.255.0',
        guidance:
          'Subinterface numbers (.10, .20) are only local labels — Cisco IOS uses the "encapsulation dot1Q <vlan-id>" command to match actual 802.1Q tags! Swapped dot1Q IDs drop ARP requests on both VLANs.',
        badge: 'request',
        tagTitle: 'DOT1Q SWAPPED',
        tagDetail: '.10→VID 20 · .20→VID 10',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 4,
        instruction:
          'Correct the encapsulation dot1Q VLAN IDs and IP addresses on G0/0.10 and G0/0.20.',
        overlayText:
          'Aligning encapsulation dot1Q 10 with 192.168.10.1/24 and encapsulation dot1Q 20 with 192.168.20.1/24 on R1.',
        commands: [
          'interface g0/0.10',
          ' no ip address',
          ' encapsulation dot1Q 10',
          ' ip address 192.168.10.1 255.255.255.0',
          'interface g0/0.20',
          ' no ip address',
          ' encapsulation dot1Q 20',
          ' ip address 192.168.20.1 255.255.255.0',
        ],
        sampleOutput:
          'Virtual LAN ID:  10 (IEEE 802.1Q Encapsulation) -> GigabitEthernet0/0.10 (192.168.10.1)\nVirtual LAN ID:  20 (IEEE 802.1Q Encapsulation) -> GigabitEthernet0/0.20 (192.168.20.1)',
        guidance:
          'Note that IOS requires setting encapsulation dot1Q BEFORE assigning the ip address on a subinterface.',
        badge: 'tcp',
        tagTitle: 'FIX DOT1Q TAGS',
        tagDetail: 'VID 10=.10.1 · 20=.20.1',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 5,
        instruction:
          'Verify gateway pings and full inter-VLAN routing between VLAN 10 Host and VLAN 20 Host.',
        overlayText:
          'VLAN 10 Host frames cross SW1 trunk to R1 G0/0.10, route to G0/0.20, and reach VLAN 20 Host cleanly!',
        commands: ['show vlans', 'ping 192.168.20.10'],
        sampleOutput:
          'Reply from 192.168.20.10: bytes=32 time=1ms TTL=127',
        guidance:
          'TTL=127 (decremented by 1 at R1) confirms packets routed cleanly across the Router-on-a-Stick subinterfaces.',
        badge: 'response',
        tagTitle: 'INTER-VLAN OK',
        tagDetail: 'VLAN 10 ↔ VLAN 20 OK',
        fromNodeId: 'v10',
        toNodeId: 'v20',
        pathNodeIds: ['v10', 'sw', 'r1', 'sw', 'v20'],
      },
    ],
    sequenceFlow: {
      id: 's31-f1',
      stepNo: 2,
      prompt: 'Is Switch Uplink to Router Trunking 802.1Q & Parent G0/0 UP?',
      detail: 'Check show interfaces trunk (SW1) & show ip int brief (R1).',
      commands: ['show interfaces trunk', 'show ip interface brief'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's31-f2-no',
            stepNo: 2,
            prompt: 'Enable Switch Trunk & no shut Parent G0/0',
            detail: 'ROAS requires an 802.1Q switch trunk (not access port).',
            commands: [
              'SW1 Gi0/1 → switchport mode trunk',
              'R1 G0/0 → no shutdown',
            ],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's31-f2-yes',
            stepNo: 3,
            prompt: 'Does Each Subinterface encapsulation dot1Q Match Its Subnet VLAN?',
            detail: 'Subinterface number (.10) does NOT set the VLAN tag!',
            commands: ['show running-config | section interface GigabitEthernet0/0'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's31-f3-no',
                  stepNo: 4,
                  prompt: 'Align encapsulation dot1Q 10 & 20 With Subnets',
                  detail: 'Match VID 10 → 192.168.10.1 and VID 20 → 192.168.20.1.',
                  commands: [
                    'G0/0.10 → encapsulation dot1Q 10 + 192.168.10.1',
                    'G0/0.20 → encapsulation dot1Q 20 + 192.168.20.1',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's31-f3-yes',
                  stepNo: 5,
                  prompt: 'Verify Host Default Gateways & Inter-VLAN Ping',
                  detail: 'Confirm hosts point to .10.1 and .20.1 respectively.',
                  commands: ['show vlans', 'ping 192.168.20.10'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 32 (4 STEPS — Hidden title: NTP MD5/SHA authentication key mismatch)
  // =========================================================================
  {
    id: 'scenario-32',
    number: 32,
    hiddenTitle: 'NTP MD5/SHA authentication key mismatch',
    symptom:
      "A core office device won't sync its clock with the company time server, even though it can send test messages to that server without issue.",
    diagnosis:
      'IP reachability and UDP 123 work, and NTP packets arrive (reach = 377), but ntp authenticate is enforced on the core router with a mismatched MD5 key string (or missing ntp trusted-key 1 / missing key 1 binding on the ntp server line), causing all server replies to fail cryptographic authentication.',
    fix: 'Configure the exact matching ntp authentication-key 1 md5 <secret>, mark it trusted with ntp trusted-key 1, and bind key 1 on the ntp server 10.0.50.123 key 1 command.',
    verify: 'show ntp associations detail; show ntp status; show running-config | include ntp.',
    nodes: [
      { id: 'core', label: 'Core Router', ip: '10.0.0.1 · Key Fail', kind: 'router', x: 120, y: 265 },
      { id: 'sw', label: 'Mgmt Switch', ip: 'Ping 100% OK', kind: 'switch', x: 375, y: 225 },
      { id: 'ntp', label: 'Stratum 1 NTP', ip: '10.0.50.123 · Key 1', kind: 'server', x: 640, y: 250 },
    ],
    links: [
      ['core', 'sw'],
      ['sw', 'ntp'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Confirm Layer 3 reachability to 10.0.50.123 via ping, then inspect show ntp status and show ntp associations.',
        overlayText:
          'Ping succeeds (5/5) and NTP reach is 377 (packets received!), yet clock stays unsynchronized without an asterisk (*).',
        commands: ['ping 10.0.50.123', 'show ntp status', 'show ntp associations'],
        sampleOutput:
          'Success rate is 100 percent (5/5)\nClock is unsynchronized, stratum 16, no reference clock\n  address         ref clock       st   when   poll reach  delay  offset   disp\n ~10.0.50.123     .GPS.            1     18     64   377  1.120  -4.812   2.10',
        guidance:
          'Crucial clue: "reach 377" proves UDP 123 packets are travelling back and forth! When reach is 377 yet the router refuses to sync, NTP authentication is failing.',
        badge: 'dns',
        tagTitle: 'REACH 377 · UNSYNC',
        tagDetail: 'Replies Rejected',
        fromNodeId: 'core',
        toNodeId: 'ntp',
        pathNodeIds: ['core', 'sw', 'ntp'],
      },
      {
        no: 2,
        instruction:
          'Run show ntp associations detail to check the authentication and sanity flags for peer 10.0.50.123.',
        overlayText:
          'show ntp associations detail flags peer 10.0.50.123 as "unauthenticated" / failed auth check.',
        commands: ['show ntp associations detail'],
        sampleOutput:
          '10.0.50.123 configured, our_master, insane, invalid, unsynced, stratum 1\nref ID .GPS., authentication failed (untrusted or mismatched key)',
        guidance:
          'Cisco IOS requires all 4 NTP auth commands to match: (1) ntp authenticate, (2) ntp authentication-key <id> md5 <pass>, (3) ntp trusted-key <id>, and (4) ntp server <ip> key <id>.',
        badge: 'request',
        tagTitle: 'AUTH FAILED',
        tagDetail: 'Untrusted / Wrong Key',
        fromNodeId: 'ntp',
        toNodeId: 'core',
        pathNodeIds: ['ntp', 'sw', 'core'],
      },
      {
        no: 3,
        instruction:
          'Audit the running NTP configuration and fix the missing ntp trusted-key 1 and mismatched key binding.',
        overlayText:
          'Running-config is missing "ntp trusted-key 1" and "key 1" on the server statement — adding both with the matching secret.',
        commands: [
          'show running-config | include ntp',
          'ntp authenticate',
          'ntp authentication-key 1 md5 C1sc0NtpKey!',
          'ntp trusted-key 1',
          'ntp server 10.0.50.123 key 1',
        ],
        sampleOutput:
          '! Before fix:\nntp authenticate\nntp authentication-key 1 md5 WrongKey\nntp server 10.0.50.123   ! <-- Missing ntp trusted-key 1 and key 1!',
        guidance:
          'Even with the right password, omitting "ntp trusted-key 1" causes IOS to treat key 1 as untrusted and reject authenticated Stratum 1 replies.',
        badge: 'tcp',
        tagTitle: 'FIX KEY & TRUST',
        tagDetail: 'trusted-key 1 Bound',
        fromNodeId: 'core',
        toNodeId: 'ntp',
        pathNodeIds: ['core', 'sw', 'ntp'],
      },
      {
        no: 4,
        instruction:
          'Verify authenticated NTP synchronization (*~ peer flag, authenticated status, Stratum 2).',
        overlayText:
          'Core Router validates MD5 Key 1 from 10.0.50.123 and locks clock synchronization at Stratum 2.',
        commands: ['show ntp associations detail', 'show ntp status'],
        sampleOutput:
          '10.0.50.123 configured, authenticated, our_master, sane, valid, stratum 1\nClock is synchronized, stratum 2, reference is 10.0.50.123',
        guidance:
          'The peer now displays "authenticated, sane, valid" and Core Router is synchronized at Stratum 2.',
        badge: 'response',
        tagTitle: 'AUTH SYNCED (*)',
        tagDetail: 'Authenticated · St 2',
        fromNodeId: 'ntp',
        toNodeId: 'core',
        pathNodeIds: ['ntp', 'sw', 'core'],
      },
    ],
    sequenceFlow: {
      id: 's32-f1',
      stepNo: 1,
      prompt: 'Is NTP Reach > 0 (e.g. 377) While Clock Stays Unsynchronized?',
      detail: 'Ping works and reach=377 means UDP 123 packets arrive.',
      commands: ['show ntp associations', 'show ntp status'],
      branches: {
        no: {
          label: 'NO (Reach = 0)',
          node: {
            id: 's32-f2-no',
            stepNo: 1,
            prompt: 'Check UDP 123 ACL or NTP Source Interface',
            detail: 'Verify ACL permits UDP 123 and ntp source is routable.',
            commands: ['show access-lists'],
          },
        },
        yes: {
          label: 'YES (Reach = 377)',
          node: {
            id: 's32-f2-yes',
            stepNo: 2,
            prompt: 'Does show ntp associations detail Report Auth Failed?',
            detail: 'Verify all 4 NTP authentication commands.',
            commands: [
              'show ntp associations detail',
              'show running-config | include ntp',
            ],
            next: {
              id: 's32-f3-fix',
              stepNo: 3,
              prompt: 'Match MD5 Key, Add ntp trusted-key 1 & Bind key 1',
              detail: 'Confirm "authenticated, sane, valid" in detail output.',
              commands: [
                'ntp trusted-key 1',
                'ntp server 10.0.50.123 key 1',
              ],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 33 (5 STEPS — Hidden title: OSPF passive-interface misconfiguration on transit link)
  // =========================================================================
  {
    id: 'scenario-33',
    number: 33,
    hiddenTitle: 'OSPF passive-interface misconfiguration on transit link',
    symptom:
      'Two office routers wired together are healthy and turned on, yet they never discover each other or start sharing paths.',
    diagnosis:
      'An administrator hardened the router with passive-interface default under router ospf 1 to suppress Hellos on user LANs, but forgot to exclude the router-to-router transit interface (no passive-interface g0/0). Passive OSPF interfaces advertise their connected subnet if another adjacency exists, but neither send nor process 224.0.0.5 OSPF Hellos.',
    fix: 'Enter router ospf 1 and configure no passive-interface g0/0 on the router-to-router transit link while keeping end-user LAN interfaces passive.',
    verify: 'show ip protocols; show ip ospf interface g0/0; show ip ospf neighbor.',
    nodes: [
      { id: 'r1', label: 'Core R1', ip: 'G0/0 · 10.0.12.1/30', kind: 'router', x: 130, y: 265 },
      { id: 'sw', label: 'Transit VLAN', ip: 'No 224.0.0.5 Hellos', kind: 'switch', x: 380, y: 225 },
      { id: 'r2', label: 'Branch R2', ip: 'G0/0 · 10.0.12.2/30', kind: 'router', x: 635, y: 250 },
    ],
    links: [
      ['r1', 'sw'],
      ['sw', 'r2'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify Layer 3 reachability across the Ethernet segment and confirm show ip ospf neighbor is completely blank.',
        overlayText:
          'Core R1 pings Branch R2 (10.0.12.2) with 0% loss, yet show ip ospf neighbor returns zero neighbors (not even INIT).',
        commands: ['ping 10.0.12.2', 'show ip ospf neighbor'],
        sampleOutput:
          'Success rate is 100 percent (5/5), round-trip min/avg/max = 1/1/2 ms\nCore-R1# show ip ospf neighbor\n! (Empty output — zero OSPF neighbors detected!)',
        guidance:
          'A completely empty neighbor table (not even stuck in INIT or EXSTART) means OSPF Hellos are either not being sent, blocked, or dropped due to Area/subnet/auth mismatch.',
        badge: 'dns',
        tagTitle: 'EMPTY NEIGHBORS',
        tagDetail: 'Ping OK · 0 Neighbors',
        fromNodeId: 'r1',
        toNodeId: 'r2',
        pathNodeIds: ['r1', 'sw', 'r2'],
      },
      {
        no: 2,
        instruction:
          'Confirm OSPF includes G0/0 in the right Area using show ip ospf interface g0/0 and check Hello status.',
        overlayText:
          'show ip ospf interface g0/0 reveals "No Hellos (Passive interface)" — R1 is suppressing all 224.0.0.5 Hellos!',
        commands: ['show ip ospf interface g0/0'],
        sampleOutput:
          'GigabitEthernet0/0 is up, line protocol is up\n  Internet Address 10.0.12.1/30, Area 0, Attached via Network Statement\n  Process ID 1, Router ID 1.1.1.1, Network Type BROADCAST, Cost: 1\n  No Hellos (Passive interface)',
        guidance:
          '"No Hellos (Passive interface)" is the smoking gun: OSPF owns the interface in Area 0, but refuses to send or accept Hello packets on G0/0.',
        badge: 'request',
        tagTitle: 'PASSIVE LINK',
        tagDetail: 'No Hellos Sent/Accepted',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 3,
        instruction:
          'Run show ip protocols (and inspect router ospf 1) to see how passive interfaces were configured.',
        overlayText:
          'Auditing show ip protocols confirms passive-interface default was applied globally under router ospf 1.',
        commands: ['show ip protocols', 'show running-config | section router ospf'],
        sampleOutput:
          'Routing Protocol is "ospf 1"\n  Passive Interface(s):\n    GigabitEthernet0/0\n    GigabitEthernet0/1\n!\nrouter ospf 1\n passive-interface default\n network 10.0.0.0 0.255.255.255 area 0',
        guidance:
          'Using passive-interface default is a security best practice for LAN ports, but every transit interface facing another OSPF router must be explicitly un-passived.',
        badge: 'tcp',
        tagTitle: 'PASSIVE DEFAULT',
        tagDetail: 'G0/0 Left Passive',
        fromNodeId: 'r1',
        toNodeId: 'sw',
      },
      {
        no: 4,
        instruction:
          'Un-passive the transit interface (no passive-interface g0/0) under router ospf 1 while keeping user LANs passive.',
        overlayText:
          'Enabling OSPF Hellos on G0/0 immediately multicasts 224.0.0.5 Hellos toward Branch R2.',
        commands: [
          'router ospf 1',
          ' no passive-interface g0/0',
        ],
        sampleOutput:
          '%OSPF-5-ADJCHG: Process 1, Nbr 2.2.2.2 on GigabitEthernet0/0 from LOADING to FULL, Loading Done',
        guidance:
          'As soon as no passive-interface g0/0 is entered (check both routers!), OSPF multicast Hellos resume and adjacency forms.',
        badge: 'tcp',
        tagTitle: 'HELLOS ACTIVE',
        tagDetail: '224.0.0.5 Resumed',
        fromNodeId: 'r1',
        toNodeId: 'r2',
        pathNodeIds: ['r1', 'sw', 'r2'],
      },
      {
        no: 5,
        instruction:
          'Verify FULL neighbor adjacency and confirm learned OSPF routes populate the routing table.',
        overlayText:
          'Core R1 and Branch R2 reach FULL adjacency and exchange OSPF routes cleanly across G0/0.',
        commands: ['show ip ospf neighbor', 'show ip route ospf'],
        sampleOutput:
          'Neighbor ID   Pri  State     Dead Time   Address     Interface\n2.2.2.2         1  FULL/BDR  00:00:38    10.0.12.2   GigabitEthernet0/0\nO     192.168.50.0/24 [110/2] via 10.0.12.2, 00:00:12, GigabitEthernet0/0',
        guidance:
          'Transit G0/0 is FULL while end-user LAN ports safely remain passive.',
        badge: 'response',
        tagTitle: 'ADJACENCY FULL',
        tagDetail: 'Nbr 2.2.2.2 FULL/BDR',
        fromNodeId: 'r2',
        toNodeId: 'r1',
        pathNodeIds: ['r2', 'sw', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's33-f1',
      stepNo: 1,
      prompt: 'Is Direct Ping Working While show ip ospf neighbor Is Blank?',
      detail: 'Confirm L3 connectivity and check if any neighbor state exists.',
      commands: ['ping 10.0.12.2', 'show ip ospf neighbor'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's33-f2-no',
            stepNo: 1,
            prompt: 'Fix L3 IP/Mask or Stuck State (MTU/Network Type)',
            detail: 'Troubleshoot physical link or EXSTART/2-WAY state.',
            commands: ['show ip interface brief'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's33-f2-yes',
            stepNo: 2,
            prompt: 'Does show ip ospf interface g0/0 Say "Passive interface"?',
            detail: 'Check show ip protocols Passive Interface(s) list.',
            commands: ['show ip ospf interface g0/0', 'show ip protocols'],
            branches: {
              yes: {
                label: 'YES',
                node: {
                  id: 's33-f3-yes',
                  stepNo: 4,
                  prompt: 'Run no passive-interface g0/0 & Verify FULL',
                  detail: 'Keep user LANs passive; un-passive router links.',
                  commands: [
                    'router ospf 1 → no passive-interface g0/0',
                    'show ip ospf neighbor',
                  ],
                },
              },
              no: {
                label: 'NO',
                node: {
                  id: 's33-f3-no',
                  stepNo: 3,
                  prompt: 'Check Timers, Area ID, or Auth Key Mismatch',
                  detail: 'Compare Hello/Dead intervals and Area numbers.',
                  commands: ['show ip ospf interface g0/0'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 34 (4 STEPS — Hidden title: SNMPv3 authPriv credential / ACL mismatch)
  // =========================================================================
  {
    id: 'scenario-34',
    number: 34,
    hiddenTitle: 'SNMPv3 authPriv credential / ACL mismatch',
    symptom:
      'The IT monitoring dashboard says a main switch is offline and stopped sending alerts, even though IT can still log into it directly.',
    diagnosis:
      'Management IP reachability works (SSH TCP 22 is up), but SNMPv3 polling on UDP 161 fails because the switch SNMPv3 group ACL (SNMP_NMS) blocks the new NMS server IP (10.10.99.80) and/or the SNMPv3 user lacks matching SHA/AES-128 authPriv security level and trap host settings.',
    fix: 'Permit the NMS IP (10.10.99.80) in the SNMP_NMS access-list, ensure snmp-server group/user match authPriv (SHA + AES 128), and configure snmp-server host 10.10.99.80 version 3 priv <user>.',
    verify: 'show snmp user; show snmp group; show access-lists SNMP_NMS; show snmp.',
    nodes: [
      { id: 'nms', label: 'NMS Poller', ip: '10.10.99.80 · UDP 161/162', kind: 'server', x: 115, y: 270 },
      { id: 'r1', label: 'Mgmt Router', ip: 'VLAN 99 Routed', kind: 'router', x: 375, y: 225 },
      { id: 'sw', label: 'Core Switch', ip: '10.10.10.2 · SSH OK', kind: 'switch', x: 640, y: 250 },
    ],
    links: [
      ['nms', 'r1'],
      ['r1', 'sw'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'SSH into the core switch and inspect SNMP packet statistics and active SNMPv3 group/user definitions.',
        overlayText:
          'SSH works cleanly to 10.10.10.2; checking show snmp user and show snmp group on Core Switch.',
        commands: ['show snmp', 'show snmp user', 'show snmp group'],
        sampleOutput:
          'User name: nmsadmin\nSecurity level: auth nopriv   ! <-- NMS expects authPriv (AES-128 privacy)!\nGroup-name: CORP_V3  security model:v3 priv  access-list: SNMP_NMS',
        guidance:
          'Two clues stand out immediately: (1) group CORP_V3 requires "v3 priv" (authPriv) while user nmsadmin was created without a privacy encryption key ("auth nopriv"), and (2) ACL SNMP_NMS restricts poller IPs!',
        badge: 'dns',
        tagTitle: 'AUTH NOPRIV',
        tagDetail: 'Group Needs Priv + ACL',
        fromNodeId: 'nms',
        toNodeId: 'sw',
        pathNodeIds: ['nms', 'r1', 'sw'],
      },
      {
        no: 2,
        instruction:
          'Inspect the SNMP_NMS access-list and trap host lines in running-config.',
        overlayText:
          'SNMP_NMS permits old poller 10.10.99.20 while dropping new NMS 10.10.99.80, and trap host points to .20!',
        commands: [
          'show access-lists SNMP_NMS',
          'show running-config | include snmp-server',
        ],
        sampleOutput:
          'Standard IP access list SNMP_NMS\n    10 permit 10.10.99.20   ! <-- Old NMS IP (new NMS 10.10.99.80 is blocked!)\nsnmp-server host 10.10.99.20 version 3 priv nmsadmin',
        guidance:
          'Note that snmp-server user passwords are hidden from show running-config by design — always use show snmp user to audit SNMPv3 users.',
        badge: 'request',
        tagTitle: 'NMS IP BLOCKED',
        tagDetail: '.80 Missing in SNMP_NMS',
        fromNodeId: 'sw',
        toNodeId: 'nms',
        pathNodeIds: ['sw', 'r1', 'nms'],
      },
      {
        no: 3,
        instruction:
          'Permit 10.10.99.80 in SNMP_NMS, recreate the SNMPv3 user with auth sha and priv aes 128, and update the trap host.',
        overlayText:
          'Configuring SNMPv3 authPriv (SHA + AES-128), permitting 10.10.99.80, and pointing UDP 162 traps to NMS.',
        commands: [
          'ip access-list standard SNMP_NMS',
          ' 20 permit 10.10.99.80',
          'exit',
          'no snmp-server user nmsadmin CORP_V3 v3',
          'snmp-server user nmsadmin CORP_V3 v3 auth sha AuthKey#99 priv aes 128 PrivKey#99',
          'snmp-server host 10.10.99.80 version 3 priv nmsadmin',
        ],
        sampleOutput:
          'User name: nmsadmin\nAuthentication Protocol: SHA\nPrivacy Protocol: AES128\nGroup-name: CORP_V3',
        guidance:
          'SNMPv3 authPriv encrypts and authenticates every MIB poll (UDP 161) and asynchronous trap (UDP 162).',
        badge: 'tcp',
        tagTitle: 'SNMPV3 AUTHPRIV',
        tagDetail: 'SHA + AES-128 + .80 OK',
        fromNodeId: 'nms',
        toNodeId: 'sw',
        pathNodeIds: ['nms', 'r1', 'sw'],
      },
      {
        no: 4,
        instruction:
          'Verify SNMP packet counters increment on the switch and confirm the NMS dashboard polls MIB OIDs and receives traps.',
        overlayText:
          'NMS Poller queries UDP 161 and receives encrypted SNMPv3 responses and UDP 162 traps from Core Switch.',
        commands: ['show snmp', 'show snmp user'],
        sampleOutput:
          '48 SNMP packets input\n    0 Illegal operation for community name supplied\n48 SNMP packets output (0 errors) — NMS Status: UP (Green)',
        guidance:
          'Rising input/output SNMP packet counters with 0 errors confirm encrypted SNMPv3 polling and trap delivery are healthy.',
        badge: 'response',
        tagTitle: 'NMS GREEN',
        tagDetail: 'UDP 161 Poll & 162 Trap',
        fromNodeId: 'sw',
        toNodeId: 'nms',
        pathNodeIds: ['sw', 'r1', 'nms'],
      },
    ],
    sequenceFlow: {
      id: 's34-f1',
      stepNo: 1,
      prompt: 'Does show snmp user Match Group Security Level (authPriv SHA/AES)?',
      detail: 'SSH works (L3 OK) — audit SNMPv3 user, group, and ACL.',
      commands: ['show snmp user', 'show snmp group'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's34-f2-no',
            stepNo: 3,
            prompt: 'Recreate SNMPv3 User With SHA + AES-128 Priv',
            detail: 'Match exact auth and privacy algorithms/keys with NMS.',
            commands: [
              'snmp-server user nmsadmin CORP_V3 v3 auth sha <key> priv aes 128 <key>',
            ],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's34-f2-yes',
            stepNo: 2,
            prompt: 'Does SNMP ACL Permit NMS IP & Trap Host Point to .80?',
            detail: 'Inspect SNMP_NMS ACL and snmp-server host lines.',
            commands: [
              'show access-lists SNMP_NMS',
              'show running-config | include snmp-server',
            ],
            next: {
              id: 's34-f3-fix',
              stepNo: 3,
              prompt: 'Permit NMS IP in ACL, Update Trap Host & Verify Counters',
              detail: 'Confirm show snmp input/output counters rise.',
              commands: [
                '20 permit 10.10.99.80',
                'snmp-server host 10.10.99.80 version 3 priv nmsadmin',
              ],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 35 (5 STEPS — Hidden title: Extended ACL applied in wrong direction / reversed ports)
  // =========================================================================
  {
    id: 'scenario-35',
    number: 35,
    hiddenTitle: 'Extended ACL applied in wrong direction / missing permit',
    symptom:
      "A new rule meant to block one employee's computer from reaching an admin server accidentally broke web browsing for everyone on that floor.",
    diagnosis:
      'To stop host 192.168.10.99 from accessing Admin Server 10.50.0.10, the admin applied an Extended ACL outbound (ip access-group RESTRICT_ADMIN out) instead of inbound on G0/0—and wrote only the deny line (or matched source/destination backwards without a trailing permit ip any any), causing return web packets destined back to 192.168.10.0/24 to hit the implicit deny on exit!',
    fix: 'Remove the outbound binding (no ip access-group RESTRICT_ADMIN out), verify the ACE blocks source host 192.168.10.99 to destination host 10.50.0.10 followed by permit ip any any, and apply it inbound (ip access-group RESTRICT_ADMIN in) on LAN interface G0/0.',
    verify: 'show ip interface g0/0; show access-lists RESTRICT_ADMIN; ping / curl web & test .99 block.',
    nodes: [
      { id: 'users', label: 'Subnet Users', ip: '192.168.10.0/24 (.99)', kind: 'client', x: 105, y: 275 },
      { id: 'r1', label: 'Branch R1', ip: 'G0/0 · ACL OUT!', kind: 'router', x: 325, y: 230 },
      { id: 'admin', label: 'Admin Server', ip: '10.50.0.10', kind: 'server', x: 560, y: 130 },
      { id: 'web', label: 'Internet Web', ip: '203.0.113.10 :443', kind: 'server', x: 655, y: 275 },
    ],
    links: [
      ['users', 'r1'],
      ['r1', 'admin'],
      ['r1', 'web'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Confirm all users in 192.168.10.0/24 suddenly fail to load external web pages while local LAN pings still work.',
        overlayText:
          'Outbound requests leave 192.168.10.0/24, but return web responses from 203.0.113.10 are dropped at R1 G0/0!',
        commands: ['ping 192.168.10.1', 'curl -I https://203.0.113.10'],
        sampleOutput:
          'Reply from 192.168.10.1: bytes=32 time<1ms TTL=255\ncurl: (28) Failed to connect to 203.0.113.10 port 443: Timed out',
        guidance:
          'Because the outage began right after filtering a single host (.99), inspect the router\'s LAN interface G0/0 ACL direction and rules immediately.',
        badge: 'request',
        tagTitle: 'RETURN DROPPED',
        tagDetail: 'All Subnet Web Fails',
        fromNodeId: 'web',
        toNodeId: 'r1',
      },
      {
        no: 2,
        instruction:
          'Inspect show ip interface g0/0 to check which ACL is applied and whether it is bound Inbound or Outbound.',
        overlayText:
          'G0/0 shows Outgoing access list RESTRICT_ADMIN — filtering packets EXITING R1 toward the user LAN!',
        commands: ['show ip interface g0/0 | include access list'],
        sampleOutput:
          '  Outgoing access list is RESTRICT_ADMIN   ! <-- Applied OUTBOUND toward LAN!\n  Inbound  access list is not set',
        guidance:
          '"In" and "Out" are always from the router\'s perspective: "out" on G0/0 filters return traffic coming FROM the internet/servers INTO the 192.168.10.0/24 LAN!',
        badge: 'dns',
        tagTitle: 'WRONG DIRECTION',
        tagDetail: 'G0/0 Outbound!',
        fromNodeId: 'r1',
        toNodeId: 'users',
      },
      {
        no: 3,
        instruction:
          'Inspect the ACE statements inside RESTRICT_ADMIN to see what is matching and hitting implicit deny.',
        overlayText:
          'RESTRICT_ADMIN has sequence 10 deny ip host 192.168.10.99 host 10.50.0.10 with NO permit ip any any — dropping 100% of outbound LAN traffic!',
        commands: ['show access-lists RESTRICT_ADMIN'],
        sampleOutput:
          'Extended IP access list RESTRICT_ADMIN\n    10 deny ip host 192.168.10.99 host 10.50.0.10 (0 matches)\n    ! Missing "permit ip any any" → implicit deny drops ALL return web packets!',
        guidance:
          'Two classic mistakes combined: (1) applied "out" on G0/0, sequence 10 never even matched .99 (0 matches) because return packets have .99 as destination, not source, and (2) missing permit ip any any dropped every return packet for the entire subnet!',
        badge: 'request',
        tagTitle: '0 MATCHES + DENY',
        tagDetail: 'Implicit Deny Drops LAN',
        fromNodeId: 'r1',
        toNodeId: 'users',
      },
      {
        no: 4,
        instruction:
          'Add 20 permit ip any any to RESTRICT_ADMIN and move the binding from Outbound to Inbound on G0/0.',
        overlayText:
          'Adding permit ip any any and re-binding RESTRICT_ADMIN inbound on G0/0 (closest to source 192.168.10.99).',
        commands: [
          'ip access-list extended RESTRICT_ADMIN',
          ' 20 permit ip any any',
          'interface g0/0',
          ' no ip access-group RESTRICT_ADMIN out',
          ' ip access-group RESTRICT_ADMIN in',
        ],
        sampleOutput:
          '  Outgoing access list is not set\n  Inbound  access list is RESTRICT_ADMIN',
        guidance:
          'Always update the ACL with permit ip any any BEFORE applying it inbound so active users experience zero disruption, and place Extended ACLs inbound closest to the source.',
        badge: 'tcp',
        tagTitle: 'BIND INBOUND',
        tagDetail: 'G0/0 In + Permit Any',
        fromNodeId: 'users',
        toNodeId: 'r1',
      },
      {
        no: 5,
        instruction:
          'Verify host .99 is blocked from Admin Server 10.50.0.10 while all subnet users browse external websites normally.',
        overlayText:
          'Host .99 is blocked at G0/0 inbound (matches rise on seq 10) while web traffic for all users flows cleanly!',
        commands: ['show access-lists RESTRICT_ADMIN'],
        sampleOutput:
          'Extended IP access list RESTRICT_ADMIN\n    10 deny ip host 192.168.10.99 host 10.50.0.10 (5 matches)\n    20 permit ip any any (342 matches)',
        guidance:
          'Sequence 10 now accurately catches .99 → 10.50.0.10 inbound on G0/0 while sequence 20 permits all other user traffic.',
        badge: 'response',
        tagTitle: 'POLICY VERIFIED',
        tagDetail: '.99 Blocked · Web OK',
        fromNodeId: 'users',
        toNodeId: 'web',
        pathNodeIds: ['users', 'r1', 'web'],
      },
    ],
    sequenceFlow: {
      id: 's35-f1',
      stepNo: 2,
      prompt: 'Is Extended ACL Applied Inbound on Source LAN Interface (G0/0)?',
      detail: '"Out" on G0/0 filters return traffic entering the LAN!',
      commands: ['show ip interface g0/0 | include access list'],
      branches: {
        no: {
          label: 'NO (Applied Out)',
          node: {
            id: 's35-f2-no',
            stepNo: 4,
            prompt: 'Move Binding From Outbound to Inbound on G0/0',
            detail: 'Extended ACLs belong inbound closest to the source.',
            commands: [
              'no ip access-group RESTRICT_ADMIN out',
              'ip access-group RESTRICT_ADMIN in',
            ],
          },
        },
        yes: {
          label: 'YES (Applied In)',
          node: {
            id: 's35-f2-yes',
            stepNo: 3,
            prompt: 'Does ACL Check Source→Dest Order & End With permit ip any any?',
            detail: 'Inspect ACE source/dest order and trailing permit.',
            commands: ['show access-lists RESTRICT_ADMIN'],
            branches: {
              no: {
                label: 'NO',
                node: {
                  id: 's35-f3-no',
                  stepNo: 4,
                  prompt: 'Add 20 permit ip any any & Verify Source→Dest',
                  detail: 'Prevent implicit deny from blackholing the subnet.',
                  commands: [
                    '10 deny ip host 192.168.10.99 host 10.50.0.10',
                    '20 permit ip any any',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's35-f3-yes',
                  stepNo: 5,
                  prompt: 'Verify Deny & Permit Hit Counters Increment',
                  detail: 'Confirm .99 matches seq 10 and web traffic matches seq 20.',
                  commands: ['show access-lists RESTRICT_ADMIN'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 36 (4 STEPS — Hidden title: Upstream ISP link outage / missing default route)
  // =========================================================================
  {
    id: 'scenario-36',
    number: 36,
    hiddenTitle: 'Upstream ISP link outage / missing default route',
    symptom:
      'Everyone in the office can still open shared company folders and print documents, but nobody can load any websites or send emails.',
    diagnosis:
      'Internal LAN switching and local VLAN routing work normally, but the edge router\'s primary WAN handoff (Gi0/1 to ISP1 modem 203.0.113.1) lost carrier (up/down), withdrawing the 0.0.0.0/0 Gateway of Last Resort so all outbound internet traffic is dropped at the edge.',
    fix: 'Verify physical ISP modem/ONT carrier on Gi0/1 (or activate the backup WAN uplink Gi0/2 with a floating default route: ip route 0.0.0.0 0.0.0.0 198.51.100.1 10) so the edge router restores a valid Gateway of Last Resort.',
    verify: 'show ip interface brief; show ip route 0.0.0.0; ping 8.8.8.8; traceroute 1.1.1.1.',
    nodes: [
      { id: 'lan', label: 'Office Staff & Printer', ip: '192.168.10.0/24', kind: 'client', x: 105, y: 270 },
      { id: 'files', label: 'Local File Server', ip: '192.168.10.50', kind: 'server', x: 295, y: 305 },
      { id: 'r1', label: 'Edge Router R1', ip: 'G0/1 WAN DOWN', kind: 'router', x: 475, y: 215 },
      { id: 'isp', label: 'ISP / Internet', ip: '203.0.113.1', kind: 'cloud', x: 665, y: 245 },
    ],
    links: [
      ['lan', 'files'],
      ['lan', 'r1'],
      ['r1', 'isp'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Confirm internal LAN connectivity to the local file server and default gateway, then test external IP reachability.',
        overlayText:
          'Local file server (192.168.10.50) and gateway (192.168.10.1) reply immediately, but external ping to 8.8.8.8 fails at R1.',
        commands: ['ping 192.168.10.50', 'ping 192.168.10.1', 'ping 8.8.8.8'],
        sampleOutput:
          'Reply from 192.168.10.50: bytes=32 time<1ms TTL=128\nReply from 192.168.10.1: bytes=32 time=1ms TTL=255\nPinging 8.8.8.8:\nReply from 192.168.10.1: Destination net unreachable.',
        guidance:
          '"Destination net unreachable" returned directly by 192.168.10.1 proves the LAN is healthy and the fault sits at or beyond Edge Router R1.',
        badge: 'request',
        tagTitle: 'LAN OK · WAN DEAD',
        tagDetail: 'R1: Net Unreachable',
        fromNodeId: 'lan',
        toNodeId: 'r1',
      },
      {
        no: 2,
        instruction:
          'Check WAN interface physical/protocol status on Edge Router R1 with show ip interface brief.',
        overlayText:
          'Primary ISP handoff Gi0/1 (203.0.113.2) is down/down due to an upstream ISP fiber/modem outage, while Standby ISP2 on Gi0/2 is up/up!',
        commands: ['show ip interface brief', 'show interfaces g0/1 | include line protocol'],
        sampleOutput:
          'Interface              IP-Address      OK? Method Status                Protocol\nGigabitEthernet0/0     192.168.10.1    YES NVRAM  up                    up\nGigabitEthernet0/1     203.0.113.2     YES NVRAM  down                  down\nGigabitEthernet0/2     198.51.100.2    YES NVRAM  up                    up',
        guidance:
          'Gi0/1 lost Layer 1/Layer 2 carrier from the primary ISP ONT/modem, automatically removing its static route from the routing table.',
        badge: 'dns',
        tagTitle: 'ISP1 LINK DOWN',
        tagDetail: 'Gi0/1 down/down',
        fromNodeId: 'r1',
        toNodeId: 'isp',
      },
      {
        no: 3,
        instruction:
          'Inspect R1\'s routing table to check whether a Gateway of Last Resort (0.0.0.0/0) is installed.',
        overlayText:
          'Gateway of last resort is not set! No backup default route was configured for Secondary ISP2 on Gi0/2.',
        commands: ['show ip route | include Gateway|0.0.0.0', 'show running-config | include ip route'],
        sampleOutput:
          'Gateway of last resort is not set\n\n! Running-config:\nip route 0.0.0.0 0.0.0.0 GigabitEthernet0/1 203.0.113.1',
        guidance:
          'Because Gi0/1 went down/down and no floating backup default route existed via Gi0/2 (198.51.100.1), R1 has zero routes to the internet.',
        badge: 'tcp',
        tagTitle: 'NO DEFAULT ROUTE',
        tagDetail: 'Gateway Not Set',
        fromNodeId: 'r1',
        toNodeId: 'lan',
      },
      {
        no: 4,
        instruction:
          'Configure a floating backup default route via ISP2 (198.51.100.1) with NAT overload while ISP1 repairs the primary circuit.',
        overlayText:
          'Gateway of Last Resort now points to 198.51.100.1 (ISP2) — websites and cloud email load immediately across the office!',
        commands: [
          'configure terminal',
          ' ip route 0.0.0.0 0.0.0.0 198.51.100.1 10',
          ' ip nat inside source list LAN-NAT interface g0/2 overload',
          ' end',
          'show ip route 0.0.0.0',
        ],
        sampleOutput:
          'Gateway of last resort is 198.51.100.1 to network 0.0.0.0\nS*    0.0.0.0/0 [10/0] via 198.51.100.1, GigabitEthernet0/2\nPing 8.8.8.8: !!!!! (100% success)',
        guidance:
          'With AD 10, the backup ISP2 default route takes over immediately while Gi0/1 is down and automatically yields back to ISP1 (AD 1) once carrier returns.',
        badge: 'response',
        tagTitle: 'WAN RESTORED',
        tagDetail: 'Failover Default Active',
        fromNodeId: 'lan',
        toNodeId: 'isp',
        pathNodeIds: ['lan', 'r1', 'isp'],
      },
    ],
    sequenceFlow: {
      id: 's36-f1',
      stepNo: 1,
      prompt: 'Do Local LAN File Servers & Gateway 192.168.10.1 Respond?',
      detail: 'Separate an internal LAN outage from an edge/ISP outage.',
      commands: ['ping 192.168.10.50', 'ping 192.168.10.1'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's36-f2-no',
            stepNo: 1,
            prompt: 'Troubleshoot Core LAN Switch / Gateway Failure',
            detail: 'Check switch uplinks, SVIs, and DHCP scope.',
            commands: ['show interfaces status'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's36-f2-yes',
            stepNo: 2,
            prompt: 'Is Primary WAN Interface Gi0/1 UP/UP With a Default Route?',
            detail: 'Check ISP handoff carrier and Gateway of Last Resort.',
            commands: ['show ip interface brief', 'show ip route 0.0.0.0'],
            branches: {
              no: {
                label: 'NO (WAN Down)',
                node: {
                  id: 's36-f3-no',
                  stepNo: 4,
                  prompt: 'Restore ISP Modem Carrier or Fail Over to Backup WAN',
                  detail: 'Add floating default route (AD 10) via backup ISP2.',
                  commands: ['ip route 0.0.0.0 0.0.0.0 198.51.100.1 10'],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's36-f3-yes',
                  stepNo: 3,
                  prompt: 'Check ISP Next-Hop Ping, NAT Translations & DNS',
                  detail: 'Verify upstream ISP routing beyond the local handoff.',
                  commands: ['ping 203.0.113.1', 'show ip nat statistics'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 37 (4 STEPS — Hidden title: Overloaded 2.4 GHz AP channel & co-channel interference)
  // =========================================================================
  {
    id: 'scenario-37',
    number: 37,
    hiddenTitle: 'Overloaded 2.4 GHz AP channel & co-channel interference',
    symptom:
      'Laptops in the conference room lose their internet connection or buffer constantly during big team meetings, even though the Wi-Fi icon shows full bars.',
    diagnosis:
      'Wi-Fi "bars" only display beacon signal strength (RSSI), not airtime capacity. The conference room AP has its 5 GHz radio administratively disabled, forcing all 48 meeting laptops onto a single 20 MHz 2.4 GHz channel (Channel 6) at 91% airtime utilization and severe co-channel contention.',
    fix: 'Enable the 802.11a/n/ac/ax 5 GHz radio on the conference room AP, enable Band Select so dual-band laptops prefer 5 GHz, and enable RRM Dynamic Channel Assignment (DCA) and Client Load Balancing on the WLC.',
    verify: 'show ap summary; show ap auto-rf 802.11a Conf-AP01; show client summary.',
    nodes: [
      { id: 'laptops', label: '48 Meeting Laptops', ip: 'RSSI -50 dBm (Full Bars)', kind: 'client', x: 105, y: 270 },
      { id: 'ap1', label: 'Conf-AP01', ip: '2.4G Ch 6 (91% Util)', kind: 'switch', x: 315, y: 220 },
      { id: 'wlc', label: 'Cisco WLC-2504', ip: '10.10.99.5', kind: 'router', x: 515, y: 220 },
      { id: 'net', label: 'Corp / Cloud Apps', ip: 'Video & Web', kind: 'cloud', x: 675, y: 255 },
    ],
    links: [
      ['laptops', 'ap1'],
      ['ap1', 'wlc'],
      ['wlc', 'net'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check wireless client distribution and radio association counts on the Wireless LAN Controller (WLC).',
        overlayText:
          'All 48 meeting-room laptops are piled onto Conf-AP01\'s 802.11b/g/n (2.4 GHz) slot, with zero clients on 5 GHz!',
        commands: ['show ap summary', 'show client summary'],
        sampleOutput:
          'AP Name      Slots  AP Model   Ethernet MAC       Location          Clients\nConf-AP01     2     9120AXI    68ca.e411.2290     Boardroom-2F      48 (2.4G: 48 | 5G: 0)\nHall-AP02     2     9120AXI    68ca.e411.2310     Hallway-2F        4  (2.4G: 1  | 5G: 3)',
        guidance:
          'Full signal bars only mean the AP\'s transmitter is close by—48 high-throughput laptops sharing one half-duplex 2.4 GHz radio causes massive CSMA/CA airtime contention.',
        badge: 'request',
        tagTitle: '48 CLIENTS ON 2.4G',
        tagDetail: '0 Clients on 5 GHz',
        fromNodeId: 'laptops',
        toNodeId: 'ap1',
      },
      {
        no: 2,
        instruction:
          'Inspect 2.4 GHz channel utilization and co-channel interference metrics on Conf-AP01.',
        overlayText:
          'Channel 6 shows 91% channel utilization and high retry/noise levels from neighboring APs and Bluetooth devices.',
        commands: ['show ap auto-rf 802.11b Conf-AP01'],
        sampleOutput:
          'RF Parameters for Conf-AP01 (802.11b/g/n 2.4 GHz):\n  Current Channel............... 6 (Static - DCA Disabled)\n  Channel Utilization........... 91% (RX: 64%, TX: 21%, Interference: 6%)\n  Frame Retry Rate.............. 43%',
        guidance:
          'Once 802.11 airtime utilization exceeds ~65–70%, collisions and retransmissions spike exponentially, causing constant video buffering and drops.',
        badge: 'dns',
        tagTitle: '91% AIRTIME UTIL',
        tagDetail: 'Ch 6 Saturated (43% Retry)',
        fromNodeId: 'ap1',
        toNodeId: 'wlc',
      },
      {
        no: 3,
        instruction:
          'Check the 5 GHz (802.11a/n/ac/ax) radio operational state and WLAN Band Select policy on the WLC.',
        overlayText:
          'Conf-AP01\'s 5 GHz radio is Administratively Disabled, and WLAN Band Select / Load Balancing are turned off!',
        commands: ['show ap config 802.11a Conf-AP01 | include Admin|Operational', 'show wlan 1 | include Band|Load'],
        sampleOutput:
          'Admin State...................................... Disabled\nOperational State................................ Down\nBand Select...................................... Disabled\nClient Load Balancing............................ Disabled',
        guidance:
          'With 5 GHz disabled on Conf-AP01, every laptop in the room was forced onto the narrow 2.4 GHz spectrum.',
        badge: 'tcp',
        tagTitle: '5 GHZ RADIO OFF',
        tagDetail: 'Admin State: Disabled',
        fromNodeId: 'wlc',
        toNodeId: 'ap1',
      },
      {
        no: 4,
        instruction:
          'Enable the 5 GHz radio on Conf-AP01, turn on RRM auto channel assignment, and enable Band Select and Load Balancing on WLAN 1.',
        overlayText:
          '42 dual-band laptops steer cleanly onto 5 GHz (Ch 36/149) and overflow balances to Hall-AP02 — airtime drops to 24%!',
        commands: [
          'config 802.11a enable Conf-AP01',
          'config 802.11b channel global auto',
          'config wlan band-select allow enable 1',
          'config wlan load-balance allow enable 1',
        ],
        sampleOutput:
          'Conf-AP01 Clients: 36 total (2.4G: 3 [Util 18%] | 5G Ch 36: 33 [Util 24%])\nHall-AP02 Clients: 16 total (Load-balanced overflow)\nMeeting latency: 4 ms · 0% packet loss',
        guidance:
          '5 GHz provides abundant non-overlapping channels and far higher capacity, eliminating conference-room airtime starvation.',
        badge: 'response',
        tagTitle: '5 GHZ & RRM ACTIVE',
        tagDetail: 'Airtime Util 24% · Smooth',
        fromNodeId: 'laptops',
        toNodeId: 'net',
        pathNodeIds: ['laptops', 'ap1', 'wlc', 'net'],
      },
    ],
    sequenceFlow: {
      id: 's37-f1',
      stepNo: 1,
      prompt: 'Are Too Many Clients Crowded Onto One AP Radio (2.4 GHz)?',
      detail: 'Full Wi-Fi bars only measure RSSI, not channel airtime!',
      commands: ['show ap summary', 'show ap auto-rf 802.11b Conf-AP01'],
      branches: {
        no: {
          label: 'NO (<20% Util)',
          node: {
            id: 's37-f2-no',
            stepNo: 1,
            prompt: 'Check Switch Uplink Speed/Duplex or WAN Bandwidth',
            detail: 'Inspect AP PoE switchport errors and WAN saturation.',
            commands: ['show interfaces g1/0/5'],
          },
        },
        yes: {
          label: 'YES (91% Util)',
          node: {
            id: 's37-f2-yes',
            stepNo: 3,
            prompt: 'Is the 5 GHz Radio Enabled With Band Select & Load Balancing?',
            detail: 'Check 802.11a radio admin state and WLAN steering.',
            commands: ['show ap config 802.11a Conf-AP01'],
            branches: {
              no: {
                label: 'NO (5 GHz Off)',
                node: {
                  id: 's37-f3-no',
                  stepNo: 4,
                  prompt: 'Enable 5 GHz Radio, Band Select, DCA & Load Balancing',
                  detail: 'Steer dual-band laptops onto clean 5 GHz channels.',
                  commands: [
                    'config 802.11a enable Conf-AP01',
                    'config wlan band-select allow enable 1',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's37-f3-yes',
                  stepNo: 4,
                  prompt: 'Add Secondary High-Density AP & Lower Tx Power',
                  detail: 'Split large boardroom into smaller 5 GHz cells.',
                  commands: ['config 802.11a txPower global auto'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 38 (5 STEPS — Hidden title: IPsec VPN IKE Phase 1/2 mismatch & pre-shared key error)
  // =========================================================================
  {
    id: 'scenario-38',
    number: 38,
    hiddenTitle: 'IPsec VPN IKE Phase 1/2 mismatch & pre-shared key error',
    symptom:
      "Remote employees working from home can browse normal websites, but they cannot open the company's internal payroll or file system.",
    diagnosis:
      'Split-tunnel internet traffic routes directly out the remote worker\'s home ISP, while corporate traffic (10.20.0.0/16) requires the IPsec VPN tunnel to HQ-VPN-R1 (203.0.113.1). After a password rotation, the IKE pre-shared key (PSK) on the HQ gateway did not match the remote peer/profile, causing IKE Phase 1 negotiation to fail in MM_KEY_EXCH.',
    fix: 'Align the IKE pre-shared key (or certificate profile) and Phase 2 transform-set on the VPN headend router, clear stale IKE/IPsec SAs, and verify QM_IDLE ACTIVE with incrementing encaps/decaps counters.',
    verify: 'show crypto isakmp sa; show crypto ipsec sa; ping 10.20.10.25 source 10.99.0.10.',
    nodes: [
      { id: 'remote', label: 'Remote Worker', ip: 'VPN Pool 10.99.0.10', kind: 'client', x: 105, y: 270 },
      { id: 'inet', label: 'Public Internet', ip: 'Split-Tunnel Web OK', kind: 'cloud', x: 300, y: 180 },
      { id: 'hqr1', label: 'HQ VPN Gateway', ip: '203.0.113.1', kind: 'router', x: 495, y: 225 },
      { id: 'payroll', label: 'Payroll & File Srv', ip: '10.20.10.25', kind: 'server', x: 675, y: 265 },
    ],
    links: [
      ['remote', 'inet'],
      ['inet', 'hqr1'],
      ['hqr1', 'payroll'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify public internet connectivity and confirm the HQ VPN Gateway public IP (203.0.113.1) is reachable across the internet.',
        overlayText:
          'Public websites load fine via split tunneling and 203.0.113.1 responds to ping, isolating the fault to the VPN tunnel.',
        commands: ['ping 203.0.113.1', 'ping 10.20.10.25'],
        sampleOutput:
          'Pinging 203.0.113.1: Reply bytes=32 time=18ms TTL=248\nPinging 10.20.10.25 (Internal Payroll): Request timed out.',
        guidance:
          'Split-tunnel clients only encrypt internal corporate subnets (10.20.0.0/16); public web browsing working proves the user\'s home Wi-Fi is fine.',
        badge: 'request',
        tagTitle: 'PUBLIC IP OK',
        tagDetail: '203.0.113.1 Reachable',
        fromNodeId: 'remote',
        toNodeId: 'hqr1',
        pathNodeIds: ['remote', 'inet', 'hqr1'],
      },
      {
        no: 2,
        instruction:
          'Check IKE Phase 1 Security Associations on HQ VPN Gateway with show crypto isakmp sa.',
        overlayText:
          'IKE Phase 1 never reaches QM_IDLE — sessions repeatedly stall in MM_KEY_EXCH / MM_NO_STATE and tear down!',
        commands: ['show crypto isakmp sa'],
        sampleOutput:
          'IPv4 Crypto ISAKMP SA\ndst             src             state          conn-id status\n203.0.113.1     198.51.100.44   MM_KEY_EXCH       1042 ACTIVE (deleted)',
        guidance:
          'Healthy IKEv1 Phase 1 tunnels must reach state QM_IDLE. Stalling at MM_KEY_EXCH points directly to a pre-shared key or DH group mismatch.',
        badge: 'dns',
        tagTitle: 'IKE PHASE 1 FAIL',
        tagDetail: 'Stuck in MM_KEY_EXCH',
        fromNodeId: 'hqr1',
        toNodeId: 'inet',
      },
      {
        no: 3,
        instruction:
          'Inspect HQ router crypto syslog messages and IKE keyring configuration to pinpoint why Phase 1 failed.',
        overlayText:
          'Syslog reports "%CRYPTO-4-IKMP_BAD_MESSAGE: Sanity check failed" due to a mistyped pre-shared key after yesterday\'s rotation.',
        commands: ['show logging | include CRYPTO|IKMP', 'show running-config | section crypto isakmp'],
        sampleOutput:
          '%CRYPTO-6-IKMP_MODE_FAILURE: Processing of Main mode failed with peer at 198.51.100.44 (Pre-shared key mismatch)\n!\ncrypto isakmp key CorpVPN#2025!Old address 0.0.0.0 0.0.0.0',
        guidance:
          'When pre-shared keys differ, hash authentication fails during Main Mode messages 5/6 (`MM_KEY_EXCH`), preventing Phase 2 IPsec SAs from ever building.',
        badge: 'tcp',
        tagTitle: 'PSK MISMATCH',
        tagDetail: 'Stale IKE Key on HQ-R1',
        fromNodeId: 'hqr1',
        toNodeId: 'remote',
        pathNodeIds: ['hqr1', 'inet', 'remote'],
      },
      {
        no: 4,
        instruction:
          'Update the matching pre-shared key on HQ VPN Gateway and clear hung crypto Security Associations.',
        overlayText:
          'Updating the IKE keyring to the current rotated secret and clearing stale half-open ISAKMP sessions.',
        commands: [
          'configure terminal',
          ' no crypto isakmp key CorpVPN#2025!Old address 0.0.0.0 0.0.0.0',
          ' crypto isakmp key CorpVPN#2026!Prod address 0.0.0.0 0.0.0.0',
          ' end',
          'clear crypto isakmp',
        ],
        sampleOutput:
          'ISAKMP SA table cleared — renegotiating Phase 1 and Phase 2 with remote peers...',
        guidance:
          'Both VPN peers must share the exact same pre-shared secret (or trust the same PKI CA certificate) as well as matching encryption, hash, and DH group.',
        badge: 'request',
        tagTitle: 'PSK UPDATED',
        tagDetail: 'Renegotiating IKE/IPsec',
        fromNodeId: 'remote',
        toNodeId: 'hqr1',
        pathNodeIds: ['remote', 'inet', 'hqr1'],
      },
      {
        no: 5,
        instruction:
          'Verify Phase 1 (QM_IDLE) and Phase 2 IPsec encapsulation/decapsulation counters while opening the internal payroll server.',
        overlayText:
          'Phase 1 is QM_IDLE ACTIVE and show crypto ipsec sa shows incrementing encrypted ESP packets to 10.20.10.25!',
        commands: ['show crypto isakmp sa', 'show crypto ipsec sa | include ident|pkts encaps|pkts decaps'],
        sampleOutput:
          '203.0.113.1     198.51.100.44   QM_IDLE           1048 ACTIVE\n   local  ident (addr/mask/prot/port): (10.20.0.0/255.255.0.0/0/0)\n   #pkts encaps: 184, #pkts encrypt: 184, #pkts decaps: 181, #pkts decrypt: 181',
        guidance:
          'Both #pkts encaps and #pkts decaps incrementing together confirms bidirectional ESP tunnel traffic is flowing cleanly to the internal servers.',
        badge: 'response',
        tagTitle: 'TUNNEL ESTABLISHED',
        tagDetail: 'QM_IDLE · ESP Encaps/Decaps',
        fromNodeId: 'remote',
        toNodeId: 'payroll',
        pathNodeIds: ['remote', 'inet', 'hqr1', 'payroll'],
      },
    ],
    sequenceFlow: {
      id: 's38-f1',
      stepNo: 1,
      prompt: 'Is HQ VPN Gateway Public IP (203.0.113.1) Reachable on UDP 500/4500?',
      detail: 'Confirm ISP transport before debugging IPsec parameters.',
      commands: ['ping 203.0.113.1'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's38-f2-no',
            stepNo: 1,
            prompt: 'Fix Upstream Firewall Blocking UDP 500 / 4500 / ESP',
            detail: 'Permit ISAKMP and NAT-T on perimeter edge ACL.',
            commands: ['permit udp any host 203.0.113.1 eq isakmp non500-isakmp'],
          },
        },
        yes: {
          label: 'YES',
          node: {
            id: 's38-f2-yes',
            stepNo: 2,
            prompt: 'Does IKE Phase 1 Reach QM_IDLE (ACTIVE)?',
            detail: 'Check MM_KEY_EXCH or MM_NO_STATE failures.',
            commands: ['show crypto isakmp sa', 'show logging | include IKMP'],
            branches: {
              no: {
                label: 'NO (MM_KEY_EXCH)',
                node: {
                  id: 's38-f3-no',
                  stepNo: 4,
                  prompt: 'Align Pre-Shared Key & Phase 1 Policy (AES/SHA/DH)',
                  detail: 'Match PSK on HQ headend and clear crypto isakmp.',
                  commands: ['crypto isakmp key <secret> address ...', 'clear crypto isakmp'],
                },
              },
              yes: {
                label: 'YES (Phase 1 OK)',
                node: {
                  id: 's38-f3-yes',
                  stepNo: 5,
                  prompt: 'Verify Phase 2 Transform-Set, Crypto ACL & NAT Exemption',
                  detail: 'Confirm #pkts encaps and #pkts decaps both increment.',
                  commands: ['show crypto ipsec sa'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 39 (4 STEPS — Hidden title: Damaged Cat6 patch cable / faulty wall-jack termination (Layer 1))
  // =========================================================================
  {
    id: 'scenario-39',
    number: 39,
    hiddenTitle: 'Damaged Cat6 patch cable / faulty wall-jack termination (Layer 1)',
    symptom:
      'One employee\'s desk computer says "No Internet," while the coworker sitting right next to them works completely fine.',
    diagnosis:
      'Because the neighboring desk on the same switch and VLAN works normally, DHCP, routing, and WAN connectivity are healthy. Physical Layer 1 inspection and Cisco IOS TDR (Time Domain Reflectometry) on switchport Gi1/0/12 reveal an open/broken copper pair 3 meters from the wall jack caused by a rolling desk chair crushing the user\'s Cat6 patch cord.',
    fix: 'Replace the damaged Cat6 desk patch cable (or re-punch the loose RJ-45 keystone wall jack), clear interface error counters, and confirm Gi1/0/12 negotiates 1000Mb/s Full-duplex with zero CRC/input errors.',
    verify: 'show interfaces g1/0/12 status; test cable-diagnostics tdr interface g1/0/12; show interfaces g1/0/12.',
    nodes: [
      { id: 'desk12', label: 'Affected Desk PC', ip: 'Wall Jack #12 (No Link)', kind: 'client', x: 105, y: 210 },
      { id: 'desk11', label: 'Neighbor Desk PC', ip: '192.168.10.41 (Online)', kind: 'client', x: 115, y: 325 },
      { id: 'sw1', label: 'Floor Switch SW1', ip: 'Gi1/0/12 vs Gi1/0/11', kind: 'switch', x: 395, y: 245 },
      { id: 'r1', label: 'Core Router / WAN', ip: '192.168.10.1', kind: 'router', x: 660, y: 245 },
    ],
    links: [
      ['desk12', 'sw1'],
      ['desk11', 'sw1'],
      ['sw1', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Compare switchport status between the working neighbor (Gi1/0/11) and the affected desk (Gi1/0/12) on Floor Switch SW1.',
        overlayText:
          'Neighbor port Gi1/0/11 is connected at a-1000/a-full in VLAN 10, while affected port Gi1/0/12 is flapping notconnect!',
        commands: ['show interfaces status | include Gi1/0/11|Gi1/0/12'],
        sampleOutput:
          'Port         Name               Status       Vlan       Duplex  Speed Type\nGi1/0/11     Desk-204A          connected    10         a-full  a-1000 10/100/1000BaseTX\nGi1/0/12     Desk-204B          notconnect   10           auto   auto 10/100/1000BaseTX',
        guidance:
          'Both ports share identical VLAN 10 configuration and no err-disabled flags—pointing straight to a Layer 1 physical cable, wall jack, or NIC fault.',
        badge: 'request',
        tagTitle: 'LAYER 1 NOTCONNECT',
        tagDetail: 'Gi1/0/12 No Carrier',
        fromNodeId: 'desk12',
        toNodeId: 'sw1',
      },
      {
        no: 2,
        instruction:
          'Inspect physical error counters and link flap history on Gi1/0/12 with show interfaces g1/0/12.',
        overlayText:
          'Before dropping completely, Gi1/0/12 accumulated 14,820 input errors, 9,412 CRCs, and 38 carrier transitions.',
        commands: ['show interfaces g1/0/12 | include line protocol|input errors|CRC'],
        sampleOutput:
          'GigabitEthernet1/0/12 is down, line protocol is down (notconnect)\n  14820 input errors, 9412 CRC, 318 frame, 0 overrun, 0 ignored',
        guidance:
          'High CRC errors paired with carrier drops on an auto/auto Gigabit port indicate damaged copper twisted pairs or loose punch-down pins.',
        badge: 'dns',
        tagTitle: '9,412 CRC ERRORS',
        tagDetail: 'Damaged Copper Pair',
        fromNodeId: 'sw1',
        toNodeId: 'desk12',
      },
      {
        no: 3,
        instruction:
          'Run Cisco IOS Time Domain Reflectometry (TDR) cable diagnostics on Gi1/0/12 to pinpoint where the copper break sits.',
        overlayText:
          'TDR measures 42 meters to the desk wall jack and detects Pair B "Open" near the far end (crushed desk patch cord)!',
        commands: [
          'test cable-diagnostics tdr interface g1/0/12',
          'show cable-diagnostics tdr interface g1/0/12',
        ],
        sampleOutput:
          'Interface   Speed   Local Pair  Pair Length    Remote Pair  Pair Status\n---------   -----   ----------  -------------  -----------  -----------\nGi1/0/12    auto    Pair A      45   +/- 2 m   Pair B       Normal\n                    Pair B      42   +/- 2 m   N/A          Open\n                    Pair C      45   +/- 2 m   Pair D       Normal\n                    Pair D      45   +/- 2 m   Pair C       Normal',
        guidance:
          '1000BASE-T requires all 4 twisted pairs (A, B, C, D). An Open fault 42m out (just past the 40m horizontal wall run) isolates the break to the user\'s 3m desk patch cable.',
        badge: 'tcp',
        tagTitle: 'TDR: PAIR B OPEN',
        tagDetail: 'Break at 42m (Desk Cord)',
        fromNodeId: 'sw1',
        toNodeId: 'desk12',
      },
      {
        no: 4,
        instruction:
          'Swap in a certified Cat6 desk patch cable, clear interface counters on Gi1/0/12, and confirm full Gigabit link and DHCP/web access.',
        overlayText:
          'Gi1/0/12 comes up immediately at 1000Mb/s Full-duplex with 0 CRC errors — employee PC gets IP 192.168.10.42 and is back online!',
        commands: [
          'clear counters g1/0/12',
          'show interfaces g1/0/12 status',
          'show interfaces g1/0/12 | include line protocol|CRC',
        ],
        sampleOutput:
          'Gi1/0/12     Desk-204B          connected    10         a-full  a-1000 10/100/1000BaseTX\nGigabitEthernet1/0/12 is up, line protocol is up (connected)\n  0 input errors, 0 CRC, 0 frame',
        guidance:
          'Always start single-user outages at Layer 1 (patch cord, wall jack, switchport LED, and TDR) before changing any router or VLAN settings.',
        badge: 'response',
        tagTitle: '1000/FULL RESTORED',
        tagDetail: '0 CRC · Desk PC Online',
        fromNodeId: 'desk12',
        toNodeId: 'r1',
        pathNodeIds: ['desk12', 'sw1', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's39-f1',
      stepNo: 1,
      prompt: 'Is Affected Switchport Gi1/0/12 Connected (UP/UP) Like Neighbor Gi1/0/11?',
      detail: 'Compare against working coworker port on the same switch.',
      commands: ['show interfaces status | include Gi1/0/11|Gi1/0/12'],
      branches: {
        no: {
          label: 'NO (notconnect / CRCs)',
          node: {
            id: 's39-f2-no',
            stepNo: 3,
            prompt: 'Run IOS TDR Cable Test & Inspect Desk Patch Cord / Wall Jack',
            detail: 'Locate Open or Shorted copper pair distance in meters.',
            commands: [
              'test cable-diagnostics tdr interface g1/0/12',
              'show cable-diagnostics tdr interface g1/0/12',
            ],
            next: {
              id: 's39-f3-fix',
              stepNo: 4,
              prompt: 'Replace Damaged Cat6 Patch Cable & Clear Counters',
              detail: 'Confirm a-full / a-1000 and 0 CRC errors.',
              commands: ['clear counters g1/0/12', 'show interfaces g1/0/12 status'],
            },
          },
        },
        yes: {
          label: 'YES (Link UP/UP)',
          node: {
            id: 's39-f2-yes',
            stepNo: 2,
            prompt: 'Check Access VLAN Assignment & Host IP / Static DNS Settings',
            detail: 'Verify switchport access vlan 10 and ipconfig /all.',
            commands: ['show interfaces g1/0/12 switchport', 'ipconfig /all'],
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 40 (5 STEPS — Hidden title: WAN uplink congestion without LLQ QoS priority queuing)
  // =========================================================================
  {
    id: 'scenario-40',
    number: 40,
    hiddenTitle: 'WAN uplink congestion without LLQ QoS priority queuing',
    symptom:
      'Video meetings freeze and voices sound robotic every afternoon, even though regular web pages eventually load.',
    diagnosis:
      'A scheduled 2:00 PM cloud backup saturates the 100 Mbps WAN uplink (txload 255/255) on Edge Router R1. Because Gi0/1 uses default FIFO queuing with no QoS service-policy attached, real-time RTP voice (DSCP EF) and video (DSCP AF41) packets suffer >180 ms queuing jitter and heavy tail drops alongside bulk TCP backup traffic.',
    fix: 'Configure an MQC QoS policy with Low Latency Queuing (priority percent 30) for DSCP EF/AF41 real-time voice/video and bandwidth policing/scavenger queuing for bulk backup traffic, then apply service-policy output WAN-QOS on the WAN interface.',
    verify: 'show policy-map interface g0/1; show interfaces g0/1 | include txload|drops.',
    nodes: [
      { id: 'conf', label: 'Video Call Room', ip: 'RTP Voice/Video (EF/AF41)', kind: 'client', x: 105, y: 210 },
      { id: 'nas', label: 'Backup NAS Server', ip: '192.168.10.200 (98 Mbps)', kind: 'server', x: 115, y: 325 },
      { id: 'r1', label: 'Edge Router R1', ip: 'G0/1 FIFO Drops!', kind: 'router', x: 405, y: 235 },
      { id: 'cloud', label: 'Zoom/Teams & Cloud', ip: '100 Mbps WAN', kind: 'cloud', x: 665, y: 245 },
    ],
    links: [
      ['conf', 'r1'],
      ['nas', 'r1'],
      ['r1', 'cloud'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check WAN interface transmit utilization (txload) and output queue drops during the afternoon slowdown.',
        overlayText:
          'Edge Router R1\'s 100 Mbps WAN uplink Gi0/1 is pegged at txload 255/255 (100% saturated) with 52,410 output queue drops!',
        commands: ['show interfaces g0/1 | include reliability|Output queue|5 minute output'],
        sampleOutput:
          '     reliability 255/255, txload 255/255, rxload 42/255\n  Output queue: 40/40 (size/max) — Total output drops: 52410\n  5 minute output rate 99482000 bits/sec, 8420 packets/sec',
        guidance:
          'TCP web pages survive packet drops via retransmission, whereas real-time UDP voice/video turns robotic and freezes whenever latency exceeds 150 ms or loss exceeds 1%.',
        badge: 'request',
        tagTitle: 'WAN 100% SATURATED',
        tagDetail: 'txload 255/255 · 52k Drops',
        fromNodeId: 'nas',
        toNodeId: 'r1',
      },
      {
        no: 2,
        instruction:
          'Inspect NetFlow top talkers on R1 to identify what traffic is saturating the WAN every afternoon.',
        overlayText:
          'Backup NAS 192.168.10.200 kicks off an unthrottled 96 Mbps offsite cloud backup at 14:00 daily.',
        commands: ['show ip cache flow | include 192.168.10.200'],
        sampleOutput:
          'SrcIf         SrcIPaddress    DstIf         DstIPaddress    Pr SrcP DstP  Pkts    Bytes/Sec\nGi0/0         192.168.10.200  Gi0/1         198.51.100.50   06 C412 01BB  984K    12,100,000 (~96.8 Mbps)',
        guidance:
          'Greedy multi-stream TCP uploads fill the router\'s FIFO buffer completely ("bufferbloat"), starving interactive voice and video packets.',
        badge: 'dns',
        tagTitle: 'TOP TALKER FOUND',
        tagDetail: 'NAS Backup Taking 97 Mbps',
        fromNodeId: 'nas',
        toNodeId: 'cloud',
        pathNodeIds: ['nas', 'r1', 'cloud'],
      },
      {
        no: 3,
        instruction:
          'Check queueing strategy and attached QoS service policies on WAN interface Gi0/1.',
        overlayText:
          'Gi0/1 runs pure FIFO (First-In, First-Out) queuing with zero QoS policy-map protecting EF/AF41 real-time traffic!',
        commands: ['show interfaces g0/1 | include Queueing', 'show policy-map interface g0/1'],
        sampleOutput:
          '  Queueing strategy: fifo\n! show policy-map interface g0/1: (No service-policy attached)',
        guidance:
          'Under FIFO, a tiny 160-byte VoIP RTP packet must wait behind dozens of 1500-byte NAS backup frames or gets tail-dropped when the queue hits 40/40.',
        badge: 'tcp',
        tagTitle: 'FIFO · NO QOS',
        tagDetail: 'Voice Queued Behind Backup',
        fromNodeId: 'conf',
        toNodeId: 'r1',
      },
      {
        no: 4,
        instruction:
          'Create an LLQ QoS policy-map (priority queue for DSCP EF/AF41, scavenger bandwidth limit for bulk backups) and attach it outbound on Gi0/1.',
        overlayText:
          'Applying Low Latency Queuing (LLQ) on Gi0/1 so voice and video packets bypass bulk backup queues immediately.',
        commands: [
          'class-map match-any REALTIME-MEDIA',
          ' match dscp ef af41 cs4',
          'policy-map WAN-QOS',
          ' class REALTIME-MEDIA',
          '  priority percent 30',
          ' class class-default',
          '  fair-queue',
          'interface g0/1',
          ' service-policy output WAN-QOS',
        ],
        sampleOutput:
          'Service-policy output: WAN-QOS attached to GigabitEthernet0/1 (Queueing strategy: Class-based queueing)',
        guidance:
          'LLQ (priority percent 30) gives real-time voice/video a strict hardware priority queue up to 30 Mbps while fair-queue smoothly shares remaining bandwidth.',
        badge: 'request',
        tagTitle: 'LLQ QOS APPLIED',
        tagDetail: 'EF/AF41 Priority 30%',
        fromNodeId: 'r1',
        toNodeId: 'cloud',
      },
      {
        no: 5,
        instruction:
          'Verify priority-queue packet matches and confirm zero voice/video packet drops during active backup transfers.',
        overlayText:
          'REALTIME-MEDIA priority queue shows 0 packet drops and <6 ms jitter even while the NAS backup runs in the background!',
        commands: ['show policy-map interface g0/1 | include Class-map|Priority|pkts matched|drops'],
        sampleOutput:
          '    Class-map: REALTIME-MEDIA (match-any)\n      48210 packets, 14820400 bytes\n      Priority: 30% (30000 kbps), burst bytes 750000, (total drops) 0\n    Class-map: class-default (match-any) — Fair-queue active',
        guidance:
          'Voice and video calls stay crystal clear all afternoon while bulk backups safely utilize unused WAN capacity without causing bufferbloat.',
        badge: 'response',
        tagTitle: '0 MEDIA DROPS',
        tagDetail: 'Calls Smooth · Backup Runs',
        fromNodeId: 'conf',
        toNodeId: 'cloud',
        pathNodeIds: ['conf', 'r1', 'cloud'],
      },
    ],
    sequenceFlow: {
      id: 's40-f1',
      stepNo: 1,
      prompt: 'Is the WAN Uplink Saturated (txload 255/255) With Output Drops?',
      detail: 'Check 5-minute output rate and output queue tail drops.',
      commands: ['show interfaces g0/1 | include txload|drops'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's40-f2-no',
            stepNo: 1,
            prompt: 'Check Wi-Fi Interference or ISP Upstream Jitter',
            detail: 'Run pathping / MTR to isolate ISP hop latency.',
            commands: ['traceroute 8.8.8.8'],
          },
        },
        yes: {
          label: 'YES (Saturated)',
          node: {
            id: 's40-f2-yes',
            stepNo: 3,
            prompt: 'Is an Outbound LLQ QoS Policy Attached to Gi0/1?',
            detail: 'Identify bulk top-talker and check show policy-map interface.',
            commands: ['show ip cache flow', 'show policy-map interface g0/1'],
            branches: {
              no: {
                label: 'NO (FIFO Only)',
                node: {
                  id: 's40-f3-no',
                  stepNo: 4,
                  prompt: 'Attach LLQ QoS Policy (priority percent 30 for EF/AF41)',
                  detail: 'Prioritize real-time RTP media and reschedule/shape backups.',
                  commands: [
                    'priority percent 30',
                    'service-policy output WAN-QOS',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's40-f3-yes',
                  stepNo: 5,
                  prompt: 'Verify DSCP Trust Boundary on Access Switchports',
                  detail: 'Ensure switchports are not remarking EF packets to DSCP 0.',
                  commands: ['mls qos trust dscp'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 41 (4 STEPS — Hidden title: Duplicate IPv4 address conflict inside active DHCP pool)
  // =========================================================================
  {
    id: 'scenario-41',
    number: 41,
    hiddenTitle: 'Duplicate IPv4 address conflict inside active DHCP pool',
    symptom:
      'Two coworkers keep getting randomly kicked off the network every few minutes with a warning pop-up on their screens.',
    diagnosis:
      'An admin or user manually configured static IP 192.168.10.55 on Desk PC-B right inside the router\'s active DHCP pool (192.168.10.1–192.168.10.254) without adding an ip dhcp excluded-address range. When the DHCP server leased 192.168.10.55 to Desk PC-A, both hosts fought over the same IP via Gratuitous ARP, poisoning the gateway\'s ARP cache.',
    fix: 'Configure ip dhcp excluded-address 192.168.10.1 192.168.10.60 on the DHCP server to reserve static space, switch Desk PC-B back to automatic DHCP (or move its static IP into the excluded block), and clear ARP/DHCP conflict tables.',
    verify: 'show ip dhcp conflict; show ip arp 192.168.10.55; show ip dhcp binding.',
    nodes: [
      { id: 'pca', label: 'Coworker PC-A (DHCP)', ip: '192.168.10.55 · 0050.7966.6801', kind: 'client', x: 105, y: 205 },
      { id: 'pcb', label: 'Coworker PC-B (Static)', ip: '192.168.10.55 · 000c.29ab.4412', kind: 'client', x: 115, y: 325 },
      { id: 'sw1', label: 'Access Switch SW1', ip: 'Fa0/8 & Fa0/19', kind: 'switch', x: 395, y: 245 },
      { id: 'r1', label: 'Gateway / DHCP R1', ip: '192.168.10.1', kind: 'router', x: 660, y: 245 },
    ],
    links: [
      ['pca', 'sw1'],
      ['pcb', 'sw1'],
      ['sw1', 'r1'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check router syslog warnings, ARP cache entries, and DHCP conflict records to identify the colliding IP and MAC addresses.',
        overlayText:
          'Gateway R1 sees 192.168.10.55 flipping in ARP between MAC 0050.7966.6801 and MAC 000c.29ab.4412!',
        commands: ['show ip dhcp conflict', 'show ip arp 192.168.10.55', 'show logging | include DUPADDR|DHCPD'],
        sampleOutput:
          'IP address        Detection method   Detection time\n192.168.10.55     Gratuitous ARP     Dec 22 2026 11:14 AM\n\nInternet  192.168.10.55   0   000c.29ab.4412  ARPA   GigabitEthernet0/0 (was 0050.7966.6801)',
        guidance:
          'Whenever either computer sends an ARP frame, switches and routers overwrite the ARP entry for 192.168.10.55, cutting off the other coworker mid-session.',
        badge: 'request',
        tagTitle: 'DUPLICATE IP .55',
        tagDetail: '2 MACs Claiming .55',
        fromNodeId: 'pcb',
        toNodeId: 'r1',
        pathNodeIds: ['pcb', 'sw1', 'r1'],
      },
      {
        no: 2,
        instruction:
          'Trace both colliding MAC addresses to their exact switchports on Access Switch SW1.',
        overlayText:
          'SW1 MAC table maps 0050.7966.6801 to Fa0/8 (DHCP lease) and 000c.29ab.4412 to Fa0/19 (hardcoded static IP).',
        commands: [
          'show mac address-table address 0050.7966.6801',
          'show mac address-table address 000c.29ab.4412',
        ],
        sampleOutput:
          'Vlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n  10    0050.7966.6801    DYNAMIC     Fa0/8   (Coworker PC-A)\n  10    000c.29ab.4412    DYNAMIC     Fa0/19  (Coworker PC-B)',
        guidance:
          'Matching the router\'s ARP MACs against the switch\'s MAC address table immediately locates the exact two wall jacks involved.',
        badge: 'dns',
        tagTitle: 'PORTS LOCATED',
        tagDetail: 'Fa0/8 vs Fa0/19 Static',
        fromNodeId: 'sw1',
        toNodeId: 'pcb',
      },
      {
        no: 3,
        instruction:
          'Inspect the router\'s DHCP pool configuration and excluded-address statements.',
        overlayText:
          'Only 192.168.10.1 was excluded! Static IPs (.2 to .60) were never excluded from the OFFICE_LAN DHCP pool.',
        commands: ['show running-config | include excluded-address', 'show running-config | section ip dhcp pool'],
        sampleOutput:
          'ip dhcp excluded-address 192.168.10.1\n!\nip dhcp pool OFFICE_LAN\n network 192.168.10.0 255.255.255.0\n default-router 192.168.10.1',
        guidance:
          'Any static IP configured inside a DHCP network subnet without a matching ip dhcp excluded-address statement is a ticking duplicate-IP time bomb.',
        badge: 'tcp',
        tagTitle: 'MISSING EXCLUSION',
        tagDetail: '.2–.60 Not Excluded',
        fromNodeId: 'r1',
        toNodeId: 'sw1',
      },
      {
        no: 4,
        instruction:
          'Configure ip dhcp excluded-address 192.168.10.1 192.168.10.60 on R1, set PC-B to automatic DHCP, and clear conflict/ARP caches.',
        overlayText:
          'PC-A receives clean lease 192.168.10.61 and PC-B receives 192.168.10.62 — zero ARP conflicts and both coworkers stay online!',
        commands: [
          'configure terminal',
          ' ip dhcp excluded-address 192.168.10.1 192.168.10.60',
          ' end',
          'clear ip dhcp conflict *',
          'clear arp-cache',
          '! On PC-B: netsh interface ip set address "Ethernet" dhcp',
        ],
        sampleOutput:
          'show ip dhcp binding:\n192.168.10.61    0100.5079.6668.01    Automatic   Active\n192.168.10.62    0100.0c29.ab44.12    Automatic   Active\nshow ip dhcp conflict: (empty)',
        guidance:
          'Reserving .1–.60 exclusively for infrastructure while letting employee workstations use automatic DHCP eliminates duplicate IP collisions permanently.',
        badge: 'response',
        tagTitle: 'CONFLICT RESOLVED',
        tagDetail: 'Unique Leases .61 & .62',
        fromNodeId: 'pca',
        toNodeId: 'r1',
        pathNodeIds: ['pca', 'sw1', 'r1'],
      },
    ],
    sequenceFlow: {
      id: 's41-f1',
      stepNo: 1,
      prompt: 'Are Two Different MAC Addresses Claiming the Same IP in ARP / DHCP Conflict?',
      detail: 'Check show ip dhcp conflict and show ip arp <ip>.',
      commands: ['show ip dhcp conflict', 'show ip arp 192.168.10.55'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's41-f2-no',
            stepNo: 1,
            prompt: 'Check Wi-Fi Roaming Drop or Faulty Switchport Cable',
            detail: 'Inspect interface link flaps and err-disable logs.',
            commands: ['show interfaces status'],
          },
        },
        yes: {
          label: 'YES (2 MACs)',
          node: {
            id: 's41-f2-yes',
            stepNo: 2,
            prompt: 'Trace Rogue Static-IP Host Port & Check DHCP Excluded Range',
            detail: 'Locate switchport via show mac address-table and check exclusions.',
            commands: [
              'show mac address-table address 000c.29ab.4412',
              'show running-config | include excluded-address',
            ],
            next: {
              id: 's41-f3-fix',
              stepNo: 4,
              prompt: 'Exclude Static Range (.1–.60), Switch PC to DHCP & Clear Cache',
              detail: 'Prevent DHCP pool from handing out static addresses.',
              commands: [
                'ip dhcp excluded-address 192.168.10.1 192.168.10.60',
                'clear ip dhcp conflict *',
              ],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 42 (4 STEPS — Hidden title: Expired X.509 TLS certificate on internal HTTPS portal)
  // =========================================================================
  {
    id: 'scenario-42',
    number: 42,
    hiddenTitle: 'Expired X.509 TLS certificate on internal HTTPS portal',
    symptom:
      'Staff get a scary red "Your connection is not private" warning whenever they try to log in to the company\'s internal web portal.',
    diagnosis:
      'DNS resolves portal.corp.local cleanly to 10.20.10.40 and device clocks are accurately synchronized via NTP, ruling out DNS hijacking or client clock drift. However, the internal web portal\'s X.509 TLS server certificate expired (`notAfter` date passed without automated PKI renewal), causing browsers to abort the TLS handshake with `NET::ERR_CERT_DATE_INVALID`.',
    fix: 'Renew and install a fresh enterprise CA-signed X.509 TLS certificate (matching SAN `portal.corp.local`) on the internal HTTPS server/load-balancer, reload the TLS listener, and enable automated certificate expiry monitoring.',
    verify: 'show clock detail; openssl s_client -connect portal.corp.local:443; curl -I https://portal.corp.local.',
    nodes: [
      { id: 'staff', label: 'Employee Browser', ip: '192.168.10.25', kind: 'client', x: 105, y: 270 },
      { id: 'r1', label: 'Core Router / NTP', ip: 'Clock Synced UTC', kind: 'router', x: 315, y: 220 },
      { id: 'ca', label: 'Internal PKI / DNS', ip: '10.0.50.53', kind: 'dns', x: 495, y: 155 },
      { id: 'portal', label: 'Internal Web Portal', ip: '10.20.10.40 :443', kind: 'server', x: 665, y: 265 },
    ],
    links: [
      ['staff', 'r1'],
      ['r1', 'ca'],
      ['r1', 'portal'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify that portal.corp.local resolves to the legitimate internal IP (10.20.10.40) and not an unexpected/spoofed host.',
        overlayText:
          'Internal DNS resolves portal.corp.local cleanly to 10.20.10.40 — ruling out DNS spoofing or a captive-portal intercept.',
        commands: ['nslookup portal.corp.local'],
        sampleOutput:
          'Server:  dc01.corp.local\nAddress:  10.0.50.53\n\nName:    portal.corp.local\nAddress:  10.20.10.40',
        guidance:
          'Always verify DNS resolution first when investigating TLS warnings, since captive portals or wrong A-records present a mismatched certificate.',
        badge: 'dns',
        tagTitle: 'DNS VERIFIED',
        tagDetail: 'portal -> 10.20.10.40',
        fromNodeId: 'staff',
        toNodeId: 'ca',
        pathNodeIds: ['staff', 'r1', 'ca'],
      },
      {
        no: 2,
        instruction:
          'Check NTP clock accuracy on workstations, core network gear, and the server to rule out clock drift breaking certificate validation.',
        overlayText:
          'Client, router, and server clocks are all synchronized within 2 ms of authoritative UTC time via NTP.',
        commands: ['show clock detail', 'show ntp status | include Clock is'],
        sampleOutput:
          '16:40:12.418 UTC Tue Dec 22 2026\nTime source is NTP\nClock is synchronized, stratum 2, reference is 10.0.50.10',
        guidance:
          'If a client or server CMOS battery dies and resets the clock to 1970 or 2099, even valid TLS certificates fail date checks. Accurate NTP rules out clock drift.',
        badge: 'tcp',
        tagTitle: 'CLOCKS SYNCED',
        tagDetail: 'NTP Stratum 2 Accurate',
        fromNodeId: 'r1',
        toNodeId: 'portal',
      },
      {
        no: 3,
        instruction:
          'Inspect the X.509 TLS certificate dates and Subject Alternative Name (SAN) presented by 10.20.10.40:443.',
        overlayText:
          'TLS handshake inspection reveals the server certificate expired 7 days ago (notAfter: Dec 15 23:59:59 2026 GMT)!',
        commands: [
          'curl -vkI https://portal.corp.local 2>&1 | findstr "subject expire SSL"',
        ],
        sampleOutput:
          '*  subject: CN=portal.corp.local\n*  start date: Dec 15 00:00:00 2025 GMT\n*  expire date: Dec 15 23:59:59 2026 GMT\n*  SSL certificate problem: certificate has expired (ERR_CERT_DATE_INVALID)',
        guidance:
          'Modern browsers strictly enforce X.509 validity lifetimes (<= 398 days) and block expired certificates with a full-screen privacy warning.',
        badge: 'request',
        tagTitle: 'CERT EXPIRED',
        tagDetail: 'notAfter Passed 7d Ago',
        fromNodeId: 'portal',
        toNodeId: 'staff',
        pathNodeIds: ['portal', 'r1', 'staff'],
      },
      {
        no: 4,
        instruction:
          'Issue and bind a renewed enterprise CA certificate for portal.corp.local on the web server and verify a clean HTTPS 200 handshake.',
        overlayText:
          'Renewed TLS certificate installed (valid through Dec 2027) — browser padlock turns secure with zero warnings!',
        commands: [
          '! Issue & install renewed Corp-Enterprise-CA cert on 10.20.10.40:',
          'certbot renew / certreq -accept portal-2027.cer',
          'curl -I https://portal.corp.local',
        ],
        sampleOutput:
          '*  SSL certificate verify ok. (Issuer: CN=Corp-Enterprise-Root-CA, Expire: Dec 22 2027 GMT)\nHTTP/1.1 200 OK\nStrict-Transport-Security: max-age=31536000',
        guidance:
          'Pairing automated ACME/auto-enrollment renewal with 30-day SNMP/NMS certificate expiry alerts prevents unexpected portal lockouts.',
        badge: 'response',
        tagTitle: 'TLS CERT RENEWED',
        tagDetail: 'HTTPS 200 · Verify OK',
        fromNodeId: 'staff',
        toNodeId: 'portal',
        pathNodeIds: ['staff', 'r1', 'portal'],
      },
    ],
    sequenceFlow: {
      id: 's42-f1',
      stepNo: 1,
      prompt: 'Do DNS Resolution & System Clocks Match Expected Values?',
      detail: 'Rule out DNS hijacking and local clock drift first.',
      commands: ['nslookup portal.corp.local', 'show clock detail'],
      branches: {
        no: {
          label: 'NO (Clock / DNS Off)',
          node: {
            id: 's42-f2-no',
            stepNo: 2,
            prompt: 'Sync Device Clock With NTP or Fix Spoofed DNS Record',
            detail: 'Correct date/time so X.509 validity window evaluates accurately.',
            commands: ['ntp server 10.0.50.10', 'w32tm /resync'],
          },
        },
        yes: {
          label: 'YES (DNS & Clock OK)',
          node: {
            id: 's42-f2-yes',
            stepNo: 3,
            prompt: 'Is Server TLS Certificate Expired, Untrusted, or Missing SAN?',
            detail: 'Inspect X.509 notAfter date, SAN hostname, and CA chain.',
            commands: ['curl -vkI https://portal.corp.local'],
            next: {
              id: 's42-f3-fix',
              stepNo: 4,
              prompt: 'Install Renewed Enterprise CA Certificate & Reload HTTPS',
              detail: 'Verify SSL certificate verify ok and HTTP/1.1 200 OK.',
              commands: ['curl -I https://portal.corp.local'],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 43 (5 STEPS — Hidden title: Missing Guest VLAN inter-VLAN ACL & P2P client isolation)
  // =========================================================================
  {
    id: 'scenario-43',
    number: 43,
    hiddenTitle: 'Missing Guest VLAN inter-VLAN ACL & P2P client isolation',
    symptom:
      'A visitor on the free guest Wi-Fi says they can see the office printer and shared staff computers on their laptop.',
    diagnosis:
      'Although Guest Wi-Fi users are placed in Guest VLAN 99 (192.168.99.0/24), the Layer 3 switch routes freely between all connected SVIs by default (`ip routing`), and `interface Vlan99` has no inbound Extended ACL blocking RFC 1918 corporate subnets (192.168.10.0/24). In addition, WLC Peer-to-Peer (P2P) client isolation is disabled on the Guest SSID.',
    fix: 'Apply an inbound Extended ACL on `interface Vlan99` permitting only DHCP/DNS infrastructure and blocking all RFC 1918 corporate subnets before `permit ip any any` (internet-only), and enable P2P client blocking on the Guest WLAN.',
    verify: 'show ip interface vlan 99; show access-lists GUEST_ISOLATION; ping 192.168.10.50 source 192.168.99.20 (must fail) & ping 8.8.8.8 (must pass).',
    nodes: [
      { id: 'guest', label: 'Guest Wi-Fi Laptop', ip: 'VLAN 99 · 192.168.99.20', kind: 'client', x: 105, y: 270 },
      { id: 'l3sw', label: 'Core L3 Switch / WLC', ip: 'SVI 99 & SVI 10 Open!', kind: 'switch', x: 355, y: 225 },
      { id: 'corp', label: 'Office Printer & PCs', ip: 'VLAN 10 · 192.168.10.50', kind: 'server', x: 595, y: 315 },
      { id: 'inet', label: 'Public Internet', ip: '8.8.8.8 / Web', kind: 'cloud', x: 655, y: 155 },
    ],
    links: [
      ['guest', 'l3sw'],
      ['l3sw', 'corp'],
      ['l3sw', 'inet'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Verify which VLAN and subnet the Guest Wi-Fi SSID maps to, and reproduce the reachability from VLAN 99 to the corporate printer (192.168.10.50).',
        overlayText:
          'Guest Wi-Fi sits in VLAN 99 (192.168.99.0/24), yet pings and SMB/IPP scans reach Corporate VLAN 10 (192.168.10.50) unimpeded!',
        commands: ['ping 192.168.10.50 source vlan 99'],
        sampleOutput:
          'Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to 192.168.10.50, timeout is 2 seconds:\nPacket sent with a source address of 192.168.99.1\n!!!!!\nSuccess rate is 100 percent (5/5)  ! <-- Guest reaches Corp LAN!',
        guidance:
          'Putting guests in a separate VLAN isolates Layer 2 broadcasts, but as soon as a Layer 3 router or SVI exists for both VLANs, Layer 3 routes between them unless an ACL blocks it!',
        badge: 'request',
        tagTitle: 'BREACH CONFIRMED',
        tagDetail: 'VLAN 99 -> VLAN 10 Open',
        fromNodeId: 'guest',
        toNodeId: 'corp',
        pathNodeIds: ['guest', 'l3sw', 'corp'],
      },
      {
        no: 2,
        instruction:
          'Inspect interface Vlan99 on the Core Layer 3 Switch to check whether an inbound security ACL is applied.',
        overlayText:
          'SVI Vlan99 has "Inbound access list is not set" — routing every guest packet straight into internal corporate VLANs!',
        commands: ['show ip interface vlan 99 | include Internet address|access list'],
        sampleOutput:
          '  Internet address is 192.168.99.1/24\n  Outgoing access list is not set\n  Inbound  access list is not set',
        guidance:
          'Without an inbound ACL on SVI Vlan99, `ip routing` treats Guest VLAN 99 identically to any trusted internal employee department.',
        badge: 'dns',
        tagTitle: 'NO INBOUND ACL',
        tagDetail: 'SVI Vlan99 Unfiltered',
        fromNodeId: 'l3sw',
        toNodeId: 'guest',
      },
      {
        no: 3,
        instruction:
          'Check the Guest WLAN profile on the WLC to verify whether Peer-to-Peer (P2P) client isolation is enabled between guests.',
        overlayText:
          'WLC shows P2P Blocking Action is Disabled on Guest WLAN 2, allowing visitors to scan other visitors\' laptops too.',
        commands: ['show wlan 2 | include Profile|P2P'],
        sampleOutput:
          'Profile Name..................................... Guest-WiFi\nPeer-to-Peer Blocking Action..................... Disabled',
        guidance:
          'Guest Wi-Fi best practice requires both L3 inter-VLAN ACL blocking (guest-to-corporate) and WLC P2P blocking (guest-to-guest).',
        badge: 'tcp',
        tagTitle: 'P2P BLOCKING OFF',
        tagDetail: 'Guests See Other Guests',
        fromNodeId: 'l3sw',
        toNodeId: 'guest',
      },
      {
        no: 4,
        instruction:
          'Configure Extended ACL GUEST_ISOLATION (permit DNS/DHCP, deny all RFC 1918 internal networks, permit internet), bind it inbound on Vlan99, and enable WLC P2P drop.',
        overlayText:
          'Applying GUEST_ISOLATION inbound on Vlan99 and enabling Peer-to-Peer Drop on Guest WLAN 2.',
        commands: [
          'ip access-list extended GUEST_ISOLATION',
          ' 10 permit udp any any eq bootps',
          ' 20 permit udp any host 8.8.8.8 eq domain',
          ' 30 deny   ip any 192.168.0.0 0.0.255.255',
          ' 40 deny   ip any 10.0.0.0 0.255.255.255',
          ' 50 deny   ip any 172.16.0.0 0.15.255.255',
          ' 60 permit ip any any',
          'interface Vlan99',
          ' ip access-group GUEST_ISOLATION in',
          '! On WLC: config wlan peer-blocking drop 2',
        ],
        sampleOutput:
          'Inbound access list is GUEST_ISOLATION\nWLC Guest-WiFi: Peer-to-Peer Blocking Action = Drop',
        guidance:
          'Blocking all three RFC 1918 private blocks (10/8, 172.16/12, 192.168/16) guarantees guests stay isolated even when new internal corporate VLANs are added in the future.',
        badge: 'request',
        tagTitle: 'GUEST ACL BOUND',
        tagDetail: 'RFC 1918 Denied Inbound',
        fromNodeId: 'guest',
        toNodeId: 'l3sw',
      },
      {
        no: 5,
        instruction:
          'Verify that Guest VLAN 99 traffic to the office printer (192.168.10.50) is blocked while external internet access (8.8.8.8) works.',
        overlayText:
          'Corporate printer and staff PCs are completely invisible to guests (100% blocked), while guest web browsing works seamlessly!',
        commands: [
          'ping 192.168.10.50 source 192.168.99.20',
          'ping 8.8.8.8 source 192.168.99.20',
          'show access-lists GUEST_ISOLATION',
        ],
        sampleOutput:
          'Ping 192.168.10.50: U.U.U (Success rate is 0 percent — Administratively prohibited)\nPing 8.8.8.8:       !!!!! (Success rate is 100 percent)\n30 deny ip any 192.168.0.0 0.0.255.255 (15 matches)\n60 permit ip any any (240 matches)',
        guidance:
          'Hit counters on sequence 30 (deny corporate) and sequence 60 (permit internet) prove strict guest segmentation is enforced.',
        badge: 'response',
        tagTitle: 'CORP LAN ISOLATED',
        tagDetail: 'Corp Blocked · Web OK',
        fromNodeId: 'guest',
        toNodeId: 'inet',
        pathNodeIds: ['guest', 'l3sw', 'inet'],
      },
    ],
    sequenceFlow: {
      id: 's43-f1',
      stepNo: 1,
      prompt: 'Is Guest SSID Mapped to Dedicated Guest VLAN 99 (Not Corp VLAN 10)?',
      detail: 'Confirm Layer 2 VLAN separation before checking Layer 3.',
      commands: ['show wlan 2', 'show vlan brief'],
      branches: {
        no: {
          label: 'NO (Same VLAN)',
          node: {
            id: 's43-f2-no',
            stepNo: 1,
            prompt: 'Map Guest WLAN Interface to Dedicated Guest VLAN 99',
            detail: 'Never bridge guest Wi-Fi directly onto corporate VLAN 10.',
            commands: ['config wlan interface 2 guest-vlan99'],
          },
        },
        yes: {
          label: 'YES (VLAN 99)',
          node: {
            id: 's43-f2-yes',
            stepNo: 2,
            prompt: 'Does SVI Vlan99 Have an Inbound ACL Blocking RFC 1918 Subnets?',
            detail: 'Layer 3 switches route between all SVIs unless filtered!',
            commands: ['show ip interface vlan 99'],
            branches: {
              no: {
                label: 'NO (No ACL)',
                node: {
                  id: 's43-f3-no',
                  stepNo: 4,
                  prompt: 'Apply GUEST_ISOLATION Inbound on Vlan99 & Enable WLC P2P Drop',
                  detail: 'Deny 10/8, 172.16/12, 192.168/16; permit internet.',
                  commands: [
                    'ip access-group GUEST_ISOLATION in',
                    'config wlan peer-blocking drop 2',
                  ],
                },
              },
              yes: {
                label: 'YES',
                node: {
                  id: 's43-f3-yes',
                  stepNo: 5,
                  prompt: 'Check ACL Sequence Order (Broad Permit Above Deny)',
                  detail: 'Ensure deny RFC 1918 lines sit above permit ip any any.',
                  commands: ['show access-lists GUEST_ISOLATION'],
                },
              },
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 44 (4 STEPS — Hidden title: Switch PoE power budget exhaustion (ILPOWER Power Denied))
  // =========================================================================
  {
    id: 'scenario-44',
    number: 44,
    hiddenTitle: 'Switch PoE power budget exhaustion (ILPOWER Power Denied)',
    symptom:
      "After the company installed three new security cameras and desk phones in the hallway, the newest devices won't turn on at all.",
    diagnosis:
      'Hallway Switch SW2 has a 370W total PoE power budget with 358W already consumed by existing access points, phones, and cameras. When three new 30W IEEE 802.3at (PoE+ Class 4) PTZ cameras were plugged into Gi1/0/22–24, only 12W remained—forcing SW2 to deny inline power (`err-disable / power-deny`) on the newest ports.',
    fix: 'Rebalance high-wattage Class 4 PoE+ cameras onto the adjacent underutilized PoE+ switch (or install a secondary redundant PoE PSU), set `power inline port priority high` on critical voice/security ports, and recover any power-denied ports.',
    verify: 'show power inline; show power inline g1/0/22 detail; show logging | include ILPOWER.',
    nodes: [
      { id: 'oldpoe', label: '22 Existing APs/Phones', ip: 'Using 358.0W PoE', kind: 'client', x: 110, y: 205 },
      { id: 'newcam', label: 'New Hallway Cameras', ip: 'Gi1/0/22-24 (30W ea)', kind: 'client', x: 115, y: 325 },
      { id: 'sw2', label: 'Hallway PoE SW2', ip: '370W Budget Exhausted!', kind: 'switch', x: 405, y: 245 },
      { id: 'nvr', label: 'Security NVR & CUCM', ip: '10.30.0.15', kind: 'server', x: 665, y: 245 },
    ],
    links: [
      ['oldpoe', 'sw2'],
      ['newcam', 'sw2'],
      ['sw2', 'nvr'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Check switch syslog messages on Hallway Switch SW2 to see why the newly plugged-in hallway cameras and phones stay dark.',
        overlayText:
          'SW2 logs "%ILPOWER-5-ILPOWER_POWER_DENY: Interface Gi1/0/23: inline power denied (Insufficient power available)"!',
        commands: ['show logging | include ILPOWER'],
        sampleOutput:
          '%ILPOWER-7-DETECT: Interface Gi1/0/23: Power Device detected: IEEE PD (Class 4 - 30.0W)\n%ILPOWER-5-ILPOWER_POWER_DENY: Interface Gi1/0/23: inline power denied\n%PM-4-ERR_DISABLE: inline-power error detected on Gi1/0/23, putting Gi1/0/23 in err-disable state',
        guidance:
          'Unlike Scenario 23 (where PoE was administratively turned off on one port), `ILPOWER_POWER_DENY` means the switch tried to power the device but ran out of total chassis wattage.',
        badge: 'request',
        tagTitle: 'POE POWER DENIED',
        tagDetail: 'Insufficient Chassis Watts',
        fromNodeId: 'newcam',
        toNodeId: 'sw2',
      },
      {
        no: 2,
        instruction:
          'Run show power inline on SW2 to inspect total Available, Used, and Remaining PoE wattage across the switch.',
        overlayText:
          'Out of 370.0W total PoE capacity, 358.4W is already allocated — leaving only 11.6W for devices requesting 30.0W each!',
        commands: ['show power inline | include Module|Available|1     |Gi1/0/22|Gi1/0/23|Gi1/0/24'],
        sampleOutput:
          'Module   Available     Used     Remaining\n          (Watts)     (Watts)    (Watts)\n------   ---------   --------   ---------\n1           370.0      358.4       11.6\n\nInterface Admin  Oper       Power   Device              Class Max\nGi1/0/22  auto   power-deny 0.0     n/a                 4     30.0\nGi1/0/23  auto   power-deny 0.0     n/a                 4     30.0\nGi1/0/24  auto   power-deny 0.0     n/a                 3     15.4',
        guidance:
          'IEEE 802.3at Class 4 devices reserve up to 30.0W from the switch budget during negotiation; with 11.6W left, even a 15.4W Class 3 desk phone on Gi1/0/24 is denied.',
        badge: 'dns',
        tagTitle: '358.4 / 370W USED',
        tagDetail: 'Only 11.6W Remaining',
        fromNodeId: 'sw2',
        toNodeId: 'oldpoe',
      },
      {
        no: 3,
        instruction:
          'Audit PoE allocation across closet switches to locate available PoE+ headroom (or secondary PSU capacity).',
        overlayText:
          'Adjacent Closet Switch SW3 (740W PoE+ budget) is using only 140W (600W free), and 4 unused static-allocation ports on SW2 were hoarding 120W!',
        commands: ['show power inline consumption', 'show power inline police'],
        sampleOutput:
          '! SW2 Ports Gi1/0/15-18 had manual "power inline static max 30000" reserving 120W with non-PoE PCs attached!\n! Closet Switch SW3: Available 740.0W | Used 140.0W | Remaining 600.0W',
        guidance:
          '`power inline static` reserves the full 30W from the switch budget even if no PoE device is drawing power, whereas `power inline auto` dynamically allocates based on actual IEEE class/CDP negotiation.',
        badge: 'tcp',
        tagTitle: '120W HOARDED STATIC',
        tagDetail: 'Gi1/0/15-18 Static 30W',
        fromNodeId: 'sw2',
        toNodeId: 'newcam',
      },
      {
        no: 4,
        instruction:
          'Return Gi1/0/15–18 to dynamic `power inline auto`, set `power inline port priority high` on security cameras, and bounce Gi1/0/22–24.',
        overlayText:
          'Reclaiming 120W of unused static reservation frees 131.6W — all three new cameras and phones power on and register with NVR/CUCM!',
        commands: [
          'interface range g1/0/15 - 18',
          ' power inline auto',
          'interface range g1/0/22 - 24',
          ' power inline port priority high',
          ' shutdown',
          ' no shutdown',
          'show power inline | include 1     |Gi1/0/22|Gi1/0/23|Gi1/0/24',
        ],
        sampleOutput:
          '1           370.0      313.8       56.2\nGi1/0/22  auto   on         22.4    IP-Camera-PTZ       4     30.0\nGi1/0/23  auto   on         22.4    IP-Camera-PTZ       4     30.0\nGi1/0/24  auto   on         10.4    Cisco-IP-Phone-8841 3     15.4',
        guidance:
          'All hallway cameras and phones now draw clean PoE+ power with 56.2W safety headroom remaining on SW2.',
        badge: 'response',
        tagTitle: 'ALL POE DEVICES ON',
        tagDetail: '56.2W Remaining Headroom',
        fromNodeId: 'newcam',
        toNodeId: 'nvr',
        pathNodeIds: ['newcam', 'sw2', 'nvr'],
      },
    ],
    sequenceFlow: {
      id: 's44-f1',
      stepNo: 1,
      prompt: 'Does show power inline Report power-deny & Exhausted Remaining Watts?',
      detail: 'Check chassis PoE wattage budget (Available vs Used).',
      commands: ['show logging | include ILPOWER', 'show power inline'],
      branches: {
        no: {
          label: 'NO (Budget Free)',
          node: {
            id: 's44-f2-no',
            stepNo: 1,
            prompt: 'Check Per-Port power inline never or Broken Patch Cable',
            detail: 'Verify Admin state is auto and test cable pairs via TDR.',
            commands: ['show power inline g1/0/23 detail'],
          },
        },
        yes: {
          label: 'YES (11.6W Left)',
          node: {
            id: 's44-f2-yes',
            stepNo: 3,
            prompt: 'Reclaim Hoarded Static PoE Ports or Patch Into Secondary PoE+ Switch?',
            detail: 'Check power inline static waste or expand PSU capacity.',
            commands: ['show running-config | include power inline'],
            next: {
              id: 's44-f3-fix',
              stepNo: 4,
              prompt: 'Free PoE Budget, Prioritize Security/Voice & Bounce Ports',
              detail: 'Confirm Oper: on and safe Remaining wattage.',
              commands: [
                'power inline auto',
                'shutdown / no shutdown',
              ],
            },
          },
        },
      },
    },
  },

  // =========================================================================
  // SCENARIO 45 (5 STEPS — Hidden title: Layer 2 bridging loop / broadcast storm (STP disabled on unmanaged switch))
  // =========================================================================
  {
    id: 'scenario-45',
    number: 45,
    hiddenTitle: 'Layer 2 bridging loop / broadcast storm (STP disabled on unmanaged switch)',
    symptom:
      'Suddenly the entire office network becomes completely unusable and switch lights are blinking rapidly at the same time.',
    diagnosis:
      'Someone in Team Room B plugged both ends of a loose Ethernet patch cord into two ports of an unmanaged 8-port desk switch uplinked to `Gi1/0/18`. Because `Gi1/0/18` was misconfigured with `spanning-tree bpdufilter enable` instead of `bpduguard enable`, Spanning Tree BPDUs were stripped, allowing Ethernet broadcasts (ARP/DHCP) to loop infinitely at wire speed, pegging switch CPU at 99% and thrashing MAC address tables across the entire VLAN.',
    fix: 'Immediately `shutdown` the looping edge port (`Gi1/0/18`), remove the looped cable/unmanaged hub, replace `bpdufilter` with `spanning-tree portfast`, `spanning-tree bpduguard enable`, and `storm-control broadcast level 10.00`, then re-enable the port.',
    verify: 'show processes cpu sorted; show interfaces counters storm-control; show spanning-tree interface g1/0/18 detail.',
    nodes: [
      { id: 'hub', label: 'Looped Desk Hub', ip: 'Both Ends Plugged In!', kind: 'switch', x: 105, y: 270 },
      { id: 'sw1', label: 'Floor Switch SW1', ip: 'Gi1/0/18 · CPU 99%', kind: 'switch', x: 355, y: 225 },
      { id: 'core', label: 'Core Switch CSW1', ip: 'MAC Table Thrashing', kind: 'router', x: 585, y: 215 },
      { id: 'staff', label: 'All Office PCs', ip: 'VLAN 10 Frozen', kind: 'client', x: 595, y: 330 },
    ],
    links: [
      ['hub', 'sw1'],
      ['sw1', 'core'],
      ['core', 'staff'],
    ],
    steps: [
      {
        no: 1,
        instruction:
          'Connect via local console cable (since SSH is unresponsive) and check switch CPU utilization and MAC flapping logs.',
        overlayText:
          'Floor Switch SW1 CPU is pinned at 99% and syslog floods with MACFLAP_NOTIF warnings swinging onto port Gi1/0/18!',
        commands: ['show processes cpu | include CPU utilization', 'show logging | include MACFLAP'],
        sampleOutput:
          'CPU utilization for five seconds: 99%/84%; one minute: 98%; five minutes: 95%\n%SW_MATM-4-MACFLAP_NOTIF: Host 0050.7966.6801 in vlan 10 is flapping between port Gi1/0/1 and port Gi1/0/18',
        guidance:
          'Ethernet headers have no TTL (Time-To-Live) field! A single Layer 2 bridging loop multiplies broadcast frames endlessly at line rate while reflecting source MACs back onto the looped port.',
        badge: 'request',
        tagTitle: '99% CPU · MAC FLAP',
        tagDetail: 'Broadcast Storm on Gi1/0/18',
        fromNodeId: 'hub',
        toNodeId: 'sw1',
      },
      {
        no: 2,
        instruction:
          'Check broadcast packet counters across switch interfaces to confirm Gi1/0/18 is injecting the broadcast storm.',
        overlayText:
          'Gi1/0/18 has received over 84 million broadcast frames in minutes at 940 Mbps inbound!',
        commands: ['show interfaces g1/0/18 | include 30 second input|broadcasts'],
        sampleOutput:
          '  30 second input rate 942180000 bits/sec, 1384200 packets/sec\n     84912440 broadcasts (0 IP multicasts)',
        guidance:
          'Every LED blinking rapidly in unison across the switch faceplate is the classic physical signature of a Layer 2 broadcast storm.',
        badge: 'dns',
        tagTitle: '84M BROADCASTS',
        tagDetail: 'Gi1/0/18 1.38M pps In',
        fromNodeId: 'sw1',
        toNodeId: 'core',
      },
      {
        no: 3,
        instruction:
          'Immediately shut down Gi1/0/18 to break the storm and restore the office network, then inspect Gi1/0/18\'s Spanning Tree config.',
        overlayText:
          'Shutting down Gi1/0/18 drops switch CPU from 99% to 4% instantly! Config shows bpdufilter was enabled instead of bpduguard.',
        commands: [
          'configure terminal',
          ' interface g1/0/18',
          '  shutdown',
          '  end',
          'show running-config interface g1/0/18',
        ],
        sampleOutput:
          'interface GigabitEthernet1/0/18\n switchport mode access\n switchport access vlan 10\n spanning-tree portfast\n spanning-tree bpdufilter enable   ! <-- Stopped BPDUs from catching self-loop!',
        guidance:
          'Interface-level `bpdufilter enable` silently disables STP BPDU transmission and reception on that port—so when an unmanaged hub looped frames back to Gi1/0/18, SW1 never saw its own BPDUs come back!',
        badge: 'tcp',
        tagTitle: 'BPDUFILTER CULPRIT',
        tagDetail: 'STP Blinded on Gi1/0/18',
        fromNodeId: 'sw1',
        toNodeId: 'hub',
      },
      {
        no: 4,
        instruction:
          'Remove bpdufilter on Gi1/0/18, enable BPDU Guard and Broadcast Storm-Control (10%), remove the looped desk hub, and re-enable the port.',
        overlayText:
          'Hardening Gi1/0/18 with spanning-tree bpduguard enable and storm-control broadcast level 10.00 before bringing the wall jack up.',
        commands: [
          'configure terminal',
          ' interface g1/0/18',
          '  no spanning-tree bpdufilter enable',
          '  spanning-tree portfast',
          '  spanning-tree bpduguard enable',
          '  storm-control broadcast level 10.00',
          '  storm-control action trap',
          '  no shutdown',
        ],
        sampleOutput:
          'Gi1/0/18 hardened: PortFast + BPDU Guard Enabled + Broadcast Storm-Control 10.00%',
        guidance:
          'With `bpduguard enable` (and without `bpdufilter`), if anyone ever loops an unmanaged switch on that wall jack again, SW1 hears its own BPDU return and err-disables ONLY Gi1/0/18 in milliseconds.',
        badge: 'request',
        tagTitle: 'BPDUGUARD & STORM-CTL',
        tagDetail: 'Edge Loop Protection On',
        fromNodeId: 'sw1',
        toNodeId: 'core',
      },
      {
        no: 5,
        instruction:
          'Verify low switch CPU, stable MAC address table, and normal office LAN responsiveness across all floors.',
        overlayText:
          'Switch CPU holds steady at 4%, storm-control shows 0% broadcast load, and every employee workstation is back online!',
        commands: [
          'show processes cpu | include CPU utilization',
          'show interfaces counters storm-control',
          'show spanning-tree interface g1/0/18 portfast',
        ],
        sampleOutput:
          'CPU utilization for five seconds: 4%/1%; one minute: 5%; five minutes: 9%\nPort        UcastSupp %  McastSupp %  BcastSupp %  TotalSuppDiscards\nGi1/0/18    --           --           10.00        0\nVLAN0010            enabled (BPDU Guard active)',
        guidance:
          'Enabling `spanning-tree portfast bpduguard default` globally on all user access ports protects the entire campus from accidental desk-cable loops.',
        badge: 'response',
        tagTitle: 'CAMPUS STABLE · 4% CPU',
        tagDetail: 'Loop Broken & Protected',
        fromNodeId: 'staff',
        toNodeId: 'core',
      },
    ],
    sequenceFlow: {
      id: 's45-f1',
      stepNo: 1,
      prompt: 'Is Switch CPU ~99% With MACFLAP Logs & Unison Blinking LEDs?',
      detail: 'Classic signature of a Layer 2 broadcast storm.',
      commands: ['show processes cpu', 'show logging | include MACFLAP'],
      branches: {
        no: {
          label: 'NO',
          node: {
            id: 's45-f2-no',
            stepNo: 1,
            prompt: 'Check Core Router WAN Outage or DHCP Server Failure',
            detail: 'Inspect Layer 3 gateway reachability and uplink trunks.',
            commands: ['show ip interface brief'],
          },
        },
        yes: {
          label: 'YES (Storm Active)',
          node: {
            id: 's45-f2-yes',
            stepNo: 2,
            prompt: 'Isolate & Immediately Shutdown the Broadcast-Flooding Port (Gi1/0/18)',
            detail: 'Break the loop first so the campus recovers within seconds!',
            commands: [
              'show interfaces | include line protocol|broadcasts',
              'interface g1/0/18 → shutdown',
            ],
            next: {
              id: 's45-f3-fix',
              stepNo: 4,
              prompt: 'Remove bpdufilter, Enable BPDU Guard + Storm-Control & Unloop Cable',
              detail: 'Auto-err-disable future self-loops and cap broadcast rate at 10%.',
              commands: [
                'no spanning-tree bpdufilter enable',
                'spanning-tree bpduguard enable',
                'storm-control broadcast level 10.00',
              ],
            },
          },
        },
      },
    },
  },
];
