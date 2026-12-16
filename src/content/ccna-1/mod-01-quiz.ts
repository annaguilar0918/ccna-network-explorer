export type QuestionType = 'single' | 'multiple' | 'scenario' | 'boolean';

export interface QuizQuestion {
  id: number;
  type: QuestionType;
  topic: string;
  question: string;
  options: string[];
  correctIndices: number[];
  explanation: string;
  examTip: string;
}

export interface Flashcard {
  id: number;
  category: 'MUST MEMORIZE' | 'MUST UNDERSTAND';
  term: string;
  definition: string;
}

export const module1Flashcards: Flashcard[] = [
  {
    id: 1,
    category: 'MUST MEMORIZE',
    term: '4 Pillars of Reliable Networks',
    definition:
      'Fault Tolerance, Scalability, Quality of Service (QoS), and Security.',
  },
  {
    id: 2,
    category: 'MUST UNDERSTAND',
    term: 'Packet-Switched Fault Tolerance',
    definition:
      'Data is split into individual packets that can dynamically route over multiple alternate paths if a router or link fails.',
  },
  {
    id: 3,
    category: 'MUST MEMORIZE',
    term: 'Scalability (CCNA Definition)',
    definition:
      'The ability of a network to expand quickly and easily to support new users and applications without degrading performance for existing users.',
  },
  {
    id: 4,
    category: 'MUST MEMORIZE',
    term: 'Converged Network',
    definition:
      'A single unified network infrastructure carrying data, voice, and video traffic simultaneously using one set of standards.',
  },
  {
    id: 5,
    category: 'MUST MEMORIZE',
    term: 'CIA Triad',
    definition:
      'Confidentiality (only authorized recipients read data), Integrity (data is not altered in transit), and Availability (timely, reliable access for authorized users).',
  },
  {
    id: 6,
    category: 'MUST MEMORIZE',
    term: 'Small Home vs. SOHO Network',
    definition:
      'Small Home connects a few home devices to each other and the public internet; SOHO connects remote/home office devices to a corporate network.',
  },
  {
    id: 7,
    category: 'MUST MEMORIZE',
    term: 'Intranet vs. Extranet',
    definition:
      'Intranet is internal to an organization (employees only); Extranet grants controlled, secure access to external partners, suppliers, or contractors.',
  },
  {
    id: 8,
    category: 'MUST UNDERSTAND',
    term: 'Physical vs. Logical Topology',
    definition:
      'Physical shows rooms, racks, and cable runs; Logical shows device ports, router subnet boundaries, and IP addressing schemes.',
  },
];

