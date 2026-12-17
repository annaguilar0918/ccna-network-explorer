export interface SubnetCalculation {
  valid: boolean;
  error?: string;
  input: string;
  clientIp: string;
  prefix: number;
  networkBits: number;
  hostBits: number;
  subnetMask: string;
  maskBinaryBits: string; // 32 chars of '1' and '0'
  networkAddress: string;
  broadcastAddress: string;
  firstUsable: string;
  lastUsable: string;
  usableRange: string;
  totalAddresses: number;
  usableHosts: number;
  usableFormula: string;
  gatewayIp: string;
  peerIp: string;
}

function intToIp(num: number): string {
  return [
    (num >>> 24) & 255,
    (num >>> 16) & 255,
    (num >>> 8) & 255,
    num & 255,
  ].join('.');
}

function ipToInt(octets: number[]): number {
  return (
    ((octets[0] << 24) |
      (octets[1] << 16) |
      (octets[2] << 8) |
      octets[3]) >>>
    0
  );
}

export function calculateIpv4Cidr(rawInput: string): SubnetCalculation {
  const trimmed = rawInput.trim();
  const fallback: SubnetCalculation = {
    valid: false,
    error: 'Enter a valid IPv4/CIDR (e.g. 192.168.1.10/24)',
    input: trimmed,
    clientIp: '192.168.1.10',
    prefix: 24,
    networkBits: 24,
    hostBits: 8,
    subnetMask: '255.255.255.0',
    maskBinaryBits: '1'.repeat(24) + '0'.repeat(8),
    networkAddress: '192.168.1.0',
    broadcastAddress: '192.168.1.255',
    firstUsable: '192.168.1.1',
    lastUsable: '192.168.1.254',
    usableRange: '192.168.1.1 - 192.168.1.254',
    totalAddresses: 256,
    usableHosts: 254,
    usableFormula: '2^8 - 2 = 254',
    gatewayIp: '192.168.1.1',
    peerIp: '192.168.1.20',
  };

  const match = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(
    trimmed
  );
  if (!match) return fallback;

  const octets = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    Number(match[4]),
  ];
  const prefix = Number(match[5]);

  if (octets.some((o) => o < 0 || o > 255) || prefix < 0 || prefix > 32) {
    return fallback;
  }

  const hostBits = 32 - prefix;
  const ipInt = ipToInt(octets);
  const maskInt = prefix === 0 ? 0 : (0xffffffff << hostBits) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const invertedMask = (~maskInt) >>> 0;
  const broadcastInt = (networkInt | invertedMask) >>> 0;
  const totalAddresses = Math.pow(2, hostBits);

  let firstUsableInt = networkInt;
  let lastUsableInt = broadcastInt;
  let usableHosts = 0;
  let usableFormula = '';

  if (prefix === 32) {
    firstUsableInt = ipInt;
    lastUsableInt = ipInt;
    usableHosts = 1;
    usableFormula = '2^0 = 1 (Host Route)';
  } else if (prefix === 31) {
    firstUsableInt = networkInt;
    lastUsableInt = broadcastInt;
    usableHosts = 2;
    usableFormula = '2^1 = 2 (P2P /31)';
  } else {
    firstUsableInt = (networkInt + 1) >>> 0;
    lastUsableInt = (broadcastInt - 1) >>> 0;
    usableHosts = Math.max(0, totalAddresses - 2);
    usableFormula = `2^${hostBits} - 2 = ${usableHosts.toLocaleString()}`;
  }

  const clientIp = intToIp(ipInt);
  const firstUsable = intToIp(firstUsableInt);
  const lastUsable = intToIp(lastUsableInt);

  const gatewayInt =
    ipInt === firstUsableInt && lastUsableInt !== firstUsableInt
      ? lastUsableInt
      : firstUsableInt;

  let peerInt = (networkInt + 20) >>> 0;
  if (
    peerInt >= broadcastInt ||
    peerInt <= networkInt ||
    peerInt === ipInt ||
    peerInt === gatewayInt
  ) {
    peerInt =
      lastUsableInt !== ipInt && lastUsableInt !== gatewayInt
        ? lastUsableInt
        : firstUsableInt;
  }

  return {
    valid: true,
    input: trimmed,
    clientIp,
    prefix,
    networkBits: prefix,
    hostBits,
    subnetMask: intToIp(maskInt),
    maskBinaryBits: '1'.repeat(prefix) + '0'.repeat(hostBits),
    networkAddress: intToIp(networkInt),
    broadcastAddress: intToIp(broadcastInt),
    firstUsable,
    lastUsable,
    usableRange:
      prefix === 32 ? `${firstUsable} (Host Route)` : `${firstUsable} - ${lastUsable}`,
    totalAddresses,
    usableHosts,
    usableFormula,
    gatewayIp: intToIp(gatewayInt),
    peerIp: intToIp(peerInt),
  };
}
