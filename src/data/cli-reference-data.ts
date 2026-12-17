export interface CliLine {
  /** If true, renders as a subtle subsection heading inside the block (not copied as an IOS command) */
  isHeading?: boolean;
  command: string;
  /** Standard Cisco IOS abbreviated form; omitted when no shorter valid form exists */
  short?: string;
  explanation: string;
}

export interface CliSection {
  id: string;
  course: 1 | 2 | 3;
  title: string;
  summary: string;
  configuration: CliLine[];
  verification: CliLine[];
}

export const CLI_SECTIONS: CliSection[] = [
  // ================= CCNA 1 (ITN) =================
  {
    id: 'osi-tcpip',
    course: 1,
    title: 'OSI and TCP/IP',
    summary:
      'Encapsulation adds headers down the stack; decapsulation removes them at the receiver. Verify Layer 1–3 interface operation and local connectivity.',
    configuration: [
      { command: 'configure terminal', short: 'conf t', explanation: 'Enter Global Configuration mode on the Cisco device.' },
      { command: 'hostname SW1', short: 'host SW1', explanation: 'Assign a clear hostname to identify the device in logs and CLI prompts.' },
      { command: 'interface g0/1', short: 'int g0/1', explanation: 'Select interface GigabitEthernet0/1 to inspect or configure.' },
      { command: 'description Uplink-to-R1', short: 'desc Uplink-to-R1', explanation: 'Label the link so admins can trace physical and logical topology quickly.' },
      { command: 'no shutdown', short: 'no shut', explanation: 'Administratively enable the interface at Layer 1.' },
    ],
    verification: [
      { command: 'show interfaces', short: 'sh int', explanation: 'Inspect Layer 1 line status, Layer 2 protocol status, MAC address, and frame counters.' },
      { command: 'show ip interface brief', short: 'sh ip int br', explanation: 'Quickly verify Layer 3 IP addresses and up/up status across all ports.' },
      { command: 'show arp', short: 'sh arp', explanation: 'Confirm Layer 3 IPv4 to Layer 2 MAC address resolution entries.' },
    ],
  },
  {
    id: 'ethernet-switching',
    course: 1,
    title: 'Ethernet switching',
    summary:
      'Switches learn source MAC addresses dynamically and forward frames based on destination MAC addresses within a VLAN.',
    configuration: [
      { command: 'configure terminal', short: 'conf t', explanation: 'Enter Global Configuration mode.' },
      { command: 'interface fa0/1', short: 'int fa0/1', explanation: 'Select an Ethernet switch port connected to a workstation.' },
      { command: 'speed auto', short: 'spe auto', explanation: 'Auto-negotiate link speed (10/100/1000 Mbps) with the attached NIC.' },
      { command: 'duplex auto', short: 'dup auto', explanation: 'Auto-negotiate full-duplex operation to prevent collisions.' },
      { command: 'mdix auto', explanation: 'Enable Auto-MDIX so straight-through or crossover cables both work.' },
    ],
    verification: [
      { command: 'show mac address-table', short: 'sh mac addr', explanation: 'Display all dynamically and statically learned MAC addresses mapped to ports.' },
      { command: 'show mac address-table dynamic', short: 'sh mac addr dyn', explanation: 'Filter to dynamically learned MAC entries (300s default aging timer).' },
      { command: 'show interfaces status', short: 'sh int status', explanation: 'Check port connection state, VLAN, duplex, speed, and media type in one table.' },
    ],
  },
  {
    id: 'ipv4-subnetting',
    course: 1,
    title: 'IPv4 subnetting',
    summary:
      'Assign properly subnetted IPv4 addresses and masks to router interfaces and switch management SVIs.',
    configuration: [
      { command: 'configure terminal', short: 'conf t', explanation: 'Enter Global Configuration mode.' },
      { command: 'interface g0/0/0', short: 'int g0/0/0', explanation: 'Select the LAN-facing Gigabit interface on the router.' },
      { command: 'ip address 192.168.10.1 255.255.255.192', short: 'ip add 192.168.10.1 255.255.255.192', explanation: 'Assign the first usable IP in a /26 subnet (62 usable hosts).' },
      { command: 'no shutdown', short: 'no shut', explanation: 'Bring the router interface up so the connected subnet enters the routing table.' },
    ],
    verification: [
      { command: 'show ip interface brief', short: 'sh ip int br', explanation: 'Verify assigned IPv4 addresses and up/up interface status.' },
      { command: 'show ip interface g0/0/0', short: 'sh ip int g0/0/0', explanation: 'Confirm subnet prefix length, broadcast address, and inbound/outbound ACLs.' },
      { command: 'show ip route connected', short: 'sh ip ro conn', explanation: 'Confirm the subnet network address (C) and local /32 interface IP (L).' },
    ],
  },
  {
    id: 'ipv6-addressing',
    course: 1,
    title: 'IPv6 addressing',
    summary:
      'Configure 128-bit IPv6 Global Unicast (GUA) and Link-Local (LLA) addresses and enable IPv6 packet forwarding.',
    configuration: [
      { command: 'configure terminal', short: 'conf t', explanation: 'Enter Global Configuration mode.' },
      { command: 'ipv6 unicast-routing', short: 'ipv6 uni', explanation: 'Enable IPv6 routing globally so the router forwards IPv6 packets and sends RAs.' },
      { command: 'interface g0/0/0', short: 'int g0/0/0', explanation: 'Select the LAN router interface.' },
      { command: 'ipv6 address 2001:db8:acad:1::1/64', short: 'ipv6 add 2001:db8:acad:1::1/64', explanation: 'Assign a static Global Unicast Address (GUA) with a /64 prefix.' },
      { command: 'ipv6 address fe80::1 link-local', short: 'ipv6 add fe80::1 link-local', explanation: 'Set a clean, predictable Link-Local Address for hosts to use as default gateway.' },
      { command: 'no shutdown', short: 'no shut', explanation: 'Enable the interface.' },
    ],
    verification: [
      { command: 'show ipv6 interface brief', short: 'sh ipv6 int br', explanation: 'List all IPv6 GUA and FE80:: Link-Local addresses and port states.' },
      { command: 'show ipv6 neighbors', short: 'sh ipv6 nei', explanation: 'Inspect the IPv6 Neighbor Discovery (NDP) table (replaces IPv4 ARP).' },
      { command: 'show ipv6 route', short: 'sh ipv6 ro', explanation: 'Verify connected IPv6 prefixes and routing entries.' },
    ],
  },
  {
    id: 'basic-router-setup',
    course: 1,
    title: 'Basic router setup',
    summary:
      'Harden a fresh Cisco router with hostname, encrypted passwords, MOTD banner, SSH access, and saved NVRAM config.',
    configuration: [
      { command: 'hostname R1', short: 'host R1', explanation: 'Set the router’s hostname (required before generating SSH keys).' },
      { command: 'enable secret cisco123!', short: 'en sec cisco123!', explanation: 'Set a strongly hashed Privileged EXEC password.' },
      { command: 'service password-encryption', short: 'serv pass', explanation: 'Obfuscate plaintext console and VTY passwords in running-config.' },
      { command: 'banner motd #Authorized Access Only!#', short: 'ban motd #Authorized Access Only!#', explanation: 'Display a legal warning banner before login prompts.' },
      { command: 'ip domain-name lab.local', short: 'ip domain-n lab.local', explanation: 'Define a domain name required for RSA SSH key generation.' },
      { command: 'crypto key generate rsa modulus 2048', short: 'cry key gen rsa mod 2048', explanation: 'Generate a 2048-bit RSA key pair to enable SSHv2.' },
      { command: 'username admin secret StrongPass!', short: 'user admin sec StrongPass!', explanation: 'Create a local admin account with a hashed secret.' },
      { command: 'line vty 0 4', short: 'lin vty 0 4', explanation: 'Enter remote virtual terminal line configuration.' },
      { command: 'transport input ssh', short: 'trans in ssh', explanation: 'Allow encrypted SSH only and disable insecure Telnet.' },
      { command: 'login local', short: 'login loc', explanation: 'Authenticate VTY sessions against the local username database.' },
      { command: 'copy running-config startup-config', short: 'copy run start', explanation: 'Save active RAM configuration to NVRAM so it survives reboots.' },
    ],
    verification: [
      { command: 'show ip ssh', short: 'sh ip ssh', explanation: 'Confirm SSH version 2 is enabled along with timeout and retry limits.' },
      { command: 'show running-config', short: 'sh run', explanation: 'Review the active configuration in RAM.' },
      { command: 'show startup-config', short: 'sh start', explanation: 'Verify saved settings stored in NVRAM.' },
    ],
  },
  {
    id: 'transport-and-applications',
    course: 1,
    title: 'Transport and applications',
    summary:
      'Inspect active TCP/UDP transport sockets, remote SSH/HTTP sessions, and DNS name resolution from Cisco IOS.',
    configuration: [
      { command: 'configure terminal', short: 'conf t', explanation: 'Enter Global Configuration mode.' },
      { command: 'ip name-server 8.8.8.8', short: 'ip name 8.8.8.8', explanation: 'Configure a DNS server so the IOS device can resolve domain names.' },
      { command: 'ip domain-lookup', short: 'ip domain-lo', explanation: 'Enable DNS queries from the Cisco IOS CLI.' },
      { command: 'ip ssh version 2', short: 'ip ssh ver 2', explanation: 'Enforce SSHv2 over TCP port 22 for secure remote sessions.' },
    ],
    verification: [
      { command: 'show tcp brief', short: 'sh tcp br', explanation: 'List active TCP sessions, local/remote sockets, and connection states.' },
      { command: 'show control-plane host open-ports', short: 'sh cont host open', explanation: 'Display every TCP and UDP port currently listening on the router.' },
      { command: 'show users', short: 'sh us', explanation: 'View currently connected console and VTY (SSH) administrators.' },
    ],
  },

  // ================= CCNA 2 (SRWE) =================
  {
    id: 'vlans-and-trunks',
    course: 2,
    title: 'VLANs and trunks',
    summary:
      'Segment broadcast domains by creating named VLANs, assigning access ports, and configuring hardened 802.1Q trunk links.',
    configuration: [
      { command: 'configure terminal', short: 'conf t', explanation: 'Enter Global Configuration mode on the switch.' },
      { command: 'vlan 10', explanation: 'Create VLAN 10 in the switch VLAN database.' },
      { command: 'name SALES', explanation: 'Give VLAN 10 a clear, descriptive name.' },
      { command: 'exit', explanation: 'Return to Global Configuration mode.' },
      { command: 'interface fa0/1', short: 'int fa0/1', explanation: 'Select an end-host access port.' },
      { command: 'switchport mode access', short: 'sw mo acc', explanation: 'Lock the port into static access mode (prevents unwanted trunking).' },
      { command: 'switchport access vlan 10', short: 'sw acc vl 10', explanation: 'Place host port Fa0/1 into VLAN 10.' },
      { command: 'interface g0/1', short: 'int g0/1', explanation: 'Select the switch-to-switch or switch-to-router uplink port.' },
      { command: 'switchport mode trunk', short: 'sw mo tr', explanation: 'Enable 802.1Q trunking to carry multiple VLANs across the link.' },
      { command: 'switchport trunk allowed vlan 10,20,99', short: 'sw tr al vl 10,20,99', explanation: 'Permit only required VLANs to traverse the trunk link.' },
      { command: 'switchport trunk native vlan 99', short: 'sw tr nat vl 99', explanation: 'Set the untagged native VLAN to 99 (must match on both trunk ends).' },
      { command: 'switchport nonegotiate', short: 'sw non', explanation: 'Disable Cisco DTP negotiation frames to harden the trunk port.' },
    ],
    verification: [
      { command: 'show vlan brief', short: 'sh vl br', explanation: 'Display all VLAN IDs, names, active status, and assigned access ports.' },
      { command: 'show interfaces trunk', short: 'sh int tr', explanation: 'Confirm active trunk links, 802.1Q encapsulation, native VLAN, and allowed VLANs.' },
      { command: 'show interfaces switchport', short: 'sh int sw', explanation: 'Inspect administrative vs. operational mode, access VLAN, native VLAN, and DTP state.' },
    ],
  },
  {
    id: 'inter-vlan-routing',
    course: 2,
    title: 'Inter-VLAN routing',
    summary:
      'Route traffic between isolated VLANs using either Router-on-a-Stick (802.1Q subinterfaces) or Layer 3 Switch Virtual Interfaces (SVIs).',
    configuration: [
      { isHeading: true, command: 'Router-on-a-Stick (ROAS) — on Router', explanation: '' },
      { command: 'interface g0/0', short: 'int g0/0', explanation: 'Select the physical router interface connected to the switch trunk.' },
      { command: 'no shutdown', short: 'no shut', explanation: 'Bring up the physical parent interface (required before subinterfaces come up).' },
      { command: 'interface g0/0.10', short: 'int g0/0.10', explanation: 'Create logical subinterface .10 matching VLAN 10.' },
      { command: 'encapsulation dot1Q 10', short: 'enc dot 10', explanation: 'Tag/untag 802.1Q frames for VLAN 10 on this subinterface.' },
      { command: 'ip address 192.168.10.1 255.255.255.0', short: 'ip add 192.168.10.1 255.255.255.0', explanation: 'Assign the default gateway IPv4 address for VLAN 10 hosts.' },
      { isHeading: true, command: 'Layer 3 Switch SVI — on Multilayer Switch', explanation: '' },
      { command: 'ip routing', short: 'ip rout', explanation: 'Turn on IPv4 Layer 3 routing globally on the Layer 3 switch.' },
      { command: 'interface vlan 10', short: 'int vl 10', explanation: 'Create or enter the Switch Virtual Interface (SVI) for VLAN 10.' },
      { command: 'ip address 192.168.10.1 255.255.255.0', short: 'ip add 192.168.10.1 255.255.255.0', explanation: 'Set the Layer 3 gateway IP directly on the VLAN 10 SVI.' },
      { command: 'no shutdown', short: 'no shut', explanation: 'Activate the SVI so it can route inter-VLAN packets at wire speed.' },
    ],
    verification: [
      { command: 'show ip route', short: 'sh ip ro', explanation: 'Verify directly connected routes (`C`) exist for every routed VLAN subnet.' },
      { command: 'show ip interface brief', short: 'sh ip int br', explanation: 'Confirm subinterfaces (g0/0.10) or SVIs (Vlan10) have correct IPs and are up/up.' },
      { command: 'show interfaces trunk', short: 'sh int tr', explanation: 'Ensure the switch uplink to the router is trunking all VLANs needing routing.' },
    ],
  },
  {
    id: 'stp-and-etherchannel',
    course: 2,
    title: 'STP and EtherChannel',
    summary:
      'Control Root Bridge election, protect access ports with PortFast and BPDU Guard, and bundle redundant links with LACP EtherChannel.',
    configuration: [
      { command: 'spanning-tree mode rapid-pvst', short: 'span mo rap', explanation: 'Enable Rapid PVST+ (802.1w) for fast Spanning Tree convergence.' },
      { command: 'spanning-tree vlan 10 root primary', short: 'span vl 10 root pri', explanation: 'Automatically lower switch priority so this switch becomes VLAN 10 Root Bridge.' },
      { command: 'interface range fa0/1 - 12', short: 'int ra fa0/1 - 12', explanation: 'Select multiple end-device access ports at once.' },
      { command: 'spanning-tree portfast', short: 'span portf', explanation: 'Transition host access ports straight to Forwarding without a 30s delay.' },
      { command: 'spanning-tree bpduguard enable', short: 'span bpdug en', explanation: 'Shut down (err-disable) the access port if an unauthorized switch sends BPDUs.' },
      { command: 'interface range g0/1 - 2', short: 'int ra g0/1 - 2', explanation: 'Select redundant physical uplink ports to aggregate.' },
      { command: 'channel-group 1 mode active', short: 'chan 1 mo act', explanation: 'Bundle ports into Port-Channel 1 using standards-based LACP (Active mode).' },
      { command: 'interface port-channel 1', short: 'int po 1', explanation: 'Enter the newly created logical Port-Channel 1 interface.' },
      { command: 'switchport mode trunk', short: 'sw mo tr', explanation: 'Configure trunking on the logical bundle so all member ports stay synchronized.' },
    ],
    verification: [
      { command: 'show spanning-tree', short: 'sh span', explanation: 'Inspect Root Bridge priority/MAC, local switch ID, and every port’s STP role and state.' },
      { command: 'show etherchannel summary', short: 'sh eth sum', explanation: 'Confirm Port-Channel status (`SU` = Layer 2 up) and bundled member ports (`P`).' },
      { command: 'show interfaces port-channel 1', short: 'sh int po 1', explanation: 'Check combined bandwidth, member links, and traffic counters on the channel.' },
    ],
  },
  {
    id: 'dhcp-and-ipv6-autoconfig',
    course: 2,
    title: 'DHCP and IPv6 autoconfiguration',
    summary:
      'Configure Cisco IOS DHCPv4 pools, relay client requests across routed boundaries with ip helper-address, and enable IPv6 SLAAC/EUI-64.',
    configuration: [
      { isHeading: true, command: 'DHCPv4 Server Pool & Relay', explanation: '' },
      { command: 'ip dhcp excluded-address 192.168.10.1 192.168.10.10', short: 'ip dhcp exc 192.168.10.1 192.168.10.10', explanation: 'Reserve static gateway and server IPs so DHCP never leases them.' },
      { command: 'ip dhcp pool LAN_VLAN10', short: 'ip dhcp po LAN_VLAN10', explanation: 'Create and open a named DHCPv4 address pool.' },
      { command: 'network 192.168.10.0 255.255.255.0', short: 'net 192.168.10.0 255.255.255.0', explanation: 'Specify the subnet range that will be leased to hosts.' },
      { command: 'default-router 192.168.10.1', short: 'def 192.168.10.1', explanation: 'Deliver the default gateway IP address to DHCP clients.' },
      { command: 'dns-server 8.8.8.8', short: 'dns 8.8.8.8', explanation: 'Deliver the DNS server IP address to DHCP clients.' },
      { command: 'interface g0/0', short: 'int g0/0', explanation: 'Select a remote client-facing router interface (when DHCP server is remote).' },
      { command: 'ip helper-address 10.1.1.100', short: 'ip help 10.1.1.100', explanation: 'Relay client DHCP broadcasts as unicast packets to DHCP server 10.1.1.100.' },
      { isHeading: true, command: 'IPv6 Unicast Routing & SLAAC', explanation: '' },
      { command: 'ipv6 unicast-routing', short: 'ipv6 uni', explanation: 'Enable IPv6 routing globally so the router sends Router Advertisements (RAs).' },
      { command: 'interface g0/1', short: 'int g0/1', explanation: 'Select the IPv6-enabled interface.' },
      { command: 'ipv6 address 2001:db8:acad:10::/64 eui-64', short: 'ipv6 add 2001:db8:acad:10::/64 eui', explanation: 'Assign an IPv6 prefix and auto-build the 64-bit host ID from the MAC address.' },
      { command: 'ipv6 address autoconfig', short: 'ipv6 add auto', explanation: 'Let a router interface dynamically obtain an IPv6 GUA via SLAAC.' },
    ],
    verification: [
      { command: 'show ip dhcp binding', short: 'sh ip dhcp bin', explanation: 'Display active IPv4 client leases, client MAC/IDs, and expiration times.' },
      { command: 'show ip dhcp pool', short: 'sh ip dhcp po', explanation: 'Check pool IP ranges, leased count, and excluded/available addresses.' },
      { command: 'show ipv6 interface brief', short: 'sh ipv6 int br', explanation: 'Verify assigned IPv6 Link-Local (`FE80::`) and Global Unicast addresses.' },
    ],
  },
  {
    id: 'first-hop-redundancy',
    course: 2,
    title: 'First-hop redundancy',
    summary:
      'Provide a resilient virtual default gateway using Cisco HSRP so LAN hosts keep connectivity seamlessly if the active router fails.',
    configuration: [
      { command: 'configure terminal', short: 'conf t', explanation: 'Enter Global Configuration mode on the gateway router.' },
      { command: 'interface g0/0', short: 'int g0/0', explanation: 'Select the LAN-facing interface serving the client subnet.' },
      { command: 'ip address 192.168.10.2 255.255.255.0', short: 'ip add 192.168.10.2 255.255.255.0', explanation: 'Assign this router’s own unique physical IP address.' },
      { command: 'standby version 2', short: 'stan ver 2', explanation: 'Use HSRPv2 (supports groups 0–4095, millisecond timers, and IPv6).' },
      { command: 'standby 1 ip 192.168.10.1', short: 'stan 1 ip 192.168.10.1', explanation: 'Configure the shared virtual default gateway IP for HSRP Group 1.' },
      { command: 'standby 1 priority 110', short: 'stan 1 pri 110', explanation: 'Set priority higher than the default 100 so this router becomes Active.' },
      { command: 'standby 1 preempt', short: 'stan 1 pre', explanation: 'Force this router to take back the Active role automatically after rebooting.' },
    ],
    verification: [
      { command: 'show standby brief', short: 'sh stan br', explanation: 'Quickly verify HSRP group, priority, `P` (preempt), Active/Standby IPs, and Virtual IP.' },
      { command: 'show standby', short: 'sh stan', explanation: 'Inspect full HSRP hello/hold timers, virtual MAC (`0000.0c9f.f001`), and failover count.' },
    ],
  },
  {
    id: 'lan-and-wlan-security',
    course: 2,
    title: 'LAN and WLAN security',
    summary:
      'Defend Layer 2 access switches against MAC flooding, rogue DHCP servers, and ARP spoofing with Port Security, DHCP Snooping, and DAI.',
    configuration: [
      { isHeading: true, command: 'Port Security (Access Ports)', explanation: '' },
      { command: 'interface fa0/5', short: 'int fa0/5', explanation: 'Select an access switch port connected to a workstation.' },
      { command: 'switchport mode access', short: 'sw mo acc', explanation: 'Set static access mode (Port Security will not work on dynamic ports).' },
      { command: 'switchport port-security', short: 'sw port', explanation: 'Enable Port Security enforcement on the port.' },
      { command: 'switchport port-security maximum 2', short: 'sw port max 2', explanation: 'Limit the port to a maximum of 2 learned MAC addresses.' },
      { command: 'switchport port-security mac-address sticky', short: 'sw port mac st', explanation: 'Dynamically learn valid MACs and write them into running-config.' },
      { command: 'switchport port-security violation restrict', short: 'sw port vio res', explanation: 'Drop rogue frames, increment violation counter, and send syslog without err-disabling.' },
      { isHeading: true, command: 'DHCP Snooping & Dynamic ARP Inspection (DAI)', explanation: '' },
      { command: 'ip dhcp snooping', short: 'ip dhcp snoop', explanation: 'Enable DHCP Snooping globally to block rogue DHCP servers on untrusted ports.' },
      { command: 'ip dhcp snooping vlan 10,20', short: 'ip dhcp snoop vl 10,20', explanation: 'Apply DHCP Snooping protection to user VLANs 10 and 20.' },
      { command: 'interface g0/1', short: 'int g0/1', explanation: 'Select the uplink port connected to the legitimate DHCP server.' },
      { command: 'ip dhcp snooping trust', short: 'ip dhcp snoop tr', explanation: 'Mark uplink G0/1 as trusted so legitimate DHCP Offers and ACKs are allowed.' },
      { command: 'ip arp inspection vlan 10,20', short: 'ip arp ins vl 10,20', explanation: 'Enable DAI on VLANs 10 and 20 to validate ARP packets against snooping bindings.' },
    ],
    verification: [
      { command: 'show port-security', short: 'sh port', explanation: 'List every secured port, max/current MAC limits, violation count, and action.' },
      { command: 'show port-security interface fa0/5', short: 'sh port int fa0/5', explanation: 'Inspect port security state (`Secure-up`), aging, and last unauthorized MAC.' },
      { command: 'show ip dhcp snooping', short: 'sh ip dhcp snoop', explanation: 'Confirm enabled snooping VLANs, trusted ports, and rate limits.' },
      { command: 'show ip arp inspection', short: 'sh ip arp ins', explanation: 'Verify active DAI VLANs along with forwarded and dropped ARP counters.' },
    ],
  },
  {
    id: 'static-and-default-routes',
    course: 2,
    title: 'Static and default routes',
    summary:
      'Configure deterministic IPv4 and IPv6 static routes, default gateways of last resort, and backup floating static routes using Administrative Distance.',
    configuration: [
      { isHeading: true, command: 'IPv4 Static, Default & Floating Static Routes', explanation: '' },
      { command: 'ip route 10.20.0.0 255.255.255.0 192.168.1.2', short: 'ip ro 10.20.0.0 255.255.255.0 192.168.1.2', explanation: 'Route traffic for 10.20.0.0/24 via next-hop router 192.168.1.2.' },
      { command: 'ip route 0.0.0.0 0.0.0.0 203.0.113.1', short: 'ip ro 0.0.0.0 0.0.0.0 203.0.113.1', explanation: 'Set a default IPv4 route (gateway of last resort) toward the primary ISP.' },
      { command: 'ip route 0.0.0.0 0.0.0.0 198.51.100.1 5', short: 'ip ro 0.0.0.0 0.0.0.0 198.51.100.1 5', explanation: 'Add a backup floating default route with AD 5 (used only if primary AD 1 fails).' },
      { isHeading: true, command: 'IPv6 Static & Default Routes', explanation: '' },
      { command: 'ipv6 unicast-routing', short: 'ipv6 uni', explanation: 'Ensure IPv6 routing is active before installing IPv6 routes.' },
      { command: 'ipv6 route 2001:db8:acad:20::/64 2001:db8:acad:1::2', short: 'ipv6 ro 2001:db8:acad:20::/64 2001:db8:acad:1::2', explanation: 'Add a static IPv6 route to a remote /64 prefix via next-hop IPv6 address.' },
      { command: 'ipv6 route ::/0 2001:db8:acad:1::1', short: 'ipv6 ro ::/0 2001:db8:acad:1::1', explanation: 'Configure an IPv6 default route (`::/0`) for all unknown destinations.' },
    ],
    verification: [
      { command: 'show ip route', short: 'sh ip ro', explanation: 'Inspect the complete IPv4 routing table including connected (`C`), static (`S`), and default (`S*`).' },
      { command: 'show ip route static', short: 'sh ip ro stat', explanation: 'Display only active static IPv4 routes (routes vanish if their next hop is unreachable).' },
      { command: 'show ipv6 route', short: 'sh ipv6 ro', explanation: 'Verify installed IPv6 static (`S`) and default (`::/0`) routing table entries.' },
    ],
  },

  // ================= CCNA 3 (ENSA) =================
  {
    id: 'single-area-ospf',
    course: 3,
    title: 'Single-area OSPF',
    summary:
      'Deploy Single-Area OSPFv2 in Area 0 with explicit Router IDs, passive LAN ports, modern reference bandwidth, and default route propagation.',
    configuration: [
      { command: 'router ospf 1', short: 'ro ospf 1', explanation: 'Start OSPFv2 process ID 1 (locally significant on the router).' },
      { command: 'router-id 1.1.1.1', short: 'router-i 1.1.1.1', explanation: 'Set a stable 32-bit Router ID manually.' },
      { command: 'auto-cost reference-bandwidth 10000', short: 'auto ref 10000', explanation: 'Scale reference bandwidth to 10 Gbps so 1G and 10G links have distinct costs.' },
      { command: 'passive-interface g0/0', short: 'pas g0/0', explanation: 'Stop sending OSPF Hellos onto LAN ports while still advertising the subnet.' },
      { command: 'default-information originate', short: 'def orig', explanation: 'Advertise this router’s default route to all OSPF neighbors as `O*E2`.' },
      { command: 'interface g0/1', short: 'int g0/1', explanation: 'Select an OSPF-participating interface.' },
      { command: 'ip ospf 1 area 0', short: 'ip os 1 a 0', explanation: 'Enable OSPFv2 directly on the interface in backbone Area 0.' },
    ],
    verification: [
      { command: 'show ip ospf neighbor', short: 'sh ip os nei', explanation: 'Check neighbor Router IDs, adjacency state (`FULL`), and DR/BDR roles.' },
      { command: 'show ip route ospf', short: 'sh ip ro os', explanation: 'View all OSPF-learned (`O` and `O*E2`) routes with cost metrics.' },
      { command: 'show ip ospf interface brief', short: 'sh ip os int br', explanation: 'Verify OSPF-enabled interfaces, Area 0 membership, and link costs.' },
    ],
  },
  {
    id: 'acls',
    course: 3,
    title: 'ACLs',
    summary:
      'Filter IPv4 traffic top-down using named Extended ACLs on interfaces and Standard ACLs on VTY lines—remember the implicit deny any at the end.',
    configuration: [
      { command: 'ip access-list extended BLOCK_HTTP', short: 'ip acc ext BLOCK_HTTP', explanation: 'Create a named Extended ACL (supports sequence editing).' },
      { command: 'deny tcp 192.168.10.0 0.0.0.255 host 203.0.113.10 eq 80', short: 'den tcp 192.168.10.0 0.0.0.255 h 203.0.113.10 eq 80', explanation: 'Block VLAN 10 from reaching HTTP (TCP 80) on server 203.0.113.10.' },
      { command: 'permit ip any any', short: 'per ip any any', explanation: 'Explicitly allow all remaining IPv4 traffic before the implicit deny.' },
      { command: 'interface g0/0', short: 'int g0/0', explanation: 'Select the interface closest to the traffic source (Extended ACL rule).' },
      { command: 'ip access-group BLOCK_HTTP in', short: 'ip access-g BLOCK_HTTP in', explanation: 'Apply the Extended ACL inbound on G0/0.' },
    ],
    verification: [
      { command: 'show access-lists', short: 'sh acc', explanation: 'Inspect ACL sequence numbers, rules, and live packet match counters.' },
      { command: 'show ip interface g0/0', short: 'sh ip int g0/0', explanation: 'Confirm which inbound and outbound ACLs are applied to the interface.' },
    ],
  },
  {
    id: 'nat-and-pat',
    course: 3,
    title: 'NAT and PAT',
    summary:
      'Translate private RFC 1918 LAN addresses to a public WAN IP using PAT (NAT Overload) with inside/outside interface roles.',
    configuration: [
      { command: 'access-list 1 permit 192.168.10.0 0.0.0.255', short: 'acc 1 per 192.168.10.0 0.0.0.255', explanation: 'Match the private LAN subnet allowed to be translated.' },
      { command: 'ip nat inside source list 1 interface g0/1 overload', short: 'ip nat in so li 1 int g0/1 ov', explanation: 'Enable PAT (Overload) translating matched LAN IPs to WAN interface G0/1.' },
      { command: 'interface g0/0', short: 'int g0/0', explanation: 'Select the internal LAN interface.' },
      { command: 'ip nat inside', short: 'ip nat in', explanation: 'Mark G0/0 as the NAT inside (private) interface.' },
      { command: 'interface g0/1', short: 'int g0/1', explanation: 'Select the external WAN interface.' },
      { command: 'ip nat outside', short: 'ip nat out', explanation: 'Mark G0/1 as the NAT outside (public) interface.' },
    ],
    verification: [
      { command: 'show ip nat translations', short: 'sh ip nat tr', explanation: 'View active Inside Local ↔ Inside Global IP and port translations.' },
      { command: 'show ip nat statistics', short: 'sh ip nat st', explanation: 'Check total translation hits, misses, and inside/outside interface bindings.' },
    ],
  },
  {
    id: 'wan-and-vpn',
    course: 3,
    title: 'WAN and VPN',
    summary:
      'Build point-to-point GRE tunnels across WAN links and verify IPsec security associations for encrypted site-to-site VPNs.',
    configuration: [
      { command: 'interface tunnel 0', short: 'int tu 0', explanation: 'Create a logical GRE Tunnel 0 interface.' },
      { command: 'ip address 172.16.0.1 255.255.255.252', short: 'ip add 172.16.0.1 255.255.255.252', explanation: 'Assign a /30 point-to-point IP to the tunnel endpoint.' },
      { command: 'tunnel source g0/1', short: 'tun so g0/1', explanation: 'Set the public WAN exit interface as the tunnel source.' },
      { command: 'tunnel destination 198.51.100.2', short: 'tun dest 198.51.100.2', explanation: 'Specify the remote branch router’s public WAN IP.' },
      { command: 'tunnel mode gre ip', short: 'tun mo gre ip', explanation: 'Encapsulate traffic using GRE over IPv4 (pair with IPsec for encryption).' },
    ],
    verification: [
      { command: 'show interfaces tunnel 0', short: 'sh int tu 0', explanation: 'Confirm tunnel line/protocol status, source/destination IPs, and GRE mode.' },
      { command: 'show crypto ipsec sa', short: 'sh cry ipsec sa', explanation: 'Verify encrypted/decrypted IPsec ESP packet counters and tunnel state.' },
      { command: 'show crypto isakmp sa', short: 'sh cry isa sa', explanation: 'Inspect IKE Phase 1 VPN peer negotiation state (`QM_IDLE`).' },
    ],
  },
  {
    id: 'qos',
    course: 3,
    title: 'QoS',
    summary:
      'Classify and mark latency-sensitive VoIP traffic (DSCP EF) and apply Low Latency Queuing (LLQ) on congested WAN uplinks.',
    configuration: [
      { command: 'class-map match-any VOICE', short: 'class match-any VOICE', explanation: 'Create a QoS class matching VoIP traffic.' },
      { command: 'match ip dscp ef', short: 'mat ip ds ef', explanation: 'Match packets marked Expedited Forwarding (DSCP 46).' },
      { command: 'policy-map WAN_QOS', short: 'pol WAN_QOS', explanation: 'Create a QoS policy map defining queuing behavior.' },
      { command: 'class VOICE', explanation: 'Reference the VOICE traffic class.' },
      { command: 'priority percent 25', short: 'pri per 25', explanation: 'Assign strict LLQ priority queuing up to 25% of link bandwidth.' },
      { command: 'interface g0/1', short: 'int g0/1', explanation: 'Select the outbound WAN interface.' },
      { command: 'service-policy output WAN_QOS', short: 'serv out WAN_QOS', explanation: 'Attach the QoS policy outbound on G0/1.' },
    ],
    verification: [
      { command: 'show policy-map interface g0/1', short: 'sh pol int g0/1', explanation: 'Verify matched packets, priority queue rates, and QoS drop counters.' },
      { command: 'show class-map', short: 'sh class', explanation: 'Review configured traffic classification criteria.' },
    ],
  },
  {
    id: 'management-and-troubleshooting',
    course: 3,
    title: 'Management and troubleshooting',
    summary:
      'Synchronize clocks with NTP, ship event logs to Syslog, enable vendor-neutral LLDP discovery, and monitor neighbors.',
    configuration: [
      { command: 'ntp server 216.239.35.0', short: 'ntp serv 216.239.35.0', explanation: 'Synchronize router clock against a trusted NTP server (UDP 123).' },
      { command: 'service timestamps log datetime msec', short: 'serv time log dat msec', explanation: 'Stamp every Syslog message with accurate millisecond date/time.' },
      { command: 'logging host 192.168.10.50', short: 'logg host 192.168.10.50', explanation: 'Forward Syslog events to central collector 192.168.10.50 (UDP 514).' },
      { command: 'logging trap informational', short: 'logg trap info', explanation: 'Send severity levels 0 (Emergency) through 6 (Informational).' },
      { command: 'lldp run', explanation: 'Enable IEEE 802.1AB LLDP globally for multi-vendor neighbor discovery.' },
    ],
    verification: [
      { command: 'show ntp associations', short: 'sh ntp assoc', explanation: 'Confirm synchronized NTP peer (`*`), stratum level, and clock offset.' },
      { command: 'show logging', short: 'sh logg', explanation: 'Inspect Syslog server config and recent buffered device events.' },
      { command: 'show cdp neighbors detail', short: 'sh cdp nei det', explanation: 'View directly connected Cisco peers, ports, IOS versions, and management IPs.' },
      { command: 'show lldp neighbors detail', short: 'sh lldp nei det', explanation: 'View directly connected vendor-neutral LLDP neighbor details.' },
    ],
  },
  {
    id: 'automation-and-virtualization',
    course: 3,
    title: 'Automation and virtualization',
    summary:
      'Enable RESTCONF / NETCONF programmatic APIs over HTTPS/SSH so Ansible, Python, and SDN controllers can automate IOS XE devices.',
    configuration: [
      { command: 'ip http secure-server', short: 'ip http sec', explanation: 'Enable the HTTPS server (TCP 443) required for RESTCONF API access.' },
      { command: 'restconf', explanation: 'Activate RESTCONF for JSON/XML access to YANG-modeled config data.' },
      { command: 'netconf-yang', explanation: 'Enable NETCONF over SSH (TCP 830) for structured network automation.' },
    ],
    verification: [
      { command: 'show platform software yang-management process', short: 'sh plat soft yang proc', explanation: 'Verify RESTCONF and NETCONF-YANG daemons are running on IOS XE.' },
      { command: 'show netconf-yang sessions', short: 'sh netconf sess', explanation: 'List active automated NETCONF management sessions.' },
      { command: 'show version', short: 'sh ver', explanation: 'Confirm IOS XE software release, uptime, and hardware capabilities.' },
    ],
  },
];