export const module1Questions: QuizQuestion[] = [
  {
    id: 1,
    type: 'single',
    topic: '1.2 Network Components',
    question:
      'Which network component is responsible for regenerating and retransmitting degraded data signals while maintaining information about pathways through the network?',
    options: [
      'End device',
      'Intermediary device',
      'Network interface card',
      'Copper twisted-pair media',
    ],
    correctIndices: [1],
    explanation:
      'Switches, routers, and repeaters are intermediary devices that regenerate signals, maintain pathway tables, and notify other devices of errors.',
    examTip: 'Remember the 3 component categories: End Devices, Intermediary Devices, and Network Media.',
  },
  {
    id: 2,
    type: 'single',
    topic: '1.3 Network Representations and Topologies',
    question:
      'A network administrator is creating documentation that shows the exact wiring closets, rack locations, and cable runs between three floors of an office building. Which type of diagram is the administrator creating?',
    options: [
      'Logical topology diagram',
      'Protocol stack diagram',
      'Physical topology diagram',
      'Routing table diagram',
    ],
    correctIndices: [2],
    explanation:
      'Physical topology diagrams illustrate the physical location of intermediary devices, rooms, racks, and cable installations.',
    examTip: 'Physical = Room & Rack; Logical = Ports & IP Subnets.',
  },
  {
    id: 3,
    type: 'single',
    topic: '1.4 Common Types of Networks',
    question:
      'What is the primary distinction between a Small Home network and a Small Office/Home Office (SOHO) network in the Cisco curriculum?',
    options: [
      'Small Home networks use wireless connections, whereas SOHO networks only use wired fiber-optic cables.',
      'Small Home networks connect a few computers to each other and the internet, whereas SOHO networks enable remote/home computers to connect to a corporate network.',
      'Small Home networks require dedicated leased lines, whereas SOHO networks use dial-up connections.',
      'Small Home networks use client-server architecture, whereas SOHO networks only use peer-to-peer architecture.',
    ],
    correctIndices: [1],
    explanation:
      'Cisco defines Small Home networks as connecting home devices to each other and the internet, while SOHO networks allow computers in a home or remote office to connect to a corporate network.',
    examTip: 'SOHO includes "Office" — look for the phrase "connect to a corporate network."',
  },
  {
    id: 4,
    type: 'single',
    topic: '1.4 Common Types of Networks',
    question:
      'Which organization is responsible for coordinating IP address allocation and managing global domain name assignments?',
    options: ['IETF', 'IEEE', 'ICANN', 'ISO'],
    correctIndices: [2],
    explanation:
      'ICANN (Internet Corporation for Assigned Names and Numbers) coordinates IP address allocation and DNS domain names.',
    examTip: 'ICANN = Names & Numbers; IETF = Engineering protocol standards.',
  },
  {
    id: 5,
    type: 'single',
    topic: '1.4 Common Types of Networks',
    question:
      'A regional energy company allows external drilling subcontractors to log into a secure web portal to upload daily sensor logs, while preventing them from viewing internal HR or accounting servers. What type of network is being used for the subcontractors?',
    options: [
      'Intranet',
      'Extranet',
      'Public Internet',
      'Peer-to-peer network',
    ],
    correctIndices: [1],
    explanation:
      'An extranet provides secure, controlled network access to external collaborators, suppliers, or subcontractors who work for a different organization.',
    examTip: 'Intra = internal employees only; Extra = external partners.',
  },
  {
    id: 6,
    type: 'single',
    topic: '1.5 Internet Connections',
    question:
      'Which business internet connection option provides a reserved, private circuit within a service provider network to connect distant offices with guaranteed symmetric bandwidth?',
    options: [
      'Cable broadband',
      'Asymmetric DSL',
      'Dedicated leased line',
      'Powerline networking',
    ],
    correctIndices: [2],
    explanation:
      'Dedicated leased lines (such as T1/T3 circuits) are reserved private circuits inside a service provider network offering high availability and symmetric bandwidth.',
    examTip: 'Look for the keyword "reserved circuit" when identifying leased lines.',
  },
  {
    id: 7,
    type: 'single',
    topic: '1.5 Internet Connections',
    question:
      'Prior to the adoption of converged networks, how did enterprises deliver telephone, video, and computer data services across a building?',
    options: [
      'By running all three services over a single fiber-optic cable using VLANs',
      'By installing separate physical cabling infrastructures with different rules and standards for each service',
      'By using wireless broadband towers inside every office hallway',
      'By relying exclusively on peer-to-peer networking between desk phones and servers',
    ],
    correctIndices: [1],
    explanation:
      'Legacy networks required separate cabling plants and incompatible rules/standards for telephone, video, and data systems.',
    examTip: 'Converged networks unified three separate networks onto one IP infrastructure.',
  },
  {
    id: 8,
    type: 'single',
    topic: '1.6 Reliable Networks',
    question:
      'Which characteristic of a reliable network allows new users and devices to be added quickly without degrading the performance experienced by existing users?',
    options: [
      'Fault tolerance',
      'Confidentiality',
      'Scalability',
      'Quality of Service',
    ],
    correctIndices: [2],
    explanation:
      'Scalability means expanding quickly and easily to support new users and applications without impacting the performance of services to existing users.',
    examTip: 'Watch out for distractors that omit "without impacting existing user performance."',
  },
  {
    id: 9,
    type: 'single',
    topic: '1.6 Reliable Networks',
    question:
      'During peak business hours, an office router delays large file downloads so that live VoIP telephone calls remain clear and uninterrupted. Which network architecture characteristic is operating?',
    options: [
      'Integrity',
      'Quality of Service (QoS)',
      'Circuit switching',
      'Physical security',
    ],
    correctIndices: [1],
    explanation:
      'Quality of Service (QoS) manages congestion by prioritizing latency-sensitive traffic like voice and live video over bulk data transfers.',
    examTip: 'Whenever a question mentions prioritizing voice or video during congestion, the answer is QoS.',
  },
  {
    id: 10,
    type: 'single',
    topic: '1.6 Reliable Networks',
    question:
      'An attacker intercepts an unencrypted financial spreadsheet traveling across a network and alters the account numbers before it reaches the recipient. Which pillar of the CIA Triad has been violated?',
    options: [
      'Availability',
      'Scalability',
      'Integrity',
      'Fault tolerance',
    ],
    correctIndices: [2],
    explanation:
      'Integrity assures that data has not been tampered with or altered during transmission.',
    examTip: 'Confidentiality = unauthorized viewing; Integrity = unauthorized modification.',
  },
  {
    id: 11,
    type: 'single',
    topic: '1.7 Network Trends',
    question:
      'Which cloud computing model combines two or more distinct cloud infrastructures (such as an on-premises private cloud and a public cloud) connected by standardized architecture?',
    options: [
      'Custom cloud',
      'Hybrid cloud',
      'Public cloud',
      'Community peer cloud',
    ],
    correctIndices: [1],
    explanation:
      'A hybrid cloud is made up of two or more distinct cloud types (such as private and public) interconnected via standardized technology.',
    examTip: 'Hybrid = mix of two or more cloud types; Custom = built for a specific industry.',
  },
  {
    id: 12,
    type: 'single',
    topic: '1.7 Network Trends',
    question:
      'A remote employee working from a basement apartment with thick concrete walls cannot receive a stable Wi-Fi signal from the upstairs router and is not permitted to drill holes for Ethernet cables. Which technology offers the best solution?',
    options: [
      'Dedicated T1 leased line',
      'Powerline networking',
      'Satellite broadband',
      'Dial-up modem',
    ],
    correctIndices: [1],
    explanation:
      'Powerline networking uses standard adapters to transmit LAN frequencies over existing household electrical wiring where Wi-Fi cannot penetrate.',
    examTip: 'Powerline networking is the classic Cisco answer for residential Wi-Fi dead spots.',
  },
  {
    id: 13,
    type: 'single',
    topic: '1.8 Network Security',
    question:
      'Which of the following is classified as an internal network security threat?',
    options: [
      'A zero-day exploit launched from an overseas server',
      'A Distributed Denial-of-Service (DDoS) attack saturating the company firewall',
      'An employee accidentally installing unauthorized spyware onto a corporate laptop',
      'An external threat actor scanning public web server ports',
    ],
    correctIndices: [2],
    explanation:
      'Internal threats include lost or stolen devices, accidental misuse by employees, and malicious insiders.',
    examTip: 'Insider threats are not always malicious—accidental employee mistakes count too.',
  },
  {
    id: 14,
    type: 'single',
    topic: '1.2 Network Components',
    question:
      'Which network medium transmits digital data as pulses of light and is typically immune to electromagnetic interference (EMI)?',
    options: [
      'Category 6 unshielded twisted-pair',
      'Coaxial cable',
      'Fiber-optic cable',
      'Wireless 802.11ax',
    ],
    correctIndices: [2],
    explanation:
      'Fiber-optic cables transmit pulses of light through glass or plastic fibers, making them immune to EMI and suitable for long distances.',
    examTip: 'Copper = electrical pulses; Fiber = light pulses; Wireless = electromagnetic waves.',
  },
  {
    id: 15,
    type: 'single',
    topic: '1.6 Reliable Networks',
    question:
      'How does a packet-switched network improve fault tolerance compared to a legacy circuit-switched network?',
    options: [
      'It reserves a single dedicated physical wire for the entire duration of a user session.',
      'It splits traffic into individual packets that can dynamically route over alternate paths if a router fails.',
      'It blocks all non-voice traffic whenever a network link experiences congestion.',
      'It eliminates the need for routers and switches between distant geographic cities.',
    ],
    correctIndices: [1],
    explanation:
      'Packet switching divides messages into packets that can take redundant paths around failed routers or broken links.',
    examTip: 'Circuit switching = one dedicated path; Packet switching = multiple redundant paths.',
  },
  {
    id: 16,
    type: 'multiple',
    topic: '1.4 Common Types of Networks',
    question:
      'Which TWO statements accurately describe a Wide Area Network (WAN)? (Choose two.)',
    options: [
      'It spans a small geographic area such as a single home or office building.',
      'It interconnects LANs over wide geographic distances across cities or countries.',
      'It is typically administered by a single home user or local department.',
      'It is typically administered by one or more telecommunications service providers.',
      'It generally provides faster bandwidth than an internal local area network.',
    ],
    correctIndices: [1, 3],
    explanation:
      'WANs interconnect LANs across wide geographic areas and are typically administered by one or more service providers.',
    examTip: 'Eliminate options describing single-building coverage or single-user ownership (those are LANs).',
  },
  {
    id: 17,
    type: 'multiple',
    topic: '1.2 Network Components',
    question:
      'Which THREE items are classified as end devices (hosts) in a network? (Choose three.)',
    options: [
      'Ethernet switch',
      'IP security camera',
      'Wireless router',
      'Network laser printer',
      'Dedicated email server',
    ],
    correctIndices: [1, 3, 4],
    explanation:
      'IP cameras, network printers, and servers originate or receive network messages as hosts. Switches and routers are intermediary devices.',
    examTip: 'If a device creates or consumes user/application data, it is an end device.',
  },
  {
    id: 18,
    type: 'multiple',
    topic: '1.2 Network Components',
    question:
      'Which TWO disadvantages are associated with Peer-to-Peer (P2P) networks? (Choose two.)',
    options: [
      'High hardware and server licensing costs',
      'Lack of centralized administration',
      'High complexity to set up for two computers',
      'Lack of scalability as more devices are added',
      'Requirement for dedicated enterprise data centers',
    ],
    correctIndices: [1, 3],
    explanation:
      'P2P networks are easy and cheap to set up for small tasks, but they lack centralized administration, security, and scalability.',
    examTip: 'Advantages of P2P = cheap/simple; Disadvantages = insecure/unscalable/no central admin.',
  },
  {
    id: 19,
    type: 'multiple',
    topic: '1.8 Network Security',
    question:
      'Which THREE security technologies are typically implemented in large enterprise networks beyond basic home antivirus software? (Choose three.)',
    options: [
      'Access Control Lists (ACLs)',
      'Intrusion Prevention Systems (IPS)',
      'Virtual Private Networks (VPNs)',
      'Analog dial-up filtering',
      'Unmanaged residential powerline adapters',
    ],
    correctIndices: [0, 1, 2],
    explanation:
      'Enterprise networks layer dedicated firewalls, ACLs, IPS, and VPNs on top of endpoint antivirus/antispyware protection.',
    examTip: 'Know the Cisco enterprise security list: Dedicated Firewalls, ACLs, IPS, and VPNs.',
  },
  {
    id: 20,
    type: 'multiple',
    topic: '1.2 Network Components',
    question:
      'Which TWO functions are performed by intermediary network devices? (Choose two.)',
    options: [
      'Originating the application payload of an email message',
      'Notifying other devices of errors and communication failures',
      'Maintaining information about what pathways exist through the network',
      'Serving as the final human user interface for web browsers',
      'Hosting centralized relational databases for client applications',
    ],
    correctIndices: [1, 2],
    explanation:
      'Intermediary devices regenerate signals, maintain pathway information, and notify other devices of errors and communication failures.',
    examTip: 'Memorize the 3 bullet points from Cisco Slide 1.2.4 on Intermediary Devices.',
  },
  {
    id: 21,
    type: 'scenario',
    topic: 'Troubleshooting — Layer 1 Media',
    question:
      'A technician connects a new desktop PC to an office wall jack. The NIC link light stays dark, and ipconfig shows "Media disconnected." What is the most likely layer of failure and immediate next step?',
    options: [
      'A DNS server outage; flush the DNS cache on the PC.',
      'A physical media or switch port issue; test with a known-good Ethernet patch cable and verify the wall jack is patched into an active switch port.',
      'A corrupted web browser; reinstall Chrome.',
      'A QoS policy blocking ICMP; disable the Windows Firewall.',
    ],
    correctIndices: [1],
    explanation:
      'An unlit NIC LED and "Media disconnected" indicate a physical Layer 1 failure—either a bad patch cable or an unpatched switch port.',
    examTip: 'Always start troubleshooting at the physical layer (cables and link lights).',
  },
  {
    id: 22,
    type: 'scenario',
    topic: 'Troubleshooting — LAN vs. WAN',
    question:
      'Employees in Branch Office B report they can print to the local network printer and access a local file share, but nobody in Branch Office B can access cloud applications or external websites. What is the most likely cause?',
    options: [
      'All employee PCs in Branch Office B have defective NICs.',
      'The local switch in Branch Office B has lost power.',
      'The WAN connection or edge router connecting Branch Office B to the ISP/internet is down.',
      'The local printer is causing a denial-of-service attack against external servers.',
    ],
    correctIndices: [2],
    explanation:
      'Working local printing and file shares prove the internal LAN switch and NICs function properly; the failure lies at the WAN edge or ISP circuit.',
    examTip: 'Local works + External fails = Gateway, DNS, or ISP WAN outage.',
  },
  {
    id: 23,
    type: 'scenario',
    topic: 'Troubleshooting — QoS & Bandwidth',
    question:
      'A small accounting firm uses consumer cable internet with 300 Mbps download and 15 Mbps upload. Every afternoon when staff back up client tax files to the cloud, VoIP desk phone calls break up and become unintelligible. Which action will best resolve this problem?',
    options: [
      'Replace all Cat6 Ethernet cables with Cat5 cables.',
      'Implement Quality of Service (QoS) to prioritize VoIP traffic and upgrade to a symmetric business internet connection.',
      'Switch all desk phones from wired Ethernet to Bluetooth.',
      'Convert the office from a client-server network to a peer-to-peer network.',
    ],
    correctIndices: [1],
    explanation:
      'Cloud uploads saturate the narrow 15 Mbps upstream pipe. QoS prioritizes VoIP packets while symmetric business bandwidth removes the upload bottleneck.',
    examTip: 'Asymmetrical consumer connections often choke on heavy cloud uploads.',
  },
  {
    id: 24,
    type: 'scenario',
    topic: 'Troubleshooting — CIA Triad Balance',
    question:
      'A hospital security audit reveals that while patient medical records are heavily encrypted, doctors in the emergency room frequently wait 15 minutes to authenticate and view allergy records due to an overloaded security gateway. Which security principle is being negatively impacted?',
    options: [
      'Confidentiality',
      'Integrity',
      'Availability',
      'Non-repudiation',
    ],
    correctIndices: [2],
    explanation:
      'Availability ensures authorized users have timely and reliable access to data. Excessive security delays break emergency availability.',
    examTip: 'Remember the video instructor’s EMS paramedic emergency example.',
  },
  {
    id: 25,
    type: 'scenario',
    topic: 'Troubleshooting — Logical Topologies',
    question:
      'A junior technician reviews a network diagram displaying GigabitEthernet0/0 connected to 192.168.5.0/24 and GigabitEthernet0/1 connected to 192.168.6.0/24, without listing room numbers or floor plans. Which type of diagram is the technician viewing, and what does it prove?',
    options: [
      'Physical topology diagram; it proves the two subnets are on different floors of the building.',
      'Logical topology diagram; it proves the router logically separates the two IP networks regardless of their physical room locations.',
      'Physical topology diagram; it proves the devices are connected via wireless broadband.',
      'Logical topology diagram; it proves the two networks are connected via a peer-to-peer workgroup.',
    ],
    correctIndices: [1],
    explanation:
      'Diagrams showing interfaces and IP addressing schemes are logical topologies, demonstrating how routers separate logical subnets.',
    examTip: 'IP addresses + router interfaces = Logical Topology.',
  },
  {
    id: 26,
    type: 'boolean',
    topic: '1.2 Network Components',
    question:
      'True or False: A single physical server computer can simultaneously run web server software, email server software, and file server software.',
    options: ['True', 'False'],
    correctIndices: [0],
    explanation:
      'True. One physical server machine can run multiple server software services concurrently (web, email, and file services).',
    examTip: 'Server roles are defined by software daemons, not a strict 1-box-per-service rule.',
  },
  {
    id: 27,
    type: 'boolean',
    topic: '1.3 Network Representations and Topologies',
    question:
      'True or False: In a logical topology diagram, devices located inside the same physical server room must belong to the exact same IP network subnet.',
    options: ['True', 'False'],
    correctIndices: [1],
    explanation:
      'False. A router located inside the same server room can logically divide devices into separate IP subnets.',
    examTip: 'Physical proximity does not equal logical network membership.',
  },
  {
    id: 28,
    type: 'boolean',
    topic: '1.7 Network Trends',
    question:
      'True or False: Wireless Internet Service Providers (WISPs) are commonly used in rural areas to deliver broadband internet using high-powered radio towers and directional antennas.',
    options: ['True', 'False'],
    correctIndices: [0],
    explanation:
      'True. WISPs transmit wireless broadband signals from towers to outdoor antennas mounted on rural homes and small businesses.',
    examTip: 'WISP = rural wireless broadband alternative when cable/DSL are unavailable.',
  },
  {
    id: 29,
    type: 'boolean',
    topic: '1.8 Network Security',
    question:
      'True or False: Loss or theft of a company USB flash drive containing unencrypted customer data is considered an external security threat.',
    options: ['True', 'False'],
    correctIndices: [1],
    explanation:
      'False. Lost or stolen company devices, accidental misuse, and rogue employees are classified as internal security threats.',
    examTip: 'Lost USB drives and employee mistakes belong to the Internal Threats category.',
  },
  {
    id: 30,
    type: 'boolean',
    topic: '1.4 Common Types of Networks',
    question:
      'True or False: The Internet is owned and operated by ICANN, which holds legal ownership over all global fiber-optic cables and servers.',
    options: ['True', 'False'],
    correctIndices: [1],
    explanation:
      'False. No individual or group owns the Internet; ICANN, IETF, and IAB coordinate standards, names, and numbers.',
    examTip: 'Nobody owns the Internet.',
  },
];