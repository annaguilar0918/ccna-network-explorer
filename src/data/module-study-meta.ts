export interface CheckpointTerm {
  term: string;
  explanation: string;
}

export interface ModuleVideoMeta {
  title: string;
  url: string;
  videoId?: string;
}

export interface ModuleStudyMeta {
  video: ModuleVideoMeta;
  checkpointTerms: CheckpointTerm[];
}

const CCNA_MODULE_META: Record<string, ModuleStudyMeta> = {
  // ================= CCNA 1 (ITN) =================
  'ccna-1/mod-01-networking-today': {
    video: {
      title: 'CCNA 1 Module 1: Networking Today — Full Lecture',
      url: 'https://www.youtube.com/watch?v=r1dheHIwYZ0',
      videoId: 'r1dheHIwYZ0',
    },
    checkpointTerms: [
      {
        term: 'End Device (Host)',
        explanation:
          'Any device that originates or receives network data, such as a laptop, phone, printer, or server.',
      },
      {
        term: 'Intermediary Device',
        explanation:
          'Hardware like switches, routers, and firewalls that connects end devices and directs traffic across paths.',
      },
      {
        term: 'Physical vs. Logical Topology',
        explanation:
          'Physical shows where rooms, racks, and cables sit; logical shows ports, subnets, and IP addressing.',
      },
      {
        term: 'LAN vs. WAN',
        explanation:
          'A LAN covers a local site under one admin; a WAN links distant LANs together through service providers.',
      },
      {
        term: 'Intranet vs. Extranet',
        explanation:
          'An intranet is private to employees; an extranet grants controlled access to outside partners or vendors.',
      },
      {
        term: 'Converged Network',
        explanation:
          'One shared network carrying data, voice, and video together using a single set of standards.',
      },
      {
        term: '4 Pillars of Reliability',
        explanation:
          'Fault Tolerance, Scalability, Quality of Service (QoS), and Security (including the CIA Triad).',
      },
    ],
  },
  'ccna-1/mod-02-basic-switch-end-device-config': {
    video: {
      title: 'CCNA 1 Module 2: Basic Switch and End Device Configuration',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+2+Basic+Switch+and+End+Device+Configuration',
    },
    checkpointTerms: [
      {
        term: 'Cisco IOS',
        explanation:
          'The operating system running on Cisco switches and routers, managed primarily through the CLI.',
      },
      {
        term: 'User EXEC vs. Privileged EXEC',
        explanation:
          'User EXEC (>) allows basic monitoring; Privileged EXEC (#) unlocks full show, copy, and config access.',
      },
      {
        term: 'Global Configuration Mode',
        explanation:
          'Entered via configure terminal to change device-wide settings like hostnames, banners, and passwords.',
      },
      {
        term: 'Console vs. SSH vs. Telnet',
        explanation:
          'Console is direct physical access; SSH is encrypted remote access (TCP 22); Telnet is unencrypted (TCP 23).',
      },
      {
        term: 'SVI (Switch Virtual Interface)',
        explanation:
          'A virtual interface such as interface vlan 1 that gives a Layer 2 switch an IP address for remote management.',
      },
      {
        term: 'running-config vs. startup-config',
        explanation:
          'Running-config lives in volatile RAM; startup-config is saved in NVRAM so settings survive a reboot.',
      },
    ],
  },
  'ccna-1/mod-03-protocols-and-models': {
    video: {
      title: 'CCNA 1 Module 3: Protocols and Models (OSI & TCP/IP)',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+3+Protocols+and+Models',
    },
    checkpointTerms: [
      {
        term: 'Protocol Suite',
        explanation:
          'A coordinated set of rules (like TCP/IP) that work together so different devices can exchange data.',
      },
      {
        term: 'OSI Model (7 Layers)',
        explanation:
          'Reference framework separating networking into Physical, Data Link, Network, Transport, Session, Presentation, and Application.',
      },
      {
        term: 'PDU (Protocol Data Unit)',
        explanation:
          'The name for data at each layer: Data (L7), Segment (L4), Packet (L3), Frame (L2), and Bits (L1).',
      },
      {
        term: 'Encapsulation',
        explanation:
          'Wrapping data with protocol headers (and an L2 trailer) as it moves down the stack before transmission.',
      },
      {
        term: 'End-to-End IP vs. Hop-to-Hop MAC',
        explanation:
          'Source/destination IP addresses stay the same end-to-end, while MAC addresses change at every router hop.',
      },
      {
        term: 'Default Gateway',
        explanation:
          'The local router interface a host sends frames to whenever the destination IP is on a remote subnet.',
      },
    ],
  },
  'ccna-1/mod-04-physical-layer': {
    video: {
      title: 'CCNA 1 Module 4: Physical Layer, Cabling & Wireless Media',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+4+Physical+Layer',
    },
    checkpointTerms: [
      {
        term: 'Bandwidth vs. Throughput vs. Goodput',
        explanation:
          'Bandwidth is theoretical max speed; throughput is actual measured bits/sec; goodput is usable app data after overhead.',
      },
      {
        term: 'Attenuation',
        explanation:
          'Gradual weakening of a signal over distance (copper Ethernet is limited to 100 meters).',
      },
      {
        term: 'UTP (Unshielded Twisted Pair)',
        explanation:
          'Standard Ethernet copper cable that uses twisted wire pairs to cancel out crosstalk interference.',
      },
      {
        term: 'Straight-Through vs. Crossover',
        explanation:
          'Straight-through connects unlike devices; crossover connects like devices (Auto-MDIX now handles this automatically).',
      },
      {
        term: 'Single-Mode vs. Multi-Mode Fiber',
        explanation:
          'Single-mode uses lasers for long-haul links (up to 100+ km); multi-mode uses LEDs for shorter campus runs.',
      },
      {
        term: 'EMI (Electromagnetic Interference)',
        explanation:
          'Electrical noise that disrupts copper signals; fiber-optic cabling is completely immune to EMI.',
      },
    ],
  },
  'ccna-1/mod-05-number-systems': {
    video: {
      title: 'CCNA 1 Module 5: Binary and Hexadecimal Number Systems',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+5+Number+Systems',
    },
    checkpointTerms: [
      {
        term: 'Binary (Base-2)',
        explanation:
          'Uses only 0 and 1; every IPv4 octet has 8 bits with positional values 128, 64, 32, 16, 8, 4, 2, and 1.',
      },
      {
        term: 'Octet (Byte)',
        explanation:
          'A group of 8 bits representing a decimal number from 0 to 255 in an IPv4 address.',
      },
      {
        term: 'Hexadecimal (Base-16)',
        explanation:
          'Uses digits 0–9 and letters A–F (10–15) to represent MAC and IPv6 addresses compactly.',
      },
      {
        term: 'Nibble',
        explanation:
          'Exactly 4 binary bits, which maps cleanly to a single hexadecimal character (0 through F).',
      },
      {
        term: 'Hextet',
        explanation:
          'A 16-bit (4 hex digit) section of an IPv6 address; IPv6 addresses contain 8 hextets total.',
      },
    ],
  },
  'ccna-1/mod-06-data-link-layer': {
    video: {
      title: 'CCNA 1 Module 6: Data Link Layer (Layer 2)',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+6+Data+Link+Layer',
    },
    checkpointTerms: [
      {
        term: 'LLC Sublayer (802.2)',
        explanation:
          'Upper Layer 2 sublayer that identifies which Layer 3 protocol (IPv4 or IPv6) sits inside the frame.',
      },
      {
        term: 'MAC Sublayer (802.3 / 802.11)',
        explanation:
          'Lower Layer 2 sublayer responsible for framing, physical addressing, error checking, and media access.',
      },
      {
        term: 'Half-Duplex vs. Full-Duplex',
        explanation:
          'Half-duplex sends or receives one way at a time; full-duplex sends and receives simultaneously with no collisions.',
      },
      {
        term: 'CSMA/CD vs. CSMA/CA',
        explanation:
          'CSMA/CD detects collisions on legacy half-duplex Ethernet; CSMA/CA avoids collisions on Wi-Fi networks.',
      },
      {
        term: 'FCS (Frame Check Sequence)',
        explanation:
          'CRC error-detection value in the frame trailer; switches silently drop any frame that fails FCS.',
      },
    ],
  },
  'ccna-1/mod-07-ethernet-switching': {
    video: {
      title: 'CCNA 1 Module 7: Ethernet Switching & MAC Tables',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+7+Ethernet+Switching',
    },
    checkpointTerms: [
      {
        term: 'MAC Address (48-bit)',
        explanation:
          'Burned-in Layer 2 hardware address split into a 24-bit vendor OUI and a 24-bit unique device ID.',
      },
      {
        term: 'MAC Address Table (CAM Table)',
        explanation:
          'Switch memory mapping learned source MAC addresses to the physical switch ports they arrived on.',
      },
      {
        term: 'Unknown Unicast Flooding',
        explanation:
          'When a destination MAC is not in the table, the switch forwards the frame out all VLAN ports except the ingress port.',
      },
      {
        term: 'Store-and-Forward Switching',
        explanation:
          'Receives the entire frame and verifies the FCS checksum before forwarding so corrupted frames are dropped.',
      },
      {
        term: 'Cut-Through Switching',
        explanation:
          'Starts forwarding as soon as the destination MAC is read, lowering latency at the cost of no error check.',
      },
    ],
  },
  'ccna-1/mod-08-network-layer': {
    video: {
      title: 'CCNA 1 Module 8: Network Layer & IP Routing',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+8+Network+Layer',
    },
    checkpointTerms: [
      {
        term: 'IPv4 vs. IPv6 Header',
        explanation:
          'IPv4 uses 32-bit addresses and variable headers; IPv6 uses 128-bit addresses with a simplified fixed 40-byte header.',
      },
      {
        term: 'Connectionless & Best-Effort',
        explanation:
          'IP sends packets without a prior handshake and relies on upper layers like TCP if guaranteed delivery is needed.',
      },
      {
        term: 'TTL / Hop Limit',
        explanation:
          'Counter decremented by 1 at every router; packets reaching 0 are dropped to prevent infinite routing loops.',
      },
      {
        term: 'Routing Table',
        explanation:
          'Router database listing directly connected, static, and dynamically learned networks along with exit interfaces.',
      },
      {
        term: 'Default Route (0.0.0.0/0)',
        explanation:
          'Gateway of last resort used when no more specific route matches a packet’s destination IP.',
      },
    ],
  },
  'ccna-1/mod-09-address-resolution': {
    video: {
      title: 'CCNA 1 Module 9: Address Resolution (ARP & IPv6 NDP)',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+9+Address+Resolution',
    },
    checkpointTerms: [
      {
        term: 'ARP (Address Resolution Protocol)',
        explanation:
          'Resolves a known local IPv4 address (or default gateway IP) into its Layer 2 MAC address.',
      },
      {
        term: 'ARP Request vs. ARP Reply',
        explanation:
          'ARP Requests are sent as Layer 2 broadcasts (FF:FF:FF:FF:FF:FF); the target sends back a unicast ARP Reply.',
      },
      {
        term: 'ARP Cache / Table',
        explanation:
          'Temporary memory on hosts and routers storing recent IP-to-MAC mappings to avoid repeated broadcasts.',
      },
      {
        term: 'ARP Spoofing / Poisoning',
        explanation:
          'Attack where a rogue host sends fake ARP replies to intercept or hijack local LAN traffic.',
      },
      {
        term: 'IPv6 Neighbor Discovery (NDP)',
        explanation:
          'Uses ICMPv6 Neighbor Solicitation and Neighbor Advertisement multicast messages instead of broadcasts.',
      },
    ],
  },
  'ccna-1/mod-10-basic-router-configuration': {
    video: {
      title: 'CCNA 1 Module 10: Basic Router Configuration',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+10+Basic+Router+Configuration',
    },
    checkpointTerms: [
      {
        term: 'no shutdown',
        explanation:
          'Router interfaces are administratively down by default and must be enabled with no shutdown.',
      },
      {
        term: 'ip address & ipv6 address',
        explanation:
          'Interface commands assigning Layer 3 addresses and subnet masks/prefixes to routed links.',
      },
      {
        term: 'show ip interface brief',
        explanation:
          'Fastest verification command to check interface IP addresses, Layer 1 status, and Layer 2 protocol status.',
      },
      {
        term: 'Default Gateway on a Switch',
        explanation:
          'Configured with ip default-gateway so a Layer 2 switch can send management traffic to remote subnets.',
      },
      {
        term: 'copy running-config startup-config',
        explanation:
          'Saves active router configuration changes to NVRAM so they persist after a power cycle.',
      },
    ],
  },
  'ccna-1/mod-11-ipv4-addressing': {
    video: {
      title: 'CCNA 1 Module 11: IPv4 Addressing & Subnetting',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+11+IPv4+Addressing+Subnetting',
    },
    checkpointTerms: [
      {
        term: 'Subnet Mask / CIDR Prefix',
        explanation:
          'Defines how many leading bits identify the network portion (e.g., /24 = 255.255.255.0).',
      },
      {
        term: 'Network vs. Broadcast Address',
        explanation:
          'First address in a subnet identifies the network; last address reaches all hosts; neither is assigned to a host.',
      },
      {
        term: 'Usable Host Formula (2^h - 2)',
        explanation:
          'Calculates usable host IPs from the number of host bits h by subtracting the network and broadcast addresses.',
      },
      {
        term: 'VLSM (Variable Length Subnet Mask)',
        explanation:
          'Subnetting a subnet into different sizes so each link gets only the host addresses it actually needs.',
      },
      {
        term: 'RFC 1918 Private IPv4 Ranges',
        explanation:
          'Internal non-routable ranges: 10.0.0.0/8, 172.16.0.0/12, and 192.168.0.0/16.',
      },
    ],
  },
  'ccna-1/mod-12-ipv6-addressing': {
    video: {
      title: 'CCNA 1 Module 12: IPv6 Addressing, GUA, LLA & SLAAC',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+12+IPv6+Addressing',
    },
    checkpointTerms: [
      {
        term: 'IPv6 Compression Rules',
        explanation:
          'Omit leading zeros in any hextet and replace one contiguous block of all-zero hextets with :: (once per address).',
      },
      {
        term: 'GUA (Global Unicast Address)',
        explanation:
          'Globally unique, internet-routable IPv6 address typically starting with 2000::/3.',
      },
      {
        term: 'LLA (Link-Local Address)',
        explanation:
          'FE80::/10 address required on every IPv6 interface for local-link communication and default gateway routing.',
      },
      {
        term: 'SLAAC',
        explanation:
          'Stateless Address Autoconfiguration lets hosts build their own IPv6 GUA using Router Advertisements without a DHCP server.',
      },
      {
        term: 'ipv6 unicast-routing',
        explanation:
          'Global Cisco IOS command required before a router forwards IPv6 packets or sends Router Advertisements.',
      },
    ],
  },
  'ccna-1/mod-13-icmp': {
    video: {
      title: 'CCNA 1 Module 13: ICMP, Ping & Traceroute',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+13+ICMP',
    },
    checkpointTerms: [
      {
        term: 'ICMP Echo Request / Reply',
        explanation:
          'Messages used by ping to verify two-way Layer 3 reachability between hosts.',
      },
      {
        term: 'Loopback Test (127.0.0.1 / ::1)',
        explanation:
          'Pinging the local loopback verifies that the host’s own TCP/IP stack is functioning properly.',
      },
      {
        term: 'Destination Unreachable & Time Exceeded',
        explanation:
          'ICMP error messages reporting missing routes, blocked ports, or expired TTL/Hop Limit values.',
      },
      {
        term: 'Traceroute / tracert',
        explanation:
          'Maps each router hop along a path by incrementally raising TTL/Hop Limit starting at 1.',
      },
      {
        term: 'ICMPv6 RS / RA',
        explanation:
          'Router Solicitation and Router Advertisement messages used by IPv6 hosts to learn prefixes and gateways.',
      },
    ],
  },
  'ccna-1/mod-14-transport-layer': {
    video: {
      title: 'CCNA 1 Module 14: Transport Layer (TCP vs. UDP)',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+14+Transport+Layer',
    },
    checkpointTerms: [
      {
        term: 'TCP (Transmission Control Protocol)',
        explanation:
          'Connection-oriented, reliable transport using sequence numbers, ACKs, flow control, and retransmissions.',
      },
      {
        term: 'UDP (User Datagram Protocol)',
        explanation:
          'Lightweight, connectionless transport with low overhead—ideal for VoIP, live video, DNS, and DHCP.',
      },
      {
        term: 'TCP 3-Way Handshake',
        explanation:
          'Establishes a session with SYN → SYN-ACK → ACK before application data is exchanged.',
      },
      {
        term: 'Port Numbers & Sockets',
        explanation:
          'Well-known ports (0–1023) identify services; an IP address plus port number forms a unique socket.',
      },
      {
        term: 'Window Size (Flow Control)',
        explanation:
          'Limits how many bytes a sender transmits before waiting for an acknowledgment so the receiver isn’t overwhelmed.',
      },
    ],
  },
  'ccna-1/mod-15-application-layer': {
    video: {
      title: 'CCNA 1 Module 15: Application Layer Protocols',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+15+Application+Layer',
    },
    checkpointTerms: [
      {
        term: 'HTTP / HTTPS (TCP 80 / 443)',
        explanation:
          'Transfers web pages via request/response; HTTPS encrypts the session using TLS.',
      },
      {
        term: 'DNS (UDP/TCP 53)',
        explanation:
          'Translates human-readable domain names into IPv4 (A) and IPv6 (AAAA) addresses.',
      },
      {
        term: 'DHCP (UDP 67/68)',
        explanation:
          'Automatically leases IP addresses, subnet masks, gateways, and DNS settings via Discover-Offer-Request-Ack.',
      },
      {
        term: 'SMTP, POP3 & IMAP',
        explanation:
          'SMTP (25/587) sends email; POP3 (110) downloads messages; IMAP (143) syncs folders with the server.',
      },
      {
        term: 'FTP vs. TFTP vs. SMB',
        explanation:
          'FTP (TCP 20/21) uses control+data channels; TFTP (UDP 69) is lightweight; SMB (TCP 445) shares LAN files/printers.',
      },
    ],
  },
  'ccna-1/mod-16-network-security-fundamentals': {
    video: {
      title: 'CCNA 1 Module 16: Network Security Fundamentals',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+16+Network+Security+Fundamentals',
    },
    checkpointTerms: [
      {
        term: 'Vulnerability vs. Threat vs. Exploit',
        explanation:
          'A vulnerability is a weakness, a threat is a potential danger, and an exploit is the technique that takes advantage of it.',
      },
      {
        term: 'Reconnaissance, Access & DoS Attacks',
        explanation:
          'Recon maps targets, access attacks steal or escalate privileges, and DoS/DDoS disrupts service availability.',
      },
      {
        term: 'Defense-in-Depth',
        explanation:
          'Layering multiple controls (firewalls, IPS, AAA, encryption, physical locks) so no single failure exposes the network.',
      },
      {
        term: 'SSH Hardening (transport input ssh)',
        explanation:
          'Disables plaintext Telnet on VTY lines and enforces encrypted remote administration with local/AAA login.',
      },
      {
        term: 'login block-for',
        explanation:
          'Cisco IOS command that temporarily locks out VTY login attempts after repeated failed passwords.',
      },
    ],
  },
  'ccna-1/mod-17-build-a-small-network': {
    video: {
      title: 'CCNA 1 Module 17: Build and Troubleshoot a Small Network',
      url: 'https://www.youtube.com/results?search_query=CCNA+1+ITN+Module+17+Build+a+Small+Network',
    },
    checkpointTerms: [
      {
        term: 'Network Baseline',
        explanation:
          'Captured snapshot of normal latency, utilization, and routing behavior used to spot anomalies later.',
      },
      {
        term: 'Structured Troubleshooting',
        explanation:
          'Identify problem → establish probable cause → test theory → implement fix → verify → document.',
      },
      {
        term: 'Bottom-Up vs. Top-Down vs. Divide-and-Conquer',
        explanation:
          'Systematic OSI approaches starting at Layer 1, Layer 7, or the middle (Layer 3 ping) to isolate faults faster.',
      },
      {
        term: 'show version & show running-config',
        explanation:
          'Core IOS commands for inspecting hardware/IOS details, uptime, and active device settings.',
      },
      {
        term: 'Duplex Mismatch',
        explanation:
          'Occurs when one end of a link runs full-duplex and the other half-duplex, causing late collisions and slowness.',
      },
    ],
  },

  // ================= CCNA 2 (SRWE) =================
  'ccna-2/mod-01-basic-device-configuration': {
    video: {
      title: 'CCNA 2 Module 1: Basic Device Configuration & SSH',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+1+Basic+Device+Configuration',
    },
    checkpointTerms: [
      {
        term: 'Switch Boot Sequence',
        explanation:
          'POST → Boot Loader → flash IOS image load → startup-config load into RAM.',
      },
      {
        term: 'Auto-MDIX',
        explanation:
          'Automatically detects cable wiring so straight-through or crossover cables both establish a link.',
      },
      {
        term: 'SSH Setup (crypto key generate rsa)',
        explanation:
          'Requires a hostname, ip domain-name, RSA key pair, local user, and transport input ssh on VTY lines.',
      },
      {
        term: 'Switch SVI & Default Gateway',
        explanation:
          'Assigns a management IP to a VLAN interface and points remote management traffic to a router.',
      },
      {
        term: 'show interfaces',
        explanation:
          'Reveals duplex, speed, input/output errors, CRC counts, and line/protocol status.',
      },
    ],
  },
  'ccna-2/mod-02-switching-concepts': {
    video: {
      title: 'CCNA 2 Module 2: Switching Concepts & Forwarding',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+2+Switching+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Collision Domain',
        explanation:
          'Segment where frames can collide; every switch port creates its own separate collision domain.',
      },
      {
        term: 'Broadcast Domain',
        explanation:
          'Area reached by a Layer 2 broadcast; switches flood broadcasts within a VLAN while routers stop them.',
      },
      {
        term: 'MAC Aging Timer',
        explanation:
          'Dynamic MAC entries expire (default 300 seconds on Cisco switches) if no traffic is heard from that host.',
      },
      {
        term: 'Port-Based vs. Shared Memory Buffering',
        explanation:
          'Controls how a switch queues incoming frames when ports operate at mismatched speeds.',
      },
      {
        term: 'Frame Forwarding Decision',
        explanation:
          'Switch learns the source MAC on ingress, then looks up the destination MAC to forward, filter, or flood.',
      },
    ],
  },
  'ccna-2/mod-03-vlans': {
    video: {
      title: 'CCNA 2 Module 3: VLANs, 802.1Q Trunks & DTP',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+3+VLANs+802.1Q+Trunks',
    },
    checkpointTerms: [
      {
        term: 'VLAN (Virtual LAN)',
        explanation:
          'Logically separates switch ports into independent Layer 2 broadcast domains for security and performance.',
      },
      {
        term: 'Access Port vs. Trunk Port',
        explanation:
          'An access port carries one data VLAN (plus optional voice VLAN); a trunk carries multiple VLANs across switches.',
      },
      {
        term: 'IEEE 802.1Q Tagging',
        explanation:
          'Inserts a 4-byte VLAN tag into Ethernet headers across trunk links so switches know which VLAN a frame belongs to.',
      },
      {
        term: 'Native VLAN',
        explanation:
          'The single VLAN sent untagged over an 802.1Q trunk; both ends must match to avoid security and STP issues.',
      },
      {
        term: 'DTP & switchport nonegotiate',
        explanation:
          'Cisco Dynamic Trunking Protocol negotiates trunks; best practice is static trunks with DTP disabled.',
      },
    ],
  },
  'ccna-2/mod-04-inter-vlan-routing': {
    video: {
      title: 'CCNA 2 Module 4: Inter-VLAN Routing (ROAS & L3 Switches)',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+4+Inter-VLAN+Routing',
    },
    checkpointTerms: [
      {
        term: 'Router-on-a-Stick (ROAS)',
        explanation:
          'Uses one physical router trunk interface divided into 802.1Q subinterfaces (e.g., G0/0.10) to route between VLANs.',
      },
      {
        term: 'encapsulation dot1Q <vlan-id>',
        explanation:
          'Subinterface command binding a router subinterface to its matching VLAN tag before assigning an IP.',
      },
      {
        term: 'Layer 3 Switch SVI Routing',
        explanation:
          'Routes between VLANs in hardware at wire speed using SVIs and the global ip routing command.',
      },
      {
        term: 'Routed Switch Port (no switchport)',
        explanation:
          'Converts a Layer 3 switch port from a Layer 2 switchport into a dedicated Layer 3 routed interface.',
      },
      {
        term: 'Inter-VLAN Troubleshooting',
        explanation:
          'Verify VLAN creation, trunk allowed lists, matching 802.1Q tags, parent interface no shutdown, and host gateways.',
      },
    ],
  },
  'ccna-2/mod-05-stp-concepts': {
    video: {
      title: 'CCNA 2 Module 5: Spanning Tree Protocol (STP & RSTP)',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+5+STP+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Broadcast Storm',
        explanation:
          'Runaway Layer 2 loop where broadcast frames multiply endlessly across redundant links and crash switches.',
      },
      {
        term: 'Root Bridge & Bridge ID (BID)',
        explanation:
          'Switch with the lowest Bridge ID (Priority + Extended System ID + MAC) wins Root Bridge election.',
      },
      {
        term: 'Root Port vs. Designated Port vs. Alternate Port',
        explanation:
          'Root Port is the lowest-cost path to the root; Designated Ports forward per segment; Alternate Ports block loops.',
      },
      {
        term: 'Rapid PVST+ (802.1w)',
        explanation:
          'Fast-converging Cisco per-VLAN spanning tree using Discarding, Learning, and Forwarding states.',
      },
      {
        term: 'PortFast & BPDU Guard',
        explanation:
          'PortFast brings access ports up immediately; BPDU Guard err-disables the port if a rogue switch sends BPDUs.',
      },
    ],
  },
  'ccna-2/mod-06-etherchannel': {
    video: {
      title: 'CCNA 2 Module 6: EtherChannel (LACP & PAgP)',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+6+EtherChannel',
    },
    checkpointTerms: [
      {
        term: 'EtherChannel (Port-Channel)',
        explanation:
          'Bundles up to 8 physical links into one logical interface so STP treats it as a single loop-free link.',
      },
      {
        term: 'LACP (802.3ad)',
        explanation:
          'Standards-based negotiation using Active and Passive modes (at least one side must be Active).',
      },
      {
        term: 'PAgP',
        explanation:
          'Cisco-proprietary negotiation using Desirable and Auto modes (at least one side must be Desirable).',
      },
      {
        term: 'Matching Port Parameters',
        explanation:
          'All bundled ports must match in speed, duplex, trunk/access mode, native VLAN, and allowed VLAN list.',
      },
      {
        term: 'show etherchannel summary',
        explanation:
          'Primary verification command; look for SU (Layer 2 up) or RU (Layer 3 up) and (P) on member ports.',
      },
    ],
  },
  'ccna-2/mod-07-dhcpv4': {
    video: {
      title: 'CCNA 2 Module 7: DHCPv4 Server & Relay Agent',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+7+DHCPv4',
    },
    checkpointTerms: [
      {
        term: 'DORA Process',
        explanation:
          'Four-step lease handshake: Discover (broadcast) → Offer → Request → Acknowledge.',
      },
      {
        term: 'ip dhcp excluded-address',
        explanation:
          'Reserves static IPs (routers, servers, printers) so the IOS DHCP server never leases them to clients.',
      },
      {
        term: 'DHCP Relay (ip helper-address)',
        explanation:
          'Configured on the client-facing router interface to forward DHCP broadcasts as unicast to a remote DHCP server.',
      },
      {
        term: 'show ip dhcp binding',
        explanation:
          'Displays active IPv4 leases, client MAC/client-IDs, and lease expiration times.',
      },
      {
        term: 'APIPA (169.254.0.0/16)',
        explanation:
          'Self-assigned link-local IPv4 address a Windows host falls back to when no DHCP server responds.',
      },
    ],
  },
  'ccna-2/mod-08-slaac-and-dhcpv6': {
    video: {
      title: 'CCNA 2 Module 8: SLAAC and DHCPv6 (Stateless & Stateful)',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+8+SLAAC+and+DHCPv6',
    },
    checkpointTerms: [
      {
        term: 'RA Flags (A, O, M)',
        explanation:
          'A=1 uses SLAAC; O=1 queries Stateless DHCPv6 for DNS/options; M=1 uses Stateful DHCPv6 for addresses.',
      },
      {
        term: 'SLAAC Only (A=1, O=0, M=0)',
        explanation:
          'Host generates its own IPv6 GUA and default gateway solely from Router Advertisement messages.',
      },
      {
        term: 'Stateless DHCPv6 (A=1, O=1, M=0)',
        explanation:
          'Host uses SLAAC for its IPv6 address and contacts DHCPv6 only for extra info like DNS servers.',
      },
      {
        term: 'Stateful DHCPv6 (A=0, O=0, M=1)',
        explanation:
          'DHCPv6 server assigns and tracks IPv6 addresses and DNS settings, while the RA still gives the default gateway.',
      },
      {
        term: 'DAD (Duplicate Address Detection)',
        explanation:
          'Host sends a Neighbor Solicitation for its own tentative IPv6 address to ensure no other host uses it.',
      },
    ],
  },
  'ccna-2/mod-09-fhrp-concepts': {
    video: {
      title: 'CCNA 2 Module 9: First Hop Redundancy Protocols (HSRP)',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+9+FHRP+HSRP+Concepts',
    },
    checkpointTerms: [
      {
        term: 'FHRP (First Hop Redundancy Protocol)',
        explanation:
          'Groups two or more routers behind one virtual IP/MAC gateway so hosts keep connectivity if a router fails.',
      },
      {
        term: 'HSRP Active vs. Standby Router',
        explanation:
          'Active router forwards traffic for the virtual gateway; Standby monitors hellos and takes over on failure.',
      },
      {
        term: 'HSRP Priority & Preemption',
        explanation:
          'Higher priority (default 100) wins Active role; standby preempt lets a recovered higher-priority router reclaim Active.',
      },
      {
        term: 'HSRP vs. VRRP vs. GLBP',
        explanation:
          'HSRP and GLBP (load-balancing) are Cisco-proprietary; VRRP is the open standards-based equivalent.',
      },
      {
        term: 'show standby brief',
        explanation:
          'Quickly verifies HSRP group number, priority, preemption status, active/standby IPs, and virtual IP.',
      },
    ],
  },
  'ccna-2/mod-10-lan-security-concepts': {
    video: {
      title: 'CCNA 2 Module 10: LAN Security Concepts & L2 Threats',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+10+LAN+Security+Concepts',
    },
    checkpointTerms: [
      {
        term: 'AAA (Authentication, Authorization, Accounting)',
        explanation:
          'Verifies who a user is, controls what they can do, and logs their actions via RADIUS or TACACS+.',
      },
      {
        term: '802.1X Port-Based Access Control',
        explanation:
          'Blocks switch port traffic until the supplicant authenticates through the authenticator to a RADIUS server.',
      },
      {
        term: 'MAC Table Overflow Attack',
        explanation:
          'Floods a switch with fake source MACs until its CAM table fills and it starts broadcasting traffic like a hub.',
      },
      {
        term: 'VLAN Hopping',
        explanation:
          'Exploits DTP auto-trunking or double 802.1Q tagging to inject frames into unauthorized VLANs.',
      },
      {
        term: 'DHCP Starvation & Rogue DHCP',
        explanation:
          'Exhausts the real DHCP pool so a rogue server can hand out a malicious gateway and DNS address.',
      },
    ],
  },
  'ccna-2/mod-11-switch-security-configuration': {
    video: {
      title: 'CCNA 2 Module 11: Switch Security Configuration (Port Security, DAI)',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+11+Switch+Security+Configuration',
    },
    checkpointTerms: [
      {
        term: 'Port Security',
        explanation:
          'Limits how many MAC addresses (and which specific MACs) are permitted on an access port.',
      },
      {
        term: 'Violation Modes (Shutdown, Restrict, Protect)',
        explanation:
          'Shutdown err-disables the port (default); Restrict drops + logs + increments counter; Protect silently drops.',
      },
      {
        term: 'DHCP Snooping',
        explanation:
          'Blocks rogue DHCP server replies on untrusted ports and builds a binding table of legitimate leases.',
      },
      {
        term: 'Dynamic ARP Inspection (DAI)',
        explanation:
          'Validates ARP packets on untrusted ports against the DHCP Snooping binding table to stop ARP spoofing.',
      },
      {
        term: 'Sticky MAC Learning',
        explanation:
          'Dynamically learns allowed MAC addresses and saves them directly into running-config.',
      },
    ],
  },
  'ccna-2/mod-12-wlan-concepts': {
    video: {
      title: 'CCNA 2 Module 12: WLAN Concepts, CAPWAP & Wi-Fi Security',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+12+WLAN+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Autonomous AP vs. Lightweight AP (LAP)',
        explanation:
          'Autonomous APs are managed individually; Lightweight APs are centrally managed by a Wireless LAN Controller (WLC).',
      },
      {
        term: 'CAPWAP Tunnel (UDP 5246/5247)',
        explanation:
          'Encapsulates control (DTLS-encrypted) and data traffic between a Lightweight AP and its WLC.',
      },
      {
        term: 'Non-Overlapping 2.4 GHz Channels',
        explanation:
          'Channels 1, 6, and 11 do not overlap and should be alternated across adjacent APs to avoid co-channel interference.',
      },
      {
        term: 'WPA2 vs. WPA3',
        explanation:
          'WPA2 uses AES-CCMP; WPA3 adds Simultaneous Authentication of Equals (SAE) to defeat offline dictionary attacks.',
      },
      {
        term: 'Personal (PSK) vs. Enterprise (802.1X)',
        explanation:
          'Personal uses a shared passphrase; Enterprise authenticates individual users against a RADIUS server.',
      },
    ],
  },
  'ccna-2/mod-13-wlan-configuration': {
    video: {
      title: 'CCNA 2 Module 13: WLAN & WLC Configuration',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+13+WLAN+Configuration',
    },
    checkpointTerms: [
      {
        term: 'WLC Dynamic Interface',
        explanation:
          'Virtual interface on a WLC mapping a specific wireless SSID to a wired VLAN on the trunk link.',
      },
      {
        term: 'SSID (Service Set Identifier)',
        explanation:
          'The human-readable wireless network name advertised by access points (unless broadcast is hidden).',
      },
      {
        term: 'SNMP & RADIUS on WLC',
        explanation:
          'Configures external monitoring and centralized WPA2/WPA3-Enterprise user authentication on the controller.',
      },
      {
        term: 'AP Manager / Management Interface',
        explanation:
          'Dedicated WLC interface used for admin GUI/SSH access and terminating CAPWAP tunnels from APs.',
      },
      {
        term: 'WLAN Troubleshooting Flow',
        explanation:
          'Check client Wi-Fi settings, RF coverage/channels, SSID-to-VLAN mapping, trunk config, and DHCP reachability.',
      },
    ],
  },
  'ccna-2/mod-14-routing-concepts': {
    video: {
      title: 'CCNA 2 Module 14: Routing Concepts & Longest Prefix Match',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+14+Routing+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Longest Prefix Match',
        explanation:
          'A router always selects the matching route with the longest subnet mask (most specific prefix) first.',
      },
      {
        term: 'Administrative Distance (AD)',
        explanation:
          'Trustworthiness rating (lower wins) when two different routing sources advertise the exact same prefix (Connected=0, Static=1, OSPF=110).',
      },
      {
        term: 'Metric',
        explanation:
          'Cost value used within a single routing protocol (like OSPF cost) to pick the best path to a network.',
      },
      {
        term: 'CEF (Cisco Express Forwarding)',
        explanation:
          'Fastest Cisco packet-forwarding mechanism using prebuilt FIB and Adjacency tables.',
      },
      {
        term: 'Equal-Cost Load Balancing',
        explanation:
          'When multiple paths to the same destination share the exact same AD and metric, the router shares traffic across them.',
      },
    ],
  },
  'ccna-2/mod-15-ip-static-routing': {
    video: {
      title: 'CCNA 2 Module 15: IPv4 & IPv6 Static Routing',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+15+IP+Static+Routing',
    },
    checkpointTerms: [
      {
        term: 'Standard Static Route',
        explanation:
          'Manually configured route using ip route <network> <mask> <next-hop | exit-intf>.',
      },
      {
        term: 'Default Static Route (0.0.0.0 0.0.0.0 / ::/0)',
        explanation:
          'Matches any unknown destination and forwards packets toward a stub router or ISP.',
      },
      {
        term: 'Floating Static Route',
        explanation:
          'Backup static route configured with a higher Administrative Distance so it enters the routing table only if the primary fails.',
      },
      {
        term: 'Host Route (/32 or /128)',
        explanation:
          'Static route pointing to one exact host IP address (e.g., 255.255.255.255).',
      },
      {
        term: 'Recursive vs. Fully Specified Static Route',
        explanation:
          'Next-hop-only routes require a second lookup; specifying both exit interface and next-hop avoids extra lookups on multiaccess links.',
      },
    ],
  },
  'ccna-2/mod-16-troubleshoot-static-default-routes': {
    video: {
      title: 'CCNA 2 Module 16: Troubleshoot Static & Default Routes',
      url: 'https://www.youtube.com/results?search_query=CCNA+2+SRWE+Module+16+Troubleshoot+Static+Default+Routes',
    },
    checkpointTerms: [
      {
        term: 'Asymmetric / Missing Return Route',
        explanation:
          'Pings fail even when outbound routing works if the remote router lacks a route back to the source subnet.',
      },
      {
        term: 'Routing Loop',
        explanation:
          'Two routers point to each other for the same prefix, bouncing packets until TTL hits 0.',
      },
      {
        term: 'show ip route static',
        explanation:
          'Filters the routing table to display only active static routes (static routes disappear if their next hop is unreachable).',
      },
      {
        term: 'Extended Ping',
        explanation:
          'Lets you choose a specific source interface IP to verify return routing from a LAN subnet.',
      },
      {
        term: 'show cdp neighbors',
        explanation:
          'Confirms directly connected Cisco neighbor interfaces and IP addresses when checking next-hop accuracy.',
      },
    ],
  },

  // ================= CCNA 3 (ENSA) =================
  'ccna-3/mod-01-single-area-ospfv2-concepts': {
    video: {
      title: 'CCNA 3 Module 1: Single-Area OSPFv2 Concepts',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+1+Single-Area+OSPFv2+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Link-State Routing (OSPF)',
        explanation:
          'Routers flood LSAs to build an identical Link-State Database (LSDB) and run Dijkstra’s SPF algorithm to pick best paths.',
      },
      {
        term: 'Three OSPF Tables',
        explanation:
          'Neighbor table (adjacencies), LSDB/Topology table (full area map), and Routing table (best SPF routes).',
      },
      {
        term: 'OSPF Packet Types',
        explanation:
          'Hello, DBD (Database Description), LSR (Request), LSU (Update), and LSAck (Acknowledgment).',
      },
      {
        term: 'DR & BDR Election',
        explanation:
          'On multiaccess Ethernet segments, Designated and Backup Designated Routers reduce LSA flooding overhead.',
      },
      {
        term: 'Area 0 (Backbone Area)',
        explanation:
          'Core OSPF area; single-area CCNA OSPF places every router interface in Area 0.',
      },
    ],
  },
  'ccna-3/mod-02-single-area-ospfv2-configuration': {
    video: {
      title: 'CCNA 3 Module 2: Single-Area OSPFv2 Configuration',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+2+Single-Area+OSPFv2+Configuration',
    },
    checkpointTerms: [
      {
        term: 'OSPF Router ID Priority',
        explanation:
          '1) Explicit router-id command → 2) Highest active Loopback IP → 3) Highest active physical interface IP.',
      },
      {
        term: 'OSPF Cost & Reference Bandwidth',
        explanation:
          'Cost = Reference Bandwidth / Interface Bandwidth; raise auto-cost reference-bandwidth so 1G/10G links get distinct costs.',
      },
      {
        term: 'passive-interface',
        explanation:
          'Stops OSPF Hello packets from leaving LAN-facing ports while still advertising that subnet into OSPF.',
      },
      {
        term: 'default-information originate',
        explanation:
          'Propagates a configured default static route to all other OSPF routers as an External Type 2 (O*E2) route.',
      },
      {
        term: 'Adjacency Requirements',
        explanation:
          'Neighbors must match on subnet, Area ID, Hello/Dead timers, network type, and authentication.',
      },
    ],
  },
  'ccna-3/mod-03-network-security-concepts': {
    video: {
      title: 'CCNA 3 Module 3: Network Security Concepts & Cryptography',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+3+Network+Security+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Symmetric vs. Asymmetric Encryption',
        explanation:
          'Symmetric (AES) uses one shared secret key for fast bulk encryption; asymmetric (RSA/ECC) uses a public/private key pair.',
      },
      {
        term: 'Hashing (SHA-256 / HMAC)',
        explanation:
          'Creates a one-way digital fingerprint to verify data integrity and detect tampering.',
      },
      {
        term: 'Diffie-Hellman (DH)',
        explanation:
          'Lets two peers securely agree on a shared symmetric secret key across an untrusted public network.',
      },
      {
        term: 'PKI & Digital Certificates',
        explanation:
          'Trusted Certificate Authorities (CAs) sign certificates to bind public keys to verified identities.',
      },
      {
        term: 'IPS vs. IDS',
        explanation:
          'IDS passively monitors and alerts on attacks; IPS sits inline and actively drops malicious traffic.',
      },
    ],
  },
  'ccna-3/mod-04-acl-concepts': {
    video: {
      title: 'CCNA 3 Module 4: Access Control List (ACL) Concepts',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+4+ACL+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Top-Down Processing & Implicit Deny',
        explanation:
          'ACLs evaluate rules sequentially and stop on the first match; any unmatched packet hits an invisible deny any at the bottom.',
      },
      {
        term: 'Wildcard Mask',
        explanation:
          'Bitmask where 0 means "must match" and 1 means "ignore" (inverse of a subnet mask; 255.255.255.255 minus mask).',
      },
      {
        term: 'Standard vs. Extended ACL',
        explanation:
          'Standard (1–99) filters only by source IPv4; Extended (100–199) filters by source/dest IP, protocol, and port.',
      },
      {
        term: 'ACL Placement Rule',
        explanation:
          'Place Standard ACLs closest to the destination; place Extended ACLs closest to the source.',
      },
      {
        term: 'One ACL Per Protocol, Direction & Interface',
        explanation:
          'An interface can hold at most one inbound and one outbound IPv4 ACL at a time.',
      },
    ],
  },
  'ccna-3/mod-05-acls-for-ipv4-configuration': {
    video: {
      title: 'CCNA 3 Module 5: Configuring Standard & Extended IPv4 ACLs',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+5+ACLs+for+IPv4+Configuration',
    },
    checkpointTerms: [
      {
        term: 'Named ACL (ip access-list)',
        explanation:
          'Uses descriptive names and sequence numbers so you can insert or delete individual lines without recreating the list.',
      },
      {
        term: 'ip access-group <name> in|out',
        explanation:
          'Applies a data-plane ACL to a router interface in the inbound or outbound direction.',
      },
      {
        term: 'access-class <name> in',
        explanation:
          'Applies a Standard ACL to VTY lines to restrict which admin subnets can SSH into the device.',
      },
      {
        term: 'host & any Keywords',
        explanation:
          'host x.x.x.x equals wildcard 0.0.0.0; any equals 0.0.0.0 255.255.255.255.',
      },
      {
        term: 'show access-lists',
        explanation:
          'Displays ACL sequence numbers and hit counters to verify which rules are matching traffic.',
      },
    ],
  },
  'ccna-3/mod-06-nat-for-ipv4': {
    video: {
      title: 'CCNA 3 Module 6: NAT & PAT for IPv4',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+6+NAT+for+IPv4',
    },
    checkpointTerms: [
      {
        term: 'Inside Local vs. Inside Global',
        explanation:
          'Inside Local is the private internal IP; Inside Global is the public IP representing that host on the internet.',
      },
      {
        term: 'Static NAT',
        explanation:
          'Permanent 1-to-1 mapping between one private IP and one public IP (commonly used for public-facing servers).',
      },
      {
        term: 'Dynamic NAT',
        explanation:
          'Maps private IPs on a first-come, first-served basis from a pool of public IPv4 addresses.',
      },
      {
        term: 'PAT (NAT Overload)',
        explanation:
          'Maps thousands of private hosts onto a single public IP by tracking unique TCP/UDP source port numbers.',
      },
      {
        term: 'ip nat inside / ip nat outside',
        explanation:
          'Interface commands that MUST be configured on LAN and WAN ports or NAT translations will never trigger.',
      },
    ],
  },
  'ccna-3/mod-07-wan-concepts': {
    video: {
      title: 'CCNA 3 Module 7: WAN Concepts & Modern Connectivity',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+7+WAN+Concepts',
    },
    checkpointTerms: [
      {
        term: 'CPE, Demarcation Point & Local Loop',
        explanation:
          'CPE is customer gear, the demarc is where provider responsibility ends, and the local loop links the site to the ISP CO.',
      },
      {
        term: 'Private vs. Public WAN',
        explanation:
          'Private WANs use dedicated leased lines, Metro Ethernet, or MPLS; public WANs use broadband internet + VPN.',
      },
      {
        term: 'MPLS (Multiprotocol Label Switching)',
        explanation:
          'Provider backbone forwarding traffic using short labels to support multi-site QoS and VPNs.',
      },
      {
        term: 'Metro Ethernet / Ethernet WAN',
        explanation:
          'Extends familiar high-speed Ethernet framing across metropolitan areas without serial conversion.',
      },
      {
        term: 'SD-WAN',
        explanation:
          'Software-defined WAN that dynamically steers application traffic across multiple broadband, LTE, and MPLS links.',
      },
    ],
  },
  'ccna-3/mod-08-vpn-and-ipsec-concepts': {
    video: {
      title: 'CCNA 3 Module 8: VPN & IPsec Concepts',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+8+VPN+and+IPsec+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Site-to-Site vs. Remote-Access VPN',
        explanation:
          'Site-to-site connects entire branch networks via gateways; remote-access connects individual mobile users.',
      },
      {
        term: 'GRE Tunnel (IP Protocol 47)',
        explanation:
          'Encapsulates IP and multicast/routing protocols across a WAN, but provides NO encryption on its own (pair with IPsec).',
      },
      {
        term: 'IPsec Framework',
        explanation:
          'Provides Confidentiality (AES), Integrity (SHA/HMAC), Authentication (PSK/RSA), and Anti-Replay via DH key exchange.',
      },
      {
        term: 'ESP vs. AH',
        explanation:
          'ESP (IP 50) provides both encryption and integrity; AH (IP 51) provides integrity/authentication without encryption.',
      },
      {
        term: 'Tunnel Mode vs. Transport Mode',
        explanation:
          'Tunnel mode encrypts the entire original IP packet with a new outer header (used for site-to-site VPNs).',
      },
    ],
  },
  'ccna-3/mod-09-qos-concepts': {
    video: {
      title: 'CCNA 3 Module 9: Quality of Service (QoS) Concepts',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+9+QoS+Concepts',
    },
    checkpointTerms: [
      {
        term: 'Delay, Jitter & Packet Loss',
        explanation:
          'Delay is transit time, jitter is uneven delay between packets (hurts voice), and packet loss drops frames during congestion.',
      },
      {
        term: 'Classification & Marking (CoS / DSCP)',
        explanation:
          'Identifies traffic types at the trust boundary and tags packets (L2 CoS or L3 DSCP EF=46 for voice).',
      },
      {
        term: 'LLQ (Low Latency Queuing)',
        explanation:
          'Adds a strict priority queue to CBWFQ so voice and real-time video always transmit first.',
      },
      {
        term: 'Policing vs. Shaping',
        explanation:
          'Policing drops or re-marks excess traffic immediately; shaping buffers excess packets to smooth bursts.',
      },
      {
        term: 'DiffServ Model',
        explanation:
          'Scalable QoS model where routers make per-hop forwarding decisions based on DSCP packet markings.',
      },
    ],
  },
  'ccna-3/mod-10-network-management': {
    video: {
      title: 'CCNA 3 Module 10: Network Management (CDP, LLDP, NTP, SNMP, Syslog)',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+10+Network+Management',
    },
    checkpointTerms: [
      {
        term: 'CDP vs. LLDP',
        explanation:
          'Layer 2 discovery protocols showing directly connected neighbors; CDP is Cisco-only while LLDP (802.1AB) is vendor-neutral.',
      },
      {
        term: 'NTP (UDP 123)',
        explanation:
          'Synchronizes clocks across routers and switches using stratum levels so logs and certificates align accurately.',
      },
      {
        term: 'Syslog Severity Levels (0–7)',
        explanation:
          'Ranges from 0 (Emergency) down to 7 (Debugging); lower numbers indicate more severe events.',
      },
      {
        term: 'SNMPv3 (UDP 161/162)',
        explanation:
          'Monitors device MIB stats and traps securely with both authentication and encryption (unlike v1/v2c community strings).',
      },
      {
        term: 'IOS Image Backup & Recovery',
        explanation:
          'Copy IOS images and configs off-box to a TFTP/FTP server and control boot order with boot system.',
      },
    ],
  },
  'ccna-3/mod-11-network-design': {
    video: {
      title: 'CCNA 3 Module 11: Hierarchical Network Design',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+11+Network+Design',
    },
    checkpointTerms: [
      {
        term: 'Three-Tier Design (Access, Distribution, Core)',
        explanation:
          'Access connects end devices, Distribution enforces policy/routing, and Core provides ultra-fast backbone switching.',
      },
      {
        term: 'Collapsed Core (Two-Tier)',
        explanation:
          'Combines Distribution and Core layers into one tier for small-to-medium campuses to reduce cost.',
      },
      {
        term: 'Spine-Leaf Architecture',
        explanation:
          'Modern data center topology where every leaf switch connects to every spine switch for predictable low latency.',
      },
      {
        term: 'Failure Domain',
        explanation:
          'Portion of the network impacted when a device or link fails—kept small using Layer 3 boundaries and redundancy.',
      },
      {
        term: 'PoE (Power over Ethernet)',
        explanation:
          'Delivers electrical power over UTP cabling to IP phones, wireless APs, and security cameras.',
      },
    ],
  },
  'ccna-3/mod-12-network-troubleshooting': {
    video: {
      title: 'CCNA 3 Module 12: Enterprise Network Troubleshooting',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+12+Network+Troubleshooting',
    },
    checkpointTerms: [
      {
        term: 'Network Documentation',
        explanation:
          'Up-to-date physical/logical diagrams, IP spreadsheets, and configuration backups speed up root-cause analysis.',
      },
      {
        term: 'Divide-and-Conquer Method',
        explanation:
          'Start testing at Layer 3 (ping); if it fails, move down to Layers 1–2; if it succeeds, move up to Layers 4–7.',
      },
      {
        term: 'Layer 1–2 Symptom Clues',
        explanation:
          'Interface down/down, CRC errors, duplex mismatches, wrong access VLAN, or STP blocked ports.',
      },
      {
        term: 'Layer 3–7 Symptom Clues',
        explanation:
          'Missing routes, wrong default gateway, ACL blocking traffic, NAT mismatch, or failed DNS resolution.',
      },
      {
        term: 'Packet Sniffer / SPAN',
        explanation:
          'Mirrors switch port traffic to an analyzer like Wireshark to inspect exact frames and headers.',
      },
    ],
  },
  'ccna-3/mod-13-network-virtualization': {
    video: {
      title: 'CCNA 3 Module 13: Network Virtualization, Cloud & SDN',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+13+Network+Virtualization',
    },
    checkpointTerms: [
      {
        term: 'Cloud Service Models (SaaS, PaaS, IaaS)',
        explanation:
          'SaaS delivers ready apps, PaaS delivers developer runtimes, and IaaS delivers virtual compute/network hardware.',
      },
      {
        term: 'Type 1 vs. Type 2 Hypervisor',
        explanation:
          'Type 1 (bare-metal, e.g., ESXi) runs directly on server hardware; Type 2 runs on top of a host OS.',
      },
      {
        term: 'Control Plane vs. Data Plane',
        explanation:
          'Control plane builds routing/forwarding decisions; Data plane actually moves packets out interfaces.',
      },
      {
        term: 'SDN (Software-Defined Networking)',
        explanation:
          'Centralizes the control plane in a software controller that programs network devices via southbound APIs.',
      },
      {
        term: 'Cisco Catalyst Center (DNA Center) & ACI',
        explanation:
          'Intent-based networking controllers automating enterprise campus (Catalyst Center) and data center (ACI) fabrics.',
      },
    ],
  },
  'ccna-3/mod-14-network-automation': {
    video: {
      title: 'CCNA 3 Module 14: Network Automation, JSON, REST APIs & Ansible',
      url: 'https://www.youtube.com/results?search_query=CCNA+3+ENSA+Module+14+Network+Automation',
    },
    checkpointTerms: [
      {
        term: 'JSON, YAML & XML',
        explanation:
          'Structured data formats used by APIs and automation tools (JSON uses {key: value}, YAML uses indentation).',
      },
      {
        term: 'REST API & CRUD Verbs',
        explanation:
          'HTTP-based API mapping Create=POST, Read=GET, Update=PUT/PATCH, and Delete=DELETE over HTTPS.',
      },
      {
        term: 'Northbound vs. Southbound APIs',
        explanation:
          'Northbound APIs let apps talk to an SDN controller; Southbound APIs (NETCONF/OpenFlow) program switches/routers.',
      },
      {
        term: 'Ansible vs. Puppet vs. Chef',
        explanation:
          'Ansible is agentless (push over SSH using YAML playbooks); Puppet and Chef typically use agents (pull model).',
      },
      {
        term: 'Idempotency',
        explanation:
          'Running the same automation playbook repeatedly produces the exact same end state without unintended side effects.',
      },
    ],
  },
};

export function getModuleStudyMeta(
  courseId: string,
  slug: string,
  fallbackTitle: string
): ModuleStudyMeta {
  const key = `${courseId}/${slug}`;
  if (CCNA_MODULE_META[key]) {
    return CCNA_MODULE_META[key];
  }
  return {
    video: {
      title: fallbackTitle,
      url: `https://www.youtube.com/results?search_query=${encodeURIComponent(`CCNA 200-301 ${fallbackTitle}`)}`,
    },
    checkpointTerms: [
      {
        term: fallbackTitle,
        explanation:
          'Review the core concepts, Cisco IOS verification commands, and exam objectives for this module.',
      },
    ],
  };
}
