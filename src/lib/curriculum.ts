// src/lib/curriculum.ts
export interface LessonMeta {
  slug: string;
  title: string;
  summary: string;
  hasLab?: boolean;
}

export interface CourseModule {
  id: "ccna-1" | "ccna-2" | "ccna-3";
  code: string;
  title: string;
  description: string;
  lessons: LessonMeta[];
}

export const CURRICULUM: CourseModule[] = [
  {
    id: "ccna-1",
    code: "CCNA 1 (ITN)",
    title: "Introduction to Networks (Modules 1–17)",
    description: "Complete 17-module NetAcad ITN curriculum covering OSI/TCP-IP, Ethernet, IPv4/IPv6 subnetting, and IOS fundamentals.",
    lessons: [
      { slug: "mod-01-networking-today", title: "Module 1: Networking Today", summary: "Network components, representations, topologies, reliable networks, and trends." },
      { slug: "mod-02-basic-switch-end-device-config", title: "Module 2: Basic Switch and End Device Config", summary: "Cisco IOS access, navigation modes, basic device configuration, and saving configs.", hasLab: true },
      { slug: "mod-03-protocols-and-models", title: "Module 3: Protocols and Models", summary: "Protocol suites, standards organizations, OSI & TCP/IP models, and data encapsulation." },
      { slug: "mod-04-physical-layer", title: "Module 4: Physical Layer", summary: "Physical layer characteristics, copper cabling, UTP, and fiber-optic cabling." },
      { slug: "mod-05-number-systems", title: "Module 5: Number Systems", summary: "Binary, decimal, and hexadecimal conversions for IPv4, IPv6, and MAC addressing." },
      { slug: "mod-06-data-link-layer", title: "Module 6: Data Link Layer", summary: "Purpose of Layer 2, LAN/WAN topologies, and media access control methods." },
      { slug: "mod-07-ethernet-switching", title: "Module 7: Ethernet Switching", summary: "Ethernet frames, MAC addresses, switch MAC address tables, and switching speeds." },
      { slug: "mod-08-network-layer", title: "Module 8: Network Layer", summary: "IPv4/IPv6 packet headers, how a host routes, and router routing tables." },
      { slug: "mod-09-address-resolution", title: "Module 9: Address Resolution", summary: "MAC vs. IP, ARP operation, ARP spoofing threats, and IPv6 Neighbor Discovery." },
      { slug: "mod-10-basic-router-configuration", title: "Module 10: Basic Router Configuration", summary: "Initial router settings, configuring interfaces, and setting the default gateway.", hasLab: true },
      { slug: "mod-11-ipv4-addressing", title: "Module 11: IPv4 Addressing", summary: "IPv4 structure, unicast/broadcast/multicast, public vs. private, and subnetting.", hasLab: true },
      { slug: "mod-12-ipv6-addressing", title: "Module 12: IPv6 Addressing", summary: "IPv6 address representation, GUA, LLA, dynamic addressing (SLAAC/DHCPv6), and EUI-64." },
      { slug: "mod-13-icmp", title: "Module 13: ICMP", summary: "ICMPv4 and ICMPv6 messages, ping, and traceroute testing." },
      { slug: "mod-14-transport-layer", title: "Module 14: Transport Layer", summary: "TCP vs. UDP, port numbers, TCP 3-way handshake, reliability, and flow control." },
      { slug: "mod-15-application-layer", title: "Module 15: Application Layer", summary: "Peer-to-peer networks, HTTP/HTTPS, DNS, DHCP, and file-sharing protocols." },
      { slug: "mod-16-network-security-fundamentals", title: "Module 16: Network Security Fundamentals", summary: "Security threats, vulnerabilities, mitigation techniques, and device hardening." },
      { slug: "mod-17-build-a-small-network", title: "Module 17: Build a Small Network", summary: "Small network devices, applications, baseline troubleshooting, and verification." },
    ],
  },
  {
    id: "ccna-2",
    code: "CCNA 2 (SRWE)",
    title: "Switching, Routing & Wireless (Modules 1–16)",
    description: "Complete 16-module NetAcad SRWE curriculum covering VLANs, Inter-VLAN routing, STP, EtherChannel, WLANs, and static routing.",
    lessons: [
      { slug: "mod-01-basic-device-configuration", title: "Module 1: Basic Device Configuration", summary: "Switch initial settings, switch port configuration, SSH remote access, and basic routing.", hasLab: true },
      { slug: "mod-02-switching-concepts", title: "Module 2: Switching Concepts", summary: "Frame forwarding methods, collision domains, and broadcast domains." },
      { slug: "mod-03-vlans", title: "Module 3: VLANs", summary: "VLAN overview, multi-switch VLANs, 802.1Q trunk configuration, and DTP.", hasLab: true },
      { slug: "mod-04-inter-vlan-routing", title: "Module 4: Inter-VLAN Routing", summary: "Router-on-a-Stick, Layer 3 switch SVIs, and troubleshooting Inter-VLAN routing.", hasLab: true },
      { slug: "mod-05-stp-concepts", title: "Module 5: STP Concepts", summary: "Purpose of Spanning Tree, STP operations, root bridge election, and Rapid PVST+." },
      { slug: "mod-06-etherchannel", title: "Module 6: EtherChannel", summary: "EtherChannel operation, LACP/PAgP configuration, and troubleshooting port channels.", hasLab: true },
      { slug: "mod-07-dhcpv4", title: "Module 7: DHCPv4", summary: "DHCPv4 concepts, configuring a Cisco IOS DHCPv4 server, and DHCP relay agents." },
      { slug: "mod-08-slaac-and-dhcpv6", title: "Module 8: SLAAC and DHCPv6", summary: "IPv6 GUA assignment, SLAAC, Stateless DHCPv6, and Stateful DHCPv6." },
      { slug: "mod-09-fhrp-concepts", title: "Module 9: FHRP Concepts", summary: "First Hop Redundancy Protocols, HSRP operation, and HSRP priority/preemption." },
      { slug: "mod-10-lan-security-concepts", title: "Module 10: LAN Security Concepts", summary: "Endpoint security, AAA access control, MAC table attacks, and Layer 2 LAN threats." },
      { slug: "mod-11-switch-security-configuration", title: "Module 11: Switch Security Configuration", summary: "Port Security, DHCP Snooping, Dynamic ARP Inspection (DAI), and PortFast/BPDU Guard.", hasLab: true },
      { slug: "mod-12-wlan-concepts", title: "Module 12: WLAN Concepts", summary: "Wireless topologies, CAPWAP operation, channel management, and WLAN security threats." },
      { slug: "mod-13-wlan-configuration", title: "Module 13: WLAN Configuration", summary: "Remote site WLANs, WLC configuration, WPA2 Enterprise, and troubleshooting WLANs." },
      { slug: "mod-14-routing-concepts", title: "Module 14: Routing Concepts", summary: "Path determination, packet forwarding, routing table structure, and static vs. dynamic routing." },
      { slug: "mod-15-ip-static-routing", title: "Module 15: IP Static Routing", summary: "IPv4/IPv6 static routes, default static routes, floating static routes, and host routes.", hasLab: true },
      { slug: "mod-16-troubleshoot-static-default-routes", title: "Module 16: Troubleshoot Static & Default Routes", summary: "Packet processing with static routes and troubleshooting missing or misconfigured routes." },
    ],
  },
  {
    id: "ccna-3",
    code: "CCNA 3 (ENSA)",
    title: "Enterprise Networking & Automation (Modules 1–14)",
    description: "Complete 14-module NetAcad ENSA curriculum covering single-area OSPFv2, ACLs, NAT, WAN/VPNs, QoS, and network automation.",
    lessons: [
      { slug: "mod-01-single-area-ospfv2-concepts", title: "Module 1: Single-Area OSPFv2 Concepts", summary: "OSPF features, packet types, link-state operation, and DR/BDR election." },
      { slug: "mod-02-single-area-ospfv2-configuration", title: "Module 2: Single-Area OSPFv2 Configuration", summary: "Router IDs, point-to-point OSPF networks, multiaccess OSPF, and metric cost tuning.", hasLab: true },
      { slug: "mod-03-network-security-concepts", title: "Module 3: Network Security Concepts", summary: "Threat actors, malware, network/IP/TCP/UDP attacks, and cryptography fundamentals." },
      { slug: "mod-04-acl-concepts", title: "Module 4: ACL Concepts", summary: "Purpose of ACLs, wildcard masks, and guidelines for ACL placement." },
      { slug: "mod-05-acls-for-ipv4-configuration", title: "Module 5: ACLs for IPv4 Configuration", summary: "Standard and Extended IPv4 ACLs, named ACLs, and securing VTY lines.", hasLab: true },
      { slug: "mod-06-nat-for-ipv4", title: "Module 6: NAT for IPv4", summary: "NAT characteristics, Static NAT, Dynamic NAT, PAT (Overload), and NAT64.", hasLab: true },
      { slug: "mod-07-wan-concepts", title: "Module 7: WAN Concepts", summary: "Purpose of WANs, WAN operations, traditional vs. modern WAN, and internet connectivity." },
      { slug: "mod-08-vpn-and-ipsec-concepts", title: "Module 8: VPN and IPsec Concepts", summary: "Site-to-site vs. remote-access VPNs and the IPsec security framework." },
      { slug: "mod-09-qos-concepts", title: "Module 9: QoS Concepts", summary: "Network transmission quality, traffic characteristics, queuing algorithms, and QoS models." },
      { slug: "mod-10-network-management", title: "Module 10: Network Management", summary: "CDP, LLDP, NTP, SNMP, Syslog, and Cisco IOS image/file maintenance." },
      { slug: "mod-11-network-design", title: "Module 11: Network Design", summary: "Hierarchical network design, scalable architectures, and switch/router hardware selection." },
      { slug: "mod-12-network-troubleshooting", title: "Module 12: Network Troubleshooting", summary: "Network documentation, troubleshooting processes, tools, and layered symptom diagnosis." },
      { slug: "mod-13-network-virtualization", title: "Module 13: Network Virtualization", summary: "Cloud computing, virtualization, hypervisors, SDN architecture, and Cisco DNA Center." },
      { slug: "mod-14-network-automation", title: "Module 14: Network Automation", summary: "Automation overview, JSON/YAML/XML data formats, REST APIs, and Ansible/Puppet/Chef." },
    ],
  },
];