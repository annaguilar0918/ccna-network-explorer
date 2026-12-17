export const arpVisualizerData = {
  title: "ARP Request & Switch MAC Address Learning",
  nodes: [
    { id: "pc1", label: "PC-A", type: "pc" as const, ip: "192.168.1.10", mac: "AA:AA", x: 18, y: 50 },
    { id: "sw1", label: "Switch-1", type: "switch" as const, x: 50, y: 50 },
    { id: "pc2", label: "PC-B", type: "pc" as const, ip: "192.168.1.20", mac: "BB:BB", x: 82, y: 25 },
    { id: "pc3", label: "PC-C", type: "pc" as const, ip: "192.168.1.30", mac: "CC:CC", x: 82, y: 75 },
  ],
  links: [
    { from: "pc1", to: "sw1", label: "Fa0/1" },
    { from: "sw1", to: "pc2", label: "Fa0/2" },
    { from: "sw1", to: "pc3", label: "Fa0/3" },
  ],
  steps: [
    {
      stepNumber: 1,
      title: "PC-A Generates ARP Request",
      description: "PC-A wants to ping 192.168.1.20 but lacks its Layer 2 MAC address. It builds a broadcast ARP Request.",
      activeNodeId: "pc1",
      packetPosition: { x: 18, y: 50 },
      pduLayer: "L2 Data Link" as const,
      headers: [
        { label: "Dst MAC", value: "FF:FF:FF:FF:FF:FF (Broadcast)", highlight: true },
        { label: "Src MAC", value: "AA:AA:AA:AA:AA:AA" },
        { label: "Target IP", value: "192.168.1.20" },
      ],
    },
    {
      stepNumber: 2,
      title: "Switch-1 Learns Source MAC & Floods",
      description: "Switch-1 records PC-A's MAC on Fa0/1, sees the broadcast destination, and floods out Fa0/2 and Fa0/3.",
      activeNodeId: "sw1",
      packetPosition: { x: 50, y: 50 },
      pduLayer: "L2 Data Link" as const,
      headers: [
        { label: "Dst MAC", value: "FF:FF:FF:FF:FF:FF" },
        { label: "Src MAC", value: "AA:AA:AA:AA:AA:AA", highlight: true },
        { label: "Action", value: "Flood all ports except Fa0/1", highlight: true },
      ],
      tableUpdate: {
        title: "Switch-1 MAC Table",
        entries: ["VLAN 1 | AA:AA:AA:AA:AA:AA | Fa0/1 (Dynamic)"],
      },
    },
    {
      stepNumber: 3,
      title: "PC-B Sends Unicast ARP Reply",
      description: "PC-C drops the frame. PC-B recognizes its IP and replies directly to PC-A's MAC address.",
      activeNodeId: "pc2",
      packetPosition: { x: 82, y: 25 },
      pduLayer: "L2 Data Link" as const,
      headers: [
        { label: "Dst MAC", value: "AA:AA:AA:AA:AA:AA (Unicast)", highlight: true },
        { label: "Src MAC", value: "BB:BB:BB:BB:BB:BB", highlight: true },
        { label: "Sender IP", value: "192.168.1.20" },
      ],
    },
    {
      stepNumber: 4,
      title: "Switch-1 Learns PC-B & Forwards Unicast",
      description: "Switch-1 maps BB:BB to Fa0/2 and forwards the reply directly to Fa0/1 without flooding.",
      activeNodeId: "pc1",
      packetPosition: { x: 18, y: 50 },
      pduLayer: "L2 Data Link" as const,
      headers: [
        { label: "Dst MAC", value: "AA:AA:AA:AA:AA:AA" },
        { label: "Src MAC", value: "BB:BB:BB:BB:BB:BB" },
        { label: "Status", value: "ARP Cache Updated", highlight: true },
      ],
      tableUpdate: {
        title: "Switch-1 MAC Table",
        entries: [
          "VLAN 1 | AA:AA:AA:AA:AA:AA | Fa0/1",
          "VLAN 1 | BB:BB:BB:BB:BB:BB | Fa0/2",
        ],
      },
    },
  ],
};