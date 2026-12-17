export interface SubnetCalculation {
  valid: boolean;
  error?: string;
  input: string;
  clientIp: string;
  prefix: number;
  subnetMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstUsable: string;
  lastUsable: string;
  usableRange: string;
  usableHosts: number;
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
    subnetMask: '255.255.255.0',
    networkAddress: '192.168.1.0',
    broadcastAddress: '192.168.1.255',
    firstUsable: '192.168.1.1',
    lastUsable: '192.168.1.254',
    usableRange: '192.168.1.1 - 192.168.1.254',
    usableHosts: 254,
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

  const ipInt = ipToInt(octets);
  const maskInt = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const networkInt = (ipInt & maskInt) >>> 0;
  const invertedMask = (~maskInt) >>> 0;
  const broadcastInt = (networkInt | invertedMask) >>> 0;

  let firstUsableInt = networkInt;
  let lastUsableInt = broadcastInt;
  let usableHosts = 0;

  if (prefix === 32) {
    firstUsableInt = ipInt;
    lastUsableInt = ipInt;
    usableHosts = 1;
  } else if (prefix === 31) {
    firstUsableInt = networkInt;
    lastUsableInt = broadcastInt;
    usableHosts = 2;
  } else {
    firstUsableInt = (networkInt + 1) >>> 0;
    lastUsableInt = (broadcastInt - 1) >>> 0;
    usableHosts = Math.max(0, Math.pow(2, 32 - prefix) - 2);
  }

  const clientIp = intToIp(ipInt);
  const firstUsable = intToIp(firstUsableInt);
  const lastUsable = intToIp(lastUsableInt);

  const gatewayInt =
    ipInt === firstUsableInt && lastUsableInt !== firstUsableInt
      ? lastUsableInt
      : firstUsableInt;

  let peerInt = (networkInt + 20) >>> 0;
  if (peerInt >= broadcastInt || peerInt <= networkInt || peerInt === ipInt || peerInt === gatewayInt) {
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
    subnetMask: intToIp(maskInt),
    networkAddress: intToIp(networkInt),
    broadcastAddress: intToIp(broadcastInt),
    firstUsable,
    lastUsable,
    usableRange:
      prefix === 32 ? `${firstUsable} (Host Route)` : `${firstUsable} - ${lastUsable}`,
    usableHosts,
    gatewayIp: intToIp(gatewayInt),
    peerIp: intToIp(peerInt),
  };
}
