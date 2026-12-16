/* Original PBQs written for this trainer, mapped to the CompTIA A+ 220-1201 objectives.
   Safe to share/publish — no third-party content. Schema: see README.md. */
window.PBQ_BANK = window.PBQ_BANK || [];
(() => {

const ip2n = s => {
  const m = String(s ?? '').trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return null;
  const p = m.slice(1).map(Number);
  return p.some(x => x > 255) ? null : p;
};

window.PBQ_BANK.push(

/* ---------------- Domain 1: Mobile devices ---------------- */
{
  id: 'orig-mobile-tech', source: 'original', domain: 1, objective: '1.3', type: 'match',
  title: 'Mobile connectivity & management',
  prompt: 'Match each requirement to the mobile technology that best meets it. <i>Not all technologies will be used.</i>',
  poolLabel: 'Technologies',
  tokens: ['NFC', 'Bluetooth', 'Hotspot', 'eSIM', 'MDM', 'GPS', 'Lightning', 'Infrared'],
  slots: [
    { label: 'Pay at a store register by tapping the phone', answer: 'NFC', why: 'Near-field communication works at a few centimetres — contactless payments and tap-to-pair.' },
    { label: 'Connect wireless earbuds', answer: 'Bluetooth', why: 'Bluetooth is a short-range PAN (about 10 m) for peripherals.' },
    { label: 'Share the phone’s cellular data with a laptop over Wi-Fi', answer: 'Hotspot', why: 'A mobile hotspot turns the phone into a Wi-Fi access point.' },
    { label: 'Activate a new carrier plan without inserting a card', answer: 'eSIM', why: 'An embedded SIM is provisioned electronically (new in 220-1201).' },
    { label: 'Remotely wipe a lost company phone and enforce a passcode', answer: 'MDM', why: 'Mobile Device Management pushes policies, apps and remote wipe.' },
    { label: 'Turn-by-turn navigation in a maps app', answer: 'GPS', why: 'GPS satellites provide location; Wi-Fi/cell assist indoors.' }
  ],
  explain: 'Distractors: Lightning is a physical Apple connector; infrared is line-of-sight (remote controls) and not the best answer for any of these.'
},

{
  id: 'orig-mobile-ts', source: 'original', domain: 5, objective: '5.4', type: 'match',
  title: 'Mobile device troubleshooting',
  prompt: 'A help desk has received these mobile tickets. Match each symptom to the best next step. <i>One option will not be used.</i>',
  poolLabel: 'Next steps',
  tokens: ['Check battery usage and remove the misbehaving app', 'Power off, stop charging and replace the battery', 'Enable location services for the app', 'Charge or re-pair the active stylus', 'Free up storage space', 'Check the MDM policy for app restrictions', 'Remove the screen protector and test the digitizer', 'Perform a factory reset immediately'],
  slots: [
    { label: 'Battery drains in a few hours and the phone runs hot since a new game was installed', answer: 'Check battery usage and remove the misbehaving app', why: 'Battery settings show which app is consuming power.' },
    { label: 'The back cover is bulging and lifting the screen', answer: 'Power off, stop charging and replace the battery', why: 'A swollen lithium battery is a fire risk — stop using it.' },
    { label: 'The map app shows “location unavailable” outdoors', answer: 'Enable location services for the app', why: 'Location permission or the GPS toggle is off.' },
    { label: 'The tablet stylus stopped drawing, but finger touch works', answer: 'Charge or re-pair the active stylus', why: 'Active styluses need power and often Bluetooth pairing (new 1201 topic).' },
    { label: 'Installing an app fails with “not enough space”', answer: 'Free up storage space', why: 'Delete unused apps/media or offload to cloud storage.' },
    { label: 'A corporate phone refuses to install a personal VPN app', answer: 'Check the MDM policy for app restrictions', why: 'MDM can block or whitelist apps on enrolled devices.' },
    { label: 'Touches register in the wrong place after a new screen protector', answer: 'Remove the screen protector and test the digitizer', why: 'A bad protector or bubble can confuse the digitizer.' }
  ],
  explain: 'A factory reset is a last resort — it’s never the best <i>next</i> step when a targeted fix exists.'
},

/* ---------------- Domain 2: Networking ---------------- */
{
  id: 'orig-ports-fill', source: 'original', domain: 2, objective: '2.1', type: 'fill',
  title: 'Port number drill',
  prompt: 'Type the port number(s) for each protocol. Separate multiple ports with commas (a range like 137-139 also works).',
  blanks: [
    { label: 'FTP', nums: true, accept: '20,21', show: '20, 21' },
    { label: 'SSH', nums: true, accept: '22' },
    { label: 'Telnet', nums: true, accept: '23' },
    { label: 'SMTP', nums: true, accept: '25' },
    { label: 'DNS', nums: true, accept: '53' },
    { label: 'DHCP', nums: true, accept: '67,68', show: '67, 68' },
    { label: 'HTTP', nums: true, accept: '80' },
    { label: 'POP3', nums: true, accept: '110' },
    { label: 'NetBIOS/NetBT', nums: true, accept: ['137,138,139', '137-139'], show: '137–139' },
    { label: 'IMAP', nums: true, accept: '143' },
    { label: 'SNMP', nums: true, accept: '161,162', show: '161, 162' },
    { label: 'LDAP', nums: true, accept: '389' },
    { label: 'HTTPS', nums: true, accept: '443' },
    { label: 'SMB/CIFS', nums: true, accept: '445' },
    { label: 'RDP', nums: true, accept: '3389' }
  ],
  explain: 'UDP: DNS (53, also TCP), DHCP (67/68), NetBIOS name/datagram (137/138), SNMP (161/162). Everything else here is TCP.'
},

{
  id: 'orig-ip-classes', source: 'original', domain: 2, objective: '2.6', type: 'categorize',
  title: 'Classify IPv4 addresses',
  prompt: 'Drag each IPv4 address into the correct category.',
  buckets: ['Private (RFC 1918)', 'Public', 'APIPA / link-local', 'Loopback'],
  items: [
    { label: '10.44.7.12', bucket: 'Private (RFC 1918)', why: '10.0.0.0/8' },
    { label: '172.16.20.4', bucket: 'Private (RFC 1918)', why: '172.16.0.0–172.31.255.255' },
    { label: '172.31.255.254', bucket: 'Private (RFC 1918)', why: 'Last block of 172.16.0.0/12' },
    { label: '192.168.50.10', bucket: 'Private (RFC 1918)', why: '192.168.0.0/16' },
    { label: '172.32.1.1', bucket: 'Public', why: 'Just outside 172.16–172.31' },
    { label: '192.169.1.1', bucket: 'Public', why: 'Only 192.168.x.x is private' },
    { label: '8.8.4.4', bucket: 'Public' },
    { label: '169.254.12.7', bucket: 'APIPA / link-local', why: 'Self-assigned when DHCP fails' },
    { label: '169.254.200.1', bucket: 'APIPA / link-local' },
    { label: '127.0.0.1', bucket: 'Loopback' },
    { label: '127.45.0.9', bucket: 'Loopback', why: 'All of 127.0.0.0/8 is loopback' }
  ],
  explain: 'Private: 10/8, 172.16/12, 192.168/16. APIPA: 169.254/16 (means “no DHCP”). Loopback: 127/8.'
},

{
  id: 'orig-static-ip', source: 'original', domain: 2, objective: '2.6', type: 'config',
  title: 'Assign a static IP to a printer',
  prompt: 'A new network printer needs a <b>static</b> IPv4 configuration. It must not conflict with any existing device or the DHCP scope. Use the exhibit and fill in the printer’s settings.',
  exhibitTitle: 'Network documentation',
  exhibit: `<table><tr><th>Item</th><th>Value</th></tr>
    <tr><td>Network</td><td>192.168.20.0 /24</td></tr>
    <tr><td>Router / default gateway</td><td>192.168.20.1</td></tr>
    <tr><td>DNS server</td><td>192.168.20.5</td></tr>
    <tr><td>File server (static)</td><td>192.168.20.10</td></tr>
    <tr><td>DHCP scope</td><td>192.168.20.100 – 192.168.20.200</td></tr></table>`,
  device: 'HP-LaserJet-M507 · Embedded Web Server',
  sections: [{
    title: 'IPv4 settings', note: 'Configuration method: <b>Manual</b>',
    fields: [
      { id: 'ip', label: 'IP address', kind: 'text', ph: 'e.g. x.x.x.x', solution: '192.168.20.50',
        show: 'Any unused host 192.168.20.2–.99 or .201–.254 (not .5 or .10)',
        check: v => { const p = ip2n(v); if (!p) return false; const h = p[3];
          return p[0] === 192 && p[1] === 168 && p[2] === 20 && h >= 2 && h <= 254 && ![5, 10].includes(h) && !(h >= 100 && h <= 200); },
        why: 'Same subnet, not the network/broadcast address, not an existing static device, and outside the DHCP scope.' },
      { id: 'mask', label: 'Subnet mask', kind: 'text', answer: '255.255.255.0', why: '/24 = 255.255.255.0' },
      { id: 'gw', label: 'Default gateway', kind: 'text', answer: '192.168.20.1', why: 'The router interface on this subnet.' },
      { id: 'dns', label: 'Preferred DNS server', kind: 'text', answer: '192.168.20.5' }
    ]
  }],
  explain: 'Alternative in the real world: leave the printer on DHCP and create a DHCP <b>reservation</b> — but this ticket asked for a static address outside the scope.'
},

{
  id: 'orig-soho-router', source: 'original', domain: 2, objective: '2.7', type: 'config',
  title: 'Secure a SOHO wireless router',
  prompt: `You are configuring a new wireless router for a small office. Meet <b>all</b> requirements:
  <ol>
    <li>Replace the default administrator credentials, and block router administration from the Internet.</li>
    <li>Apply the manufacturer’s latest firmware.</li>
    <li>Rename the SSID to <b>Kestrel-Office</b>.</li>
    <li>Use the strongest encryption available. All devices are Wi-Fi 6 certified; there is no RADIUS server.</li>
    <li>Disable the feature that allows PIN-based brute-force attacks.</li>
    <li>Visitors need Internet access only, with no access to office devices.</li>
    <li>The HR printer (see client list) must always receive <b>192.168.1.50</b>.</li>
    <li>The NVR at 192.168.1.60 must be reachable from the Internet over HTTPS.</li>
    <li>Devices must not be able to open firewall ports automatically.</li>
  </ol>`,
  exhibitTitle: 'Attached DHCP clients',
  exhibit: `<table><tr><th>Hostname</th><th>MAC address</th><th>IP address</th></tr>
    <tr><td>RECEPTION-PC</td><td>A4:5E:60:D1:22:7F</td><td>192.168.1.112</td></tr>
    <tr><td>HR-PRINTER</td><td>3C:2A:F4:11:8B:02</td><td>192.168.1.143</td></tr>
    <tr><td>NVR-01</td><td>00:1B:44:7A:90:C3</td><td>192.168.1.60 (static)</td></tr>
    <tr><td>Galaxy-S24</td><td>F0:5C:19:3B:6E:A8</td><td>192.168.1.157</td></tr></table>`,
  device: 'SOHO-AX3000 Router · 192.168.1.1',
  sections: [
    { title: 'Administration', fields: [
      { id: 'admin', label: 'Admin password', kind: 'select', options: ['Keep default (admin / admin)', 'Change to a long, unique passphrase'], answer: 'Change to a long, unique passphrase', why: 'Default credentials are published online.' },
      { id: 'wan_mgmt', label: 'Remote management from WAN', kind: 'toggle', answer: false, why: 'Exposes the admin page to the Internet.' },
      { id: 'fw', label: 'Firmware', kind: 'select', options: ['Keep v1.0.4 (installed)', 'Install v1.2.1 from the manufacturer'], answer: 'Install v1.2.1 from the manufacturer', why: 'Firmware updates patch security vulnerabilities.' }
    ]},
    { title: 'Wireless', fields: [
      { id: 'ssid', label: 'SSID', kind: 'text', default: 'SOHO-AX3000-5G', answer: 'Kestrel-Office', why: 'Default SSIDs reveal the router model.' },
      { id: 'sec', label: 'Security mode', kind: 'select', options: ['Open', 'WEP', 'WPA2-Personal (TKIP)', 'WPA2-Personal (AES)', 'WPA3-Personal (SAE)', 'WPA3-Enterprise'], answer: 'WPA3-Personal (SAE)', why: 'Strongest pre-shared-key option; Enterprise needs RADIUS/802.1X.' },
      { id: 'wps', label: 'WPS (Wi-Fi Protected Setup)', kind: 'toggle', default: true, answer: false, why: 'The WPS PIN can be brute-forced.' }
    ]},
    { title: 'Guest network', fields: [
      { id: 'guest', label: 'Guest Wi-Fi network', kind: 'toggle', answer: true },
      { id: 'iso', label: 'Client isolation (Internet access only)', kind: 'toggle', answer: true, why: 'Isolation keeps guests off the internal LAN.' }
    ]},
    { title: 'LAN / DHCP', note: 'DHCP scope: 192.168.1.100 – 192.168.1.199', fields: [
      { id: 'res_mac', label: 'Reservation — MAC address', kind: 'text', norm: 'mac', answer: '3C:2A:F4:11:8B:02', ph: 'xx:xx:xx:xx:xx:xx', why: 'A DHCP reservation binds an IP to a device’s MAC address.' },
      { id: 'res_ip', label: 'Reservation — IP address', kind: 'text', answer: '192.168.1.50' }
    ]},
    { title: 'Port forwarding', fields: [
      { id: 'pf_proto', label: 'Protocol', kind: 'select', options: ['TCP', 'UDP', 'TCP/UDP'], answer: 'TCP', why: 'HTTPS runs over TCP.' },
      { id: 'pf_ext', label: 'External port', kind: 'text', norm: 'nums', answer: '443' },
      { id: 'pf_ip', label: 'Internal IP address', kind: 'text', answer: '192.168.1.60' },
      { id: 'pf_int', label: 'Internal port', kind: 'text', norm: 'nums', answer: '443' }
    ]},
    { title: 'Advanced', fields: [
      { id: 'upnp', label: 'UPnP', kind: 'toggle', default: true, answer: false, why: 'UPnP lets devices open inbound ports without approval.' }
    ]}
  ],
  explain: 'SOHO hardening checklist: change default creds, update firmware, WPA3 (or WPA2-AES), disable WPS, disable UPnP and WAN admin, isolate guests, use reservations for fixed devices, and forward only the ports you need.'
},

{
  id: 'orig-wifi-channels', source: 'original', domain: 2, objective: '2.3', type: 'config',
  title: 'Wireless channel selection',
  prompt: 'Users near the conference room complain about slow Wi-Fi. Use the Wi-Fi analyzer results to configure the access point for the least interference. All clients support Wi-Fi 6, but none support 6 GHz.',
  exhibitTitle: 'Wi-Fi analyzer — neighbouring networks',
  exhibit: `<table><tr><th>SSID</th><th>Band</th><th>Channel</th><th>Width</th><th>Signal</th></tr>
    <tr><td>Bakery-Guest</td><td>2.4 GHz</td><td>1</td><td>20 MHz</td><td>-48 dBm</td></tr>
    <tr><td>Law-Office</td><td>2.4 GHz</td><td>1</td><td>20 MHz</td><td>-61 dBm</td></tr>
    <tr><td>DIRECT-Printer</td><td>2.4 GHz</td><td>6</td><td>20 MHz</td><td>-52 dBm</td></tr>
    <tr><td>Cafe-Free</td><td>2.4 GHz</td><td>6</td><td>20 MHz</td><td>-70 dBm</td></tr>
    <tr><td>Dentist-5G</td><td>5 GHz</td><td>36</td><td>20 MHz</td><td>-55 dBm</td></tr>
    <tr><td>Law-Office-5G</td><td>5 GHz</td><td>40</td><td>20 MHz</td><td>-63 dBm</td></tr>
    <tr><td>Bakery-5G</td><td>5 GHz</td><td>149</td><td>20 MHz</td><td>-78 dBm</td></tr></table>`,
  device: 'Access point · Radio settings',
  sections: [
    { title: '2.4 GHz radio', fields: [
      { id: 'c24', label: 'Channel', kind: 'select', options: ['1', '3', '6', '9', '11'], answer: '11', why: 'Only 1, 6 and 11 don’t overlap; 1 and 6 are busy, 11 is free.' },
      { id: 'w24', label: 'Channel width', kind: 'select', options: ['20 MHz', '40 MHz'], answer: '20 MHz', why: '40 MHz in 2.4 GHz overlaps most of the band.' }
    ]},
    { title: '5 GHz radio', fields: [
      { id: 'c5', label: 'Channel', kind: 'select', options: ['36', '40', '44', '149'], answer: '44', why: '36 and 40 are in use and 149 has a neighbour; 44 is clear.' }
    ]},
    { title: 'Client steering', fields: [
      { id: 'band', label: 'Preferred band for the conference-room TVs', kind: 'select', options: ['2.4 GHz', '5 GHz', '6 GHz'], answer: '5 GHz', why: 'Faster and less congested; clients don’t support 6 GHz.' },
      { id: 'sec', label: 'Security', kind: 'select', options: ['WPA2-Personal (TKIP)', 'WPA3-Personal (SAE)', 'WEP'], answer: 'WPA3-Personal (SAE)' }
    ]}
  ],
  explain: 'Channel selection (new in 220-1201): use a Wi-Fi analyzer, pick non-overlapping channels (1/6/11 at 2.4 GHz), avoid the strongest neighbours, and keep 2.4 GHz at 20 MHz.'
},

{
  id: 'orig-wifi-bands', source: 'original', domain: 2, objective: '2.3', type: 'categorize',
  title: 'Wi-Fi frequency bands',
  prompt: 'Drag each characteristic to the frequency band it describes.',
  buckets: ['2.4 GHz', '5 GHz', '6 GHz'],
  items: [
    { label: 'Non-overlapping channels are 1, 6 and 11', bucket: '2.4 GHz' },
    { label: 'Longest range and best wall penetration', bucket: '2.4 GHz' },
    { label: 'Shares spectrum with microwave ovens and Bluetooth', bucket: '2.4 GHz' },
    { label: 'Some channels use DFS to avoid radar', bucket: '5 GHz' },
    { label: 'Channels 36 through 165', bucket: '5 GHz' },
    { label: 'Supported by every dual-band router; faster than 2.4 GHz with shorter range', bucket: '5 GHz' },
    { label: 'Requires a Wi-Fi 6E or Wi-Fi 7 device', bucket: '6 GHz' },
    { label: 'WPA3 is mandatory', bucket: '6 GHz' },
    { label: 'Most spectrum and least congestion, but shortest range', bucket: '6 GHz' }
  ],
  explain: 'Higher frequency = more bandwidth, less range. 6 GHz is new in 220-1201.'
},

{
  id: 'orig-soho-diagram', source: 'original', domain: 2, objective: '2.5', type: 'match',
  title: 'Build the SOHO network diagram',
  prompt: 'Place the correct device at each lettered position. <i>Not all devices will be used.</i>',
  exhibitTitle: 'Network diagram',
  exhibit: `<div class="net-diagram">
    <div class="lane"><div class="node">☁ Fiber ISP</div><span class="arrow">→</span><div class="node q">A</div><span class="arrow">→</span><div class="node q">B</div><span class="arrow">→</span><div class="node q">C</div><span class="arrow">→</span><div class="node">6 × wired desktops</div></div>
    <div class="lane"><span class="muted">C also connects to:</span>
      <div class="node q">D</div><span class="arrow">⇢ 802.11 ⇢</span><div class="node">Laptops &amp; phones</div>
      <span style="width:20px"></span>
      <div class="node q">E</div><span class="arrow">→</span><div class="node">IP camera<br><small class="muted">needs PoE; C has no PoE</small></div></div>
    <div class="lane small muted">B performs NAT, DHCP and stateful filtering for the office.</div>
  </div>`,
  fixedSlots: true, poolLabel: 'Devices',
  tokens: ['ONT', 'Router / firewall', 'Switch', 'Access point', 'PoE injector', 'Cable modem', 'DSL modem'],
  slots: [
    { letter: 'A', answer: 'ONT', why: 'Fiber service terminates at an Optical Network Terminal.' },
    { letter: 'B', answer: 'Router / firewall', why: 'Routes between the ISP and LAN with NAT, DHCP and filtering.' },
    { letter: 'C', answer: 'Switch', why: 'Connects many wired devices on the LAN.' },
    { letter: 'D', answer: 'Access point', why: 'Bridges wireless clients to the wired LAN.' },
    { letter: 'E', answer: 'PoE injector', why: 'Adds power to the Ethernet run when the switch can’t.' }
  ],
  explain: 'Cable modem (coax) and DSL modem (phone line) are wrong because the ISP link is fiber.'
},

{
  id: 'orig-cloud', source: 'original', domain: 4, objective: '4.2', type: 'match',
  title: 'Cloud models & characteristics',
  prompt: 'Match each description to the cloud term. <i>Not all terms will be used.</i>',
  poolLabel: 'Cloud terms',
  tokens: ['IaaS', 'PaaS', 'SaaS', 'Public cloud', 'Private cloud', 'Hybrid cloud', 'Community cloud', 'Rapid elasticity', 'Metered utilization', 'Shared resources', 'File synchronization'],
  slots: [
    { label: 'Provider supplies the hardware; you install and manage the OS and apps', answer: 'IaaS' },
    { label: 'Provider manages OS and runtime; you deploy your own code', answer: 'PaaS' },
    { label: 'A complete application delivered over the Internet, such as web email', answer: 'SaaS' },
    { label: 'On-premises private cloud combined with a public cloud', answer: 'Hybrid cloud' },
    { label: 'Several organisations with common requirements share infrastructure', answer: 'Community cloud' },
    { label: 'Resources scale up and down automatically with demand', answer: 'Rapid elasticity' },
    { label: 'Billing is based on ingress/egress data and usage', answer: 'Metered utilization', why: 'Ingress/egress metering is new in 220-1201.' },
    { label: 'Many customers’ workloads run on the same physical hardware', answer: 'Shared resources' },
    { label: 'A document edited on a laptop appears on the user’s phone', answer: 'File synchronization' }
  ],
  explain: 'Unused: public cloud and private cloud. IaaS → you manage the most; SaaS → you manage the least.'
},

{
  id: 'orig-virt', source: 'original', domain: 4, objective: '4.1', type: 'categorize',
  title: 'Hypervisors vs containers',
  prompt: 'Categorize each product or characteristic.',
  buckets: ['Type 1 hypervisor', 'Type 2 hypervisor', 'Container'],
  items: [
    { label: 'VMware ESXi', bucket: 'Type 1 hypervisor' },
    { label: 'Microsoft Hyper-V', bucket: 'Type 1 hypervisor', why: 'Even when enabled from Windows, Hyper-V runs beneath the OS.' },
    { label: 'Proxmox VE', bucket: 'Type 1 hypervisor' },
    { label: 'Runs directly on the hardware (bare metal)', bucket: 'Type 1 hypervisor' },
    { label: 'Oracle VirtualBox', bucket: 'Type 2 hypervisor' },
    { label: 'VMware Workstation', bucket: 'Type 2 hypervisor' },
    { label: 'Installed as an application on an existing OS', bucket: 'Type 2 hypervisor' },
    { label: 'Docker', bucket: 'Container' },
    { label: 'Shares the host OS kernel; packages only the app and dependencies', bucket: 'Container' },
    { label: 'Starts in seconds with the least overhead', bucket: 'Container' }
  ],
  explain: 'Containers and hypervisor types are new in 220-1201. A VM includes a full guest OS; a container does not.'
},

/* ---------------- Domain 3: Hardware ---------------- */
{
  id: 'orig-laser', source: 'original', domain: 3, objective: '3.7', type: 'order',
  title: 'Laser printing process',
  prompt: 'Put the seven steps of the laser printing (imaging) process in order.',
  items: [
    { label: 'Processing', why: 'The page is rendered into a bitmap in printer memory.' },
    { label: 'Charging', why: 'The primary corona/charge roller puts a uniform negative charge on the drum.' },
    { label: 'Exposing', why: 'The laser discharges the drum where the image should be.' },
    { label: 'Developing', why: 'Toner sticks to the exposed areas of the drum.' },
    { label: 'Transferring', why: 'Toner moves from the drum to the paper (transfer roller/belt).' },
    { label: 'Fusing', why: 'Heat and pressure bond toner to the paper.' },
    { label: 'Cleaning', why: 'Leftover toner and charge are removed from the drum.' }
  ],
  explain: 'Mnemonic: <b>P</b>lease <b>C</b>hange <b>E</b>very <b>D</b>irty <b>T</b>oner <b>F</b>or <b>C</b>lean prints.'
},

{
  id: 'orig-printer-maint', source: 'original', domain: 3, objective: '3.8', type: 'categorize',
  title: 'Printer maintenance by type',
  prompt: 'Drag each maintenance task to the printer type it applies to.',
  buckets: ['Laser', 'Inkjet', 'Thermal', 'Impact'],
  items: [
    { label: 'Replace the toner cartridge', bucket: 'Laser' },
    { label: 'Install a maintenance kit (fuser, rollers)', bucket: 'Laser' },
    { label: 'Let the fuser cool before servicing', bucket: 'Laser' },
    { label: 'Clean the print heads', bucket: 'Inkjet' },
    { label: 'Calibrate / align the print heads', bucket: 'Inkjet' },
    { label: 'Replace ink cartridges', bucket: 'Inkjet' },
    { label: 'Replace heat-sensitive paper', bucket: 'Thermal' },
    { label: 'Clean the heating element with isopropyl alcohol', bucket: 'Thermal' },
    { label: 'Replace the ribbon', bucket: 'Impact' },
    { label: 'Load multipart (carbon-copy) forms', bucket: 'Impact', why: 'Multipart paper is a new 220-1201 item for impact printers.' },
    { label: 'Replace a print head with bent pins', bucket: 'Impact' }
  ],
  explain: 'Only impact printers can print multipart forms because they physically strike the paper.'
},

{
  id: 'orig-psu-conn', source: 'original', domain: 3, objective: '3.5', type: 'match',
  title: 'Power & motherboard connectors',
  prompt: 'Match each connector or component to its purpose in a desktop build.',
  poolLabel: 'Connectors',
  tokens: ['24-pin ATX', '8-pin EPS / ATX12V', '8-pin PCIe (6+2)', '15-pin SATA power', '4-pin Molex', 'CR2032 battery', 'Front-panel header', 'M.2 slot'],
  slots: [
    { label: 'Main motherboard power', answer: '24-pin ATX' },
    { label: 'Dedicated power for the CPU voltage regulators', answer: '8-pin EPS / ATX12V' },
    { label: 'Extra power for a high-end graphics card', answer: '8-pin PCIe (6+2)' },
    { label: 'Power for a 2.5" SSD', answer: '15-pin SATA power' },
    { label: 'Power for a legacy case fan or optical drive', answer: '4-pin Molex' },
    { label: 'Keeps the real-time clock and firmware settings when unplugged', answer: 'CR2032 battery' },
    { label: 'Connects the case power button and LEDs', answer: 'Front-panel header' },
    { label: 'Installs an NVMe SSD directly on the board', answer: 'M.2 slot' }
  ],
  explain: 'PSU rails: 3.3 V, 5 V and 12 V. The 24-pin connector supplies the board; CPU and GPU draw their heavy 12 V loads through dedicated connectors.'
},

{
  id: 'orig-ram-match', source: 'original', domain: 3, objective: '3.3', type: 'match',
  title: 'RAM characteristics',
  prompt: 'Match each description to the RAM term. <i>Not all terms will be used.</i>',
  poolLabel: 'RAM terms',
  tokens: ['DIMM', 'SO-DIMM', 'ECC', 'Single-channel', 'Dual-channel', 'Quad-channel', 'Virtual memory', 'Non-ECC'],
  slots: [
    { label: 'Full-size module used in desktop PCs and servers', answer: 'DIMM' },
    { label: 'Smaller module used in laptops and mini PCs', answer: 'SO-DIMM', why: 'Small Outline DIMM: roughly half the length of a desktop DIMM.' },
    { label: 'Detects and corrects single-bit memory errors; required by most servers', answer: 'ECC', why: 'Error-Correcting Code memory stores extra check bits with the data.' },
    { label: 'One module on each of the board’s two channels, doubling the memory bandwidth', answer: 'Dual-channel', why: 'Use matched modules in the slots the motherboard manual lists.' },
    { label: 'Four matched modules on a workstation or server board for the most bandwidth', answer: 'Quad-channel' },
    { label: 'Part of the drive that Windows uses as overflow when physical RAM is full', answer: 'Virtual memory', why: 'The page file (pagefile.sys). It is far slower than RAM, so heavy paging means the PC needs more memory.' }
  ],
  explain: 'Unused: single-channel (one module, or every module on the same channel) and non-ECC (ordinary desktop memory). Virtual memory is no substitute for RAM: a PC that pages constantly needs more physical memory.'
},

{
  id: 'orig-ram-ddr', source: 'original', domain: 3, objective: '3.3', type: 'categorize',
  title: 'DDR4 vs DDR5',
  prompt: 'Sort each characteristic: is it true of DDR4, DDR5, or both?',
  buckets: ['DDR4', 'DDR5', 'Both'],
  items: [
    { label: 'Desktop DIMM has 288 pins', bucket: 'Both', why: 'Same pin count, but the key notch is in a different place.' },
    { label: 'A key notch stops it fitting the other generation’s slot', bucket: 'Both' },
    { label: 'Standard voltage of 1.2 V', bucket: 'DDR4' },
    { label: 'Standard voltage of 1.1 V', bucket: 'DDR5' },
    { label: 'Laptop SO-DIMM has 260 pins', bucket: 'DDR4' },
    { label: 'Laptop SO-DIMM has 262 pins', bucket: 'DDR5' },
    { label: 'Each module has two independent 32-bit subchannels', bucket: 'DDR5' },
    { label: 'Power management chip (PMIC) on the module itself', bucket: 'DDR5', why: 'DDR4 gets its voltage regulated by the motherboard.' },
    { label: 'Standard speeds start at 4800 MT/s', bucket: 'DDR5', why: 'DDR4’s standard speeds run from 1600 to 3200 MT/s.' }
  ],
  explain: 'Generations are never interchangeable: the notch makes a DDR4 module physically impossible to fit in a DDR5 slot. DDR5’s on-die error correction is <b>not</b> the same as ECC memory; servers still need ECC modules.'
},

{
  id: 'orig-ram-slots', source: 'original', domain: 3, objective: '3.3', type: 'config',
  title: 'Plan three memory upgrades',
  prompt: `Order the right memory for each machine and say how it will run. Use the specifications in the exhibit.
  <ol>
    <li><b>Design workstation:</b> 32 GB in <b>dual-channel</b>, following the motherboard manual.</li>
    <li><b>Accounting laptop:</b> double the RAM and keep it running in dual-channel.</li>
    <li><b>File server:</b> add 64 GB of the type its specification requires.</li>
  </ol>`,
  exhibitTitle: 'Specifications',
  exhibit: `<table><tr><th>Machine</th><th>Memory specification</th><th>Installed now</th></tr>
    <tr><td>Design workstation</td><td>4 × DDR5 DIMM slots (DIMM_A1, A2, B1, B2), non-ECC unbuffered. Manual: <i>“For two modules, use DIMM_A2 and DIMM_B2.”</i></td><td>Empty (new build)</td></tr>
    <tr><td>Accounting laptop</td><td>2 × DDR5-4800 SO-DIMM slots</td><td>1 × 8 GB DDR5-4800 SO-DIMM</td></tr>
    <tr><td>File server</td><td>16 × DDR5 slots, <b>registered ECC only</b></td><td>4 × 16 GB DDR5 ECC RDIMM</td></tr></table>`,
  device: 'Parts order · Memory upgrades',
  sections: [
    { title: 'Design workstation', fields: [
      { id: 'ws_kit', label: 'Memory kit', kind: 'select', options: ['1 × 32 GB DDR5-5600 DIMM', '2 × 16 GB DDR5-5600 DIMM', '2 × 16 GB DDR4-3200 DIMM', '2 × 16 GB DDR5-5600 SO-DIMM'], answer: '2 × 16 GB DDR5-5600 DIMM',
        why: 'Dual-channel needs two modules. DDR4 won’t fit a DDR5 slot, and SO-DIMMs are laptop modules.' },
      { id: 'ws_slots', label: 'Slots to use', kind: 'select', options: ['DIMM_A1 and DIMM_A2', 'DIMM_A2 and DIMM_B2', 'DIMM_B1 and DIMM_B2'], answer: 'DIMM_A2 and DIMM_B2',
        why: 'One module on each channel, in the slots the manual names. A1 + A2 puts both on channel A, which runs single-channel.' },
      { id: 'ws_mode', label: 'Resulting memory mode', kind: 'select', options: ['Single-channel', 'Dual-channel', 'Quad-channel'], answer: 'Dual-channel' }
    ]},
    { title: 'Accounting laptop', fields: [
      { id: 'lt_mod', label: 'Module to add', kind: 'select', options: ['8 GB DDR5-4800 SO-DIMM', '16 GB DDR5-4800 DIMM', '8 GB DDR4-3200 SO-DIMM', '8 GB DDR5-4800 ECC RDIMM'], answer: '8 GB DDR5-4800 SO-DIMM',
        why: 'Match the installed module’s form factor, generation, speed and size so both channels run together.' },
      { id: 'lt_total', label: 'Total RAM after the upgrade (GB)', kind: 'text', ph: 'GB', solution: '16',
        check: v => parseFloat(String(v).replace(',', '.')) === 16, why: '8 GB installed + 8 GB added = 16 GB.' }
    ]},
    { title: 'File server', fields: [
      { id: 'sv_type', label: 'Module type', kind: 'select', options: ['Non-ECC unbuffered DIMM', 'ECC registered DIMM (RDIMM)', 'SO-DIMM', 'Any DDR5 module of the same speed'], answer: 'ECC registered DIMM (RDIMM)',
        why: 'The specification says registered ECC only. Mixing in unbuffered modules stops the server from booting.' },
      { id: 'sv_qty', label: 'Number of 16 GB modules to order', kind: 'select', options: ['2', '4', '8'], answer: '4', why: '64 GB ÷ 16 GB = 4 modules.' }
    ]}
  ],
  explain: 'For any RAM upgrade check four things: form factor (DIMM or SO-DIMM), generation (DDR4 or DDR5), ECC or not, and which slots the manual says to fill. Matching modules give the best chance of running in dual-channel.'
},

{
  id: 'orig-cpu-features', source: 'original', domain: 3, objective: '3.5', type: 'match',
  title: 'CPU architecture & security chips',
  prompt: 'Match each description to the correct term. <i>Not all terms will be used.</i>',
  poolLabel: 'Terms',
  tokens: ['x64', 'x86', 'ARM', 'Single-core', 'Multicore', 'Multithreading', 'Virtualization support', 'TPM', 'HSM'],
  slots: [
    { label: '64-bit instruction set used by most desktop Intel and AMD CPUs', answer: 'x64' },
    { label: '32-bit instruction set; an OS built for it can use at most 4 GB of RAM', answer: 'x86' },
    { label: 'Power-efficient design used in phones, tablets and many newer laptops', answer: 'ARM', why: 'Apps must be built for ARM or run through emulation.' },
    { label: 'Several processors on one chip, so separate tasks run at the same time', answer: 'Multicore' },
    { label: 'Task Manager shows 16 logical processors on an 8-core CPU', answer: 'Multithreading', why: 'Each core runs two threads (Intel Hyper-Threading, AMD SMT).' },
    { label: 'Must be enabled in UEFI (Intel VT-x or AMD-V) before Hyper-V will start a VM', answer: 'Virtualization support' },
    { label: 'Chip on the motherboard that stores BitLocker keys and checks the boot process', answer: 'TPM', why: 'Trusted Platform Module. Windows 11 requires TPM 2.0.' },
    { label: 'Separate device or card that creates and protects encryption keys for many servers', answer: 'HSM', why: 'Hardware Security Module.' }
  ],
  explain: 'Unused: single-core. TPM is built into one computer; an HSM serves keys to many systems. A 32-bit (x86) OS is why some PCs show only about 4 GB usable, however much RAM is installed.'
},

{
  id: 'orig-cpu-install', source: 'original', domain: 3, objective: '3.5', type: 'order',
  title: 'Upgrade a CPU',
  prompt: 'A user’s desktop is getting a faster CPU that uses the same socket. Put the steps in order.',
  items: [
    { label: 'Check the motherboard’s CPU support list and update the UEFI while the old CPU still works', why: 'Older firmware may not recognise a newer CPU, and you need a working CPU to flash it.' },
    { label: 'Shut down, unplug, hold the power button for a few seconds, and put on an ESD strap' },
    { label: 'Remove the cooler and clean the old thermal paste off its base with isopropyl alcohol' },
    { label: 'Release the socket lever and lift the old CPU out by its edges' },
    { label: 'Line up the triangle marker and lower the new CPU into the socket without pressing' , why: 'If it doesn’t drop in, the alignment is wrong. Force bends pins.' },
    { label: 'Close the load plate and lock the retention lever' },
    { label: 'Apply a pea-sized dot of fresh thermal paste to the centre of the CPU' },
    { label: 'Fit the cooler, tightening its screws diagonally a little at a time, and connect its fan to CPU_FAN' },
    { label: 'Power on, confirm UEFI detects the new CPU, and watch the temperatures under load' }
  ],
  explain: 'Firmware first, ESD protection always. Thermal paste fills tiny gaps between the CPU and cooler: too little causes overheating, and the old paste must never be reused.'
},

{
  id: 'orig-raid-calc', source: 'original', domain: 3, objective: '3.4', type: 'fill',
  title: 'RAID minimums & usable capacity',
  prompt: 'Enter numbers only. Capacities are in TB.',
  blanks: [
    { label: 'Minimum number of drives for RAID 5', nums: true, accept: '3' },
    { label: 'Minimum number of drives for RAID 10', nums: true, accept: '4' },
    { label: 'Usable capacity: RAID 0 with three 1 TB drives', nums: true, accept: '3', why: 'Striping uses all capacity, no redundancy.' },
    { label: 'Usable capacity: RAID 1 with two 4 TB drives', nums: true, accept: '4', why: 'Mirroring halves capacity.' },
    { label: 'Usable capacity: RAID 5 with four 2 TB drives', nums: true, accept: '6', why: '(n − 1) × size = 3 × 2 TB.' },
    { label: 'Usable capacity: RAID 10 with four 2 TB drives', nums: true, accept: '4', why: 'Half of the total (8 TB / 2).' },
    { label: 'How many drive failures can RAID 5 survive?', nums: true, accept: '1' }
  ],
  explain: 'RAID 0 = n × size (no fault tolerance). RAID 1 = 50%. RAID 5 = (n − 1) × size, survives 1 failure. RAID 10 = 50%, survives 1 failure per mirror.'
},

{
  id: 'orig-raid-build', source: 'original', domain: 3, objective: '3.4', type: 'config',
  title: 'Build a RAID array to requirements',
  prompt: `You are setting up storage on a new file server. Create a virtual disk that meets <b>all</b> requirements:
  <ol>
    <li>Survives <b>any two</b> drives failing at the same time.</li>
    <li>Provides <b>at least 12 TB</b> of usable space.</li>
    <li>Uses as <b>few</b> drives as possible. Any drive left over must take over automatically when a member fails.</li>
  </ol>`,
  exhibitTitle: 'Installed drives',
  exhibit: `<table><tr><th>Bay</th><th>Drive</th><th>Status</th></tr>
    <tr><td>0</td><td>4 TB SAS HDD</td><td>Unconfigured</td></tr>
    <tr><td>1</td><td>4 TB SAS HDD</td><td>Unconfigured</td></tr>
    <tr><td>2</td><td>4 TB SAS HDD</td><td>Unconfigured</td></tr>
    <tr><td>3</td><td>4 TB SAS HDD</td><td>Unconfigured</td></tr>
    <tr><td>4</td><td>4 TB SAS HDD</td><td>Unconfigured</td></tr>
    <tr><td>5</td><td>4 TB SAS HDD</td><td>Unconfigured</td></tr></table>`,
  device: 'RAID Controller Setup Utility · Create Virtual Disk',
  sections: [{
    title: 'Virtual disk', note: 'Six 4 TB drives are available.',
    fields: [
      { id: 'level', label: 'RAID level', kind: 'select', options: ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 6', 'RAID 10'], answer: 'RAID 6',
        why: 'Only RAID 6 guarantees survival of any two failures. RAID 10 survives two only if they are in different mirror pairs.' },
      { id: 'n', label: 'Number of member drives', kind: 'select', options: ['2', '3', '4', '5', '6'], solution: '5',
        check: (v, all) => all.level === 'RAID 6' && v === '5',
        why: 'RAID 6 usable = (n − 2) × 4 TB. Five drives give exactly 12 TB.' },
      { id: 'cap', label: 'Usable capacity of the virtual disk (TB)', kind: 'text', ph: 'TB', solution: '12',
        check: (v, all) => all.level === 'RAID 6' && all.n === '5' && parseFloat(String(v).replace(',', '.')) === 12,
        why: '(5 − 2) × 4 TB = 12 TB.' },
      { id: 'spare', label: 'Role of the remaining drive (bay 5)', kind: 'select', options: ['Unassigned', 'Global hot spare', 'Separate RAID 0 volume', 'Remove it from the server'], answer: 'Global hot spare',
        why: 'A hot spare starts rebuilding automatically as soon as a member fails.' }
    ]
  }],
  explain: 'Several setups would survive failures, but only RAID 6 on five drives meets all three requirements. The leftover drive becomes a hot spare, which shortens the time the array runs degraded.'
},

{
  id: 'orig-raid-match', source: 'original', domain: 3, objective: '3.4', type: 'match', reuse: true,
  title: 'Choose the RAID level',
  prompt: 'Match each system to the best RAID level. <i>Levels can be used more than once.</i>',
  poolLabel: 'RAID levels',
  tokens: ['RAID 0', 'RAID 1', 'RAID 5', 'RAID 6', 'RAID 10'],
  slots: [
    { label: 'SQL database server: high read/write performance and redundancy, budget not a concern, 8 drives', answer: 'RAID 10', why: 'Mirrored pairs, then striped, give the best mix of speed and redundancy.' },
    { label: 'Receptionist PC with two identical SSDs that must keep booting if one fails', answer: 'RAID 1', why: 'A two-drive mirror.' },
    { label: 'Archive NAS: get the most usable space from 5 drives while surviving one failure', answer: 'RAID 5', why: 'Loses only one drive’s worth of space to parity.' },
    { label: '3D render cache: temporary files regenerated every night, speed is all that matters', answer: 'RAID 0', why: 'No redundancy is needed for throwaway data.' },
    { label: 'Records server: 7 drives, must survive two failures, capacity matters more than write speed', answer: 'RAID 6', why: 'Double parity survives two failures and wastes less space than RAID 10.' },
    { label: 'Home NAS with exactly two drives for family photos that must survive a drive failure', answer: 'RAID 1', why: 'With two drives, the only fault-tolerant option is a mirror.' }
  ],
  explain: 'Ask three questions: how many failures must it survive, how many drives are there, and does speed or capacity matter more? RAID 0 is never right when the data matters.'
},

{
  id: 'orig-raid-capacity2', source: 'original', domain: 3, objective: '3.4', type: 'fill',
  title: 'RAID capacity with mixed drives',
  prompt: 'Enter the usable capacity in TB, numbers only. Every member counts as the size of the <b>smallest</b> drive in the array.',
  blanks: [
    { label: 'RAID 5: three 1 TB drives and one 500 GB drive (answer in GB)', nums: true, accept: '1500', why: '(4 − 1) × 500 GB = 1500 GB (1.5 TB).' },
    { label: 'RAID 10: eight 2 TB drives', nums: true, accept: '8', why: 'Half of 16 TB.' },
    { label: 'RAID 6: five 3 TB drives', nums: true, accept: '9', why: '(5 − 2) × 3 TB = 9 TB.' },
    { label: 'RAID 0: two 1 TB drives and one 2 TB drive', nums: true, accept: '3', why: 'Three members at 1 TB each.' },
    { label: 'RAID 1: a 4 TB drive mirrored with a 2 TB drive', nums: true, accept: '2', why: 'A mirror is only as big as its smaller drive.' },
    { label: 'RAID 6: six 4 TB drives and two 2 TB drives', nums: true, accept: '12', why: 'Eight members at 2 TB: (8 − 2) × 2 TB = 12 TB.' }
  ],
  explain: 'Formulas: RAID 0 = n × s, RAID 1 = s, RAID 5 = (n − 1) × s, RAID 6 = (n − 2) × s, RAID 10 = (n ÷ 2) × s, where n = number of drives and s = the smallest drive. Mixing sizes wastes space on the larger drives.'
},

{
  id: 'orig-raid-failures', source: 'original', domain: 3, objective: '3.4', type: 'categorize',
  title: 'Which failures destroy the array?',
  prompt: 'The exhibit shows how a 4-drive RAID 10 is built. Categorize each failure scenario.',
  exhibitTitle: 'RAID 10 layout',
  exhibit: `<table><tr><th>Mirror pair A</th><th>Mirror pair B</th></tr>
    <tr><td>D1 ⇄ D2</td><td>D3 ⇄ D4</td></tr></table>
    <p>Data is striped across pair A and pair B.</p>`,
  buckets: ['Data lost', 'Array survives'],
  items: [
    { label: 'RAID 10: D1 and D2 fail', bucket: 'Data lost', why: 'Both copies in pair A are gone.' },
    { label: 'RAID 10: D3 and D4 fail', bucket: 'Data lost', why: 'Both copies in pair B are gone.' },
    { label: 'RAID 10: D1 and D3 fail', bucket: 'Array survives', why: 'One drive left in each pair.' },
    { label: 'RAID 10: D2 and D4 fail', bucket: 'Array survives', why: 'One drive left in each pair.' },
    { label: 'RAID 5 (4 drives): a drive fails, then a second fails during the rebuild', bucket: 'Data lost', why: 'RAID 5 survives only one failure.' },
    { label: 'RAID 6 (5 drives): two drives fail at the same moment', bucket: 'Array survives', why: 'Double parity covers two failures.' },
    { label: 'RAID 1: one drive fails and isn’t replaced for a week', bucket: 'Array survives', why: 'It still works, but it has no protection left.' },
    { label: 'RAID 0 (3 drives): one drive fails', bucket: 'Data lost', why: 'Every file is striped across all members.' }
  ],
  explain: 'RAID 10 dies only when both drives in the same mirror pair fail. A degraded array still works, but it is one failure away from data loss, so replace drives quickly.'
},

{
  id: 'orig-bios', source: 'original', domain: 3, objective: '3.5', type: 'config',
  title: 'Configure BIOS/UEFI for a new workstation',
  prompt: `Configure the firmware so the technician can meet these requirements:
  <ol>
    <li>Install Windows 11 from the USB flash drive now.</li>
    <li>Only signed boot loaders may run, and BitLocker needs a hardware root of trust.</li>
    <li>The user will run Hyper-V virtual machines.</li>
    <li>Users must not be able to change firmware settings, and opening the case must be logged.</li>
    <li>Warn if the CPU fan stops, and shut down at 85 °C to protect the CPU.</li>
  </ol>`,
  device: 'UEFI Setup Utility · Advanced Mode',
  sections: [
    { title: 'Boot', fields: [
      { id: 'mode', label: 'Boot mode', kind: 'select', options: ['UEFI', 'Legacy (CSM)'], answer: 'UEFI', why: 'Windows 11 and Secure Boot require UEFI.' },
      { id: 'first', label: 'Boot option #1', kind: 'select', options: ['Windows Boot Manager (NVMe SSD)', 'UEFI: SanDisk USB 32GB', 'Network (PXE)', 'Optical drive'], answer: 'UEFI: SanDisk USB 32GB', why: 'Boot the installer first; switch back to the SSD afterwards.' }
    ]},
    { title: 'Security', fields: [
      { id: 'sb', label: 'Secure Boot', kind: 'toggle', answer: true, why: 'Only signed boot loaders run.' },
      { id: 'tpm', label: 'Firmware TPM (fTPM / PTT)', kind: 'toggle', answer: true, why: 'TPM 2.0 stores BitLocker keys; required for Windows 11.' },
      { id: 'pw', label: 'Supervisor password', kind: 'select', options: ['Not installed', 'Set a supervisor password'], answer: 'Set a supervisor password' },
      { id: 'intr', label: 'Chassis intrusion detection', kind: 'toggle', answer: true }
    ]},
    { title: 'CPU configuration', fields: [
      { id: 'vt', label: 'Intel Virtualization Technology (VT-x)', kind: 'toggle', answer: true, why: 'Hypervisors need hardware virtualization enabled.' }
    ]},
    { title: 'Hardware monitor', fields: [
      { id: 'fan', label: 'CPU fan failure warning', kind: 'toggle', answer: true },
      { id: 'temp', label: 'CPU shutdown temperature', kind: 'select', options: ['Disabled', '70 °C', '85 °C', '100 °C'], answer: '85 °C', why: 'BIOS temperature monitoring is new in 220-1201.' }
    ]}
  ],
  explain: 'Common BIOS PBQ items: boot order, UEFI vs legacy, Secure Boot, TPM, virtualization, passwords, intrusion detection, fan/temperature alarms.'
},

{
  id: 'orig-display-tech', source: 'original', domain: 3, objective: '3.1', type: 'match',
  title: 'Display technologies & specs',
  prompt: 'Match each description to the display term.',
  poolLabel: 'Terms',
  tokens: ['OLED', 'IPS', 'TN', 'VA', 'Mini LED', 'Refresh rate', 'Pixel density', 'Color gamut'],
  slots: [
    { label: 'Each pixel emits its own light; true blacks; risk of burn-in', answer: 'OLED' },
    { label: 'LCD panel with the best color accuracy and viewing angles', answer: 'IPS' },
    { label: 'LCD panel with fast response but poor viewing angles', answer: 'TN' },
    { label: 'LCD panel with high contrast, between TN and IPS', answer: 'VA' },
    { label: 'LCD backlight using thousands of tiny LEDs for local dimming', answer: 'Mini LED' },
    { label: 'How many times per second the image is redrawn (Hz)', answer: 'Refresh rate' },
    { label: 'Pixels per inch (PPI)', answer: 'Pixel density' },
    { label: 'Range of colors a display can reproduce, e.g. sRGB or DCI-P3', answer: 'Color gamut' }
  ],
  explain: 'Mini LED, pixel density, refresh rate and color gamut were added in 220-1201.'
},

{
  id: 'orig-cabling', source: 'original', domain: 3, objective: '3.2', type: 'categorize',
  title: 'Copper vs coax vs fiber',
  prompt: 'Categorize each connector or property by cable type.',
  buckets: ['Twisted pair', 'Coaxial', 'Fiber optic'],
  items: [
    { label: 'RJ45', bucket: 'Twisted pair' },
    { label: 'RJ11', bucket: 'Twisted pair' },
    { label: 'Terminated on a 110 punchdown block', bucket: 'Twisted pair' },
    { label: 'F-type connector', bucket: 'Coaxial' },
    { label: 'Single center conductor surrounded by shielding', bucket: 'Coaxial' },
    { label: 'LC connector', bucket: 'Fiber optic' },
    { label: 'ST connector (bayonet twist-lock)', bucket: 'Fiber optic' },
    { label: 'Immune to electromagnetic interference', bucket: 'Fiber optic' },
    { label: 'Single-mode or multimode', bucket: 'Fiber optic' }
  ],
  explain: 'Copper twisted-pair Ethernet is limited to 100 m; fiber covers longer runs and noisy environments.'
},

/* ---------------- Domain 5: Troubleshooting ---------------- */
{
  id: 'orig-ts-method', source: 'original', domain: 5, objective: '5.0', type: 'order',
  title: 'Troubleshooting methodology',
  prompt: 'Put the CompTIA troubleshooting steps in order. <span class="muted">(No longer a listed 220-1201 objective, but every troubleshooting PBQ assumes it.)</span>',
  items: [
    { label: 'Identify the problem' },
    { label: 'Establish a theory of probable cause' },
    { label: 'Test the theory to determine the cause' },
    { label: 'Establish a plan of action and implement the solution' },
    { label: 'Verify full system functionality and implement preventive measures' },
    { label: 'Document findings, actions and outcomes' }
  ],
  explain: 'If a test disproves the theory, go back to step 2. Back up data and check policies before making changes.'
},

{
  id: 'orig-cpu-ram-ts', source: 'original', domain: 5, objective: '5.1', type: 'match',
  title: 'Diagnose CPU, RAM and motherboard problems',
  prompt: 'Match each symptom to the most likely cause. <i>Not all causes will be used.</i>',
  poolLabel: 'Likely causes',
  tokens: ['RAM module not fully seated', 'Faulty RAM module', 'Dried-out thermal paste or a clogged heat sink', 'Cooler fan plugged into the wrong header', 'CMOS battery failing', 'Swollen capacitors', '32-bit operating system', 'Failing hard drive', 'Faulty graphics card'],
  slots: [
    { label: 'After a RAM upgrade the PC powers on with no display and beeps repeatedly at POST', answer: 'RAM module not fully seated', why: 'Reseat the modules until both clips lock. The board’s manual decodes the beep pattern.' },
    { label: 'Random blue screens mention MEMORY_MANAGEMENT, and Windows Memory Diagnostic reports errors', answer: 'Faulty RAM module', why: 'Test one module at a time to find the bad one.' },
    { label: 'The PC shuts down during games; the CPU hits 100 °C even though every fan spins', answer: 'Dried-out thermal paste or a clogged heat sink', why: 'Clean the heat sink and reapply thermal paste.' },
    { label: '“CPU fan error” at every boot, although the CPU cooler’s fan is spinning', answer: 'Cooler fan plugged into the wrong header', why: 'It’s on a SYS_FAN header, so the board sees no fan on CPU_FAN.' },
    { label: 'The date and time reset every time the PC is unplugged', answer: 'CMOS battery failing', why: 'Replace the coin cell (usually a CR2032).' },
    { label: 'An older PC reboots at random, and the tops of some components near the CPU are bulging', answer: 'Swollen capacitors', why: 'Replace the motherboard.' },
    { label: 'A PC with 16 GB installed shows only 3.9 GB usable in System settings', answer: '32-bit operating system', why: 'A 32-bit OS can address about 4 GB. Install 64-bit Windows.' }
  ],
  explain: 'Unused: failing hard drive and faulty graphics card. Beeps at POST point to RAM, CPU or motherboard; heat problems with spinning fans point to paste or dust; time resets point to the CMOS battery.'
},

{
  id: 'orig-storage-ts', source: 'original', domain: 5, objective: '5.2', type: 'match',
  title: 'Storage & RAID troubleshooting',
  prompt: 'Match each symptom to the best next step. <i>One option will not be used.</i>',
  poolLabel: 'Next steps',
  tokens: ['Back up the data now, then replace the drive', 'Check the boot order and drive connections', 'Check the RAID controller configuration', 'Replace the failed member drive and rebuild', 'Replace the hard drive — mechanical failure', 'Run a disk optimisation / check free space', 'Reinstall the operating system'],
  slots: [
    { label: 'A S.M.A.R.T. warning appears at startup', answer: 'Back up the data now, then replace the drive', why: 'S.M.A.R.T. predicts failure — protect the data first.' },
    { label: '“No bootable device found” after a technician replaced the case fans', answer: 'Check the boot order and drive connections', why: 'A cable may have been knocked loose.' },
    { label: 'The server’s RAID array is missing after a BIOS update', answer: 'Check the RAID controller configuration', why: 'Firmware updates can reset SATA mode from RAID to AHCI.' },
    { label: 'A RAID 5 array reports “degraded”', answer: 'Replace the failed member drive and rebuild', why: 'RAID 5 survives one failure; replace it before a second one fails.' },
    { label: 'Loud clicking from the HDD followed by read errors', answer: 'Replace the hard drive — mechanical failure', why: 'Clicking is the read/write head failing.' },
    { label: 'An HDD that’s 98% full is extremely slow', answer: 'Run a disk optimisation / check free space', why: 'Low free space and fragmentation slow mechanical drives.' }
  ],
  explain: 'Reinstalling the OS doesn’t fix hardware or RAID configuration problems. Missing drive arrays are new in 220-1201.'
},

{
  id: 'orig-raid-replace', source: 'original', domain: 5, objective: '5.2', type: 'order',
  title: 'Replace a failed RAID 5 drive',
  prompt: 'The server’s RAID console shows the RAID 5 array as <b>Degraded</b> and the bay 3 LED is amber. Put the steps in the correct order.',
  items: [
    { label: 'Confirm the last backup completed and can be restored', why: 'A rebuild stresses the surviving drives, and a second failure loses everything.' },
    { label: 'Identify the failed drive in the RAID management utility', why: 'Pulling the wrong drive from a degraded array destroys it.' },
    { label: 'Hot-swap the failed drive for one of equal or larger capacity', why: 'A smaller drive can’t join the array.' },
    { label: 'Start the rebuild and monitor it until the array is Optimal', why: 'The array is unprotected until the rebuild finishes.' },
    { label: 'Document the failure and the fix in the ticket', why: 'Documentation is always the last step of the troubleshooting method.' }
  ],
  explain: 'Protect the data first, verify before you pull, then replace, rebuild and document.'
},

{
  id: 'orig-raid-diagnose', source: 'original', domain: 5, objective: '5.2', type: 'match',
  title: 'Diagnose the RAID problem',
  prompt: 'Match each symptom to its most likely cause. <i>Not all causes will be used.</i>',
  poolLabel: 'Causes',
  tokens: ['SATA mode reset from RAID to AHCI', 'A member drive failed; reads are rebuilt from parity', 'Replacement drive is smaller than the other members', 'The drive is failing; replace it proactively', 'The array’s configuration is on a different controller model', 'The RAID level changed to RAID 0 on its own', 'The operating system is corrupt'],
  slots: [
    { label: 'After the CMOS battery was replaced, Windows shows two separate disks instead of one RAID volume', answer: 'SATA mode reset from RAID to AHCI', why: 'Clearing CMOS restores default firmware settings, including the controller mode.' },
    { label: 'A RAID 5 file server is suddenly very slow, and the console says Degraded', answer: 'A member drive failed; reads are rebuilt from parity', why: 'Missing data is recalculated from parity on every read.' },
    { label: 'A new drive is inserted, but the controller refuses to start a rebuild', answer: 'Replacement drive is smaller than the other members', why: 'The replacement must be at least as large as the drive it replaces.' },
    { label: 'One drive in a RAID 1 pair clicks and reports S.M.A.R.T. reallocated-sector warnings', answer: 'The drive is failing; replace it proactively', why: 'Replace it before the mirror is left with a single drive.' },
    { label: 'The drives were moved to a replacement server, and its controller reports a “foreign configuration”', answer: 'The array’s configuration is on a different controller model', why: 'Import the foreign configuration or use a compatible controller. Don’t initialise the disks.' }
  ],
  explain: 'RAID levels never change by themselves, and reinstalling the OS doesn’t fix controller or drive problems. Never initialise disks that hold data you still need.'
},

{
  id: 'orig-net-ts', source: 'original', domain: 5, objective: '5.5', type: 'match',
  title: 'Network symptoms to causes',
  prompt: 'Match each symptom to the most likely cause. <i>One cause will not be used.</i>',
  poolLabel: 'Likely causes',
  tokens: ['DHCP server unreachable', 'DNS misconfiguration', 'Duplex mismatch', 'High jitter', 'Faulty cable or crimp', 'Interference / weak signal', 'Duplicate IP address', 'Expired SSL certificate'],
  slots: [
    { label: 'PC shows “limited connectivity” with a 169.254.x.x address', answer: 'DHCP server unreachable' },
    { label: 'Websites load by IP address but not by name', answer: 'DNS misconfiguration' },
    { label: 'File copies are very slow and the switch shows many late collisions', answer: 'Duplex mismatch' },
    { label: 'VoIP calls are choppy even though bandwidth is fine', answer: 'High jitter', why: 'Real-time traffic needs consistent packet timing.' },
    { label: 'The switch port link light keeps going up and down (port flapping)', answer: 'Faulty cable or crimp' },
    { label: 'Wi-Fi drops only in the break room next to the microwave', answer: 'Interference / weak signal' },
    { label: 'Windows warns about an address conflict after a static IP was set', answer: 'Duplicate IP address' }
  ],
  explain: 'Expired certificates cause browser warnings, not any of these symptoms.'
},

{
  id: 'orig-cli-apipa', source: 'original', domain: 5, objective: '5.5', type: 'cli',
  title: 'CLI: No network access after a desk move',
  prompt: 'Run commands in the prompt to investigate, then answer the questions on the right.',
  exhibitTitle: 'Ticket #4471',
  exhibit: '<b>PC-114 (Accounting):</b> “Since my desk was moved this morning I can’t reach websites or the file server.” Coworkers on the same switch are working normally. The link light on the NIC is green.',
  machine: 'PC-114',
  hints: ['ipconfig', 'ipconfig /all', 'ipconfig /renew', 'ping 127.0.0.1', 'ping 192.168.1.1'],
  commands: [
    { in: ['ipconfig'], out: '\nWindows IP Configuration\n\n\nEthernet adapter Ethernet:\n\n   Connection-specific DNS Suffix  . :\n   Link-local IPv6 Address . . . . . : fe80::4d1c:9a2e:7b10:c3e5%12\n   Autoconfiguration IPv4 Address. . : 169.254.88.14\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :\n' },
    { in: ['ipconfig /all'], out: '\nWindows IP Configuration\n\n   Host Name . . . . . . . . . . . . : PC-114\n   Primary Dns Suffix  . . . . . . . :\n   Node Type . . . . . . . . . . . . : Hybrid\n   IP Routing Enabled. . . . . . . . : No\n\nEthernet adapter Ethernet:\n\n   Connection-specific DNS Suffix  . :\n   Description . . . . . . . . . . . : Intel(R) Ethernet Connection (17) I219-LM\n   Physical Address. . . . . . . . . : 54-E1-AD-3F-90-1B\n   DHCP Enabled. . . . . . . . . . . : Yes\n   Autoconfiguration Enabled . . . . : Yes\n   Link-local IPv6 Address . . . . . : fe80::4d1c:9a2e:7b10:c3e5%12(Preferred)\n   Autoconfiguration IPv4 Address. . : 169.254.88.14(Preferred)\n   Subnet Mask . . . . . . . . . . . : 255.255.0.0\n   Default Gateway . . . . . . . . . :\n   DNS Servers . . . . . . . . . . . : fec0:0:0:ffff::1%1\n                                       fec0:0:0:ffff::2%1\n   NetBIOS over Tcpip. . . . . . . . : Enabled\n' },
    { in: ['ipconfig /renew'], out: '\nWindows IP Configuration\n\nAn error occurred while renewing interface Ethernet : unable to contact your DHCP server. Request has timed out.\n' },
    { in: ['ipconfig /release'], out: '\nWindows IP Configuration\n\n\nEthernet adapter Ethernet:\n\n   Connection-specific DNS Suffix  . :\n   Link-local IPv6 Address . . . . . : fe80::4d1c:9a2e:7b10:c3e5%12\n   Default Gateway . . . . . . . . . :\n' },
    { re: '^ping\\s+(127\\.0\\.0\\.1|localhost|169\\.254\\.88\\.14)$', out: '\nPinging {arg} with 32 bytes of data:\nReply from {arg}: bytes=32 time<1ms TTL=128\nReply from {arg}: bytes=32 time<1ms TTL=128\nReply from {arg}: bytes=32 time<1ms TTL=128\nReply from {arg}: bytes=32 time<1ms TTL=128\n\nPing statistics for {arg}:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),\nApproximate round trip times in milli-seconds:\n    Minimum = 0ms, Maximum = 0ms, Average = 0ms\n' },
    { re: '^ping\\s+(\\d{1,3}\\.){3}\\d{1,3}$', out: '\nPinging {arg} with 32 bytes of data:\nPING: transmit failed. General failure.\nPING: transmit failed. General failure.\nPING: transmit failed. General failure.\nPING: transmit failed. General failure.\n\nPing statistics for {arg}:\n    Packets: Sent = 4, Received = 0, Lost = 4 (100% loss),\n' }
  ],
  fallback: { ping: 'Ping request could not find host {arg}. Please check the name and try again.\n', nslookup: 'DNS request timed out.\n    timeout was 2 seconds.\n*** Default servers are not available\n' },
  questions: [
    { q: 'What type of IPv4 address does the PC have?', options: ['Private (RFC 1918)', 'APIPA / link-local', 'Loopback', 'Public'], answer: 1, why: '169.254.x.x is self-assigned when no DHCP server answers.' },
    { q: 'What does the ipconfig /renew output tell you?', options: ['The lease renewed successfully', 'The PC cannot reach a DHCP server', 'DNS is misconfigured', 'The NIC driver is missing'], answer: 1 },
    { q: 'ping 127.0.0.1 succeeds. What does that prove?', options: ['The default gateway is reachable', 'The cable run is good', 'The local TCP/IP stack is working', 'The Internet connection is up'], answer: 2 },
    { q: 'What is the best next step?', options: ['Replace the NIC', 'Restart the company DHCP server', 'Set a static 169.254.x.x gateway', 'Verify the new wall jack is patched to the correct switch port / VLAN'], answer: 3, why: 'Link is up and coworkers are fine, so the new jack likely isn’t patched to the right switch port/VLAN. A toner probe can trace it.' }
  ],
  explain: 'APIPA + “unable to contact your DHCP server” + other users OK = a problem between this PC and the network (jack, patch, VLAN), not the DHCP server itself.'
},

{
  id: 'orig-cli-dns', source: 'original', domain: 5, objective: '5.5', type: 'cli',
  title: 'CLI: Websites won’t load',
  prompt: 'A user can’t open any websites. Investigate from the command prompt, then answer the questions.',
  exhibitTitle: 'Network notes',
  exhibit: 'The router at <b>192.168.10.1</b> is the DNS forwarder for this office. The old server at 192.168.10.250 was decommissioned last week. This PC was given a static IP configuration years ago.',
  machine: 'SALES-03',
  hints: ['ipconfig /all', 'ping 192.168.10.1', 'ping 8.8.8.8', 'ping www.example.com', 'nslookup www.example.com', 'nslookup www.example.com 192.168.10.1', 'ipconfig /flushdns'],
  commands: [
    { in: ['ipconfig'], out: '\nWindows IP Configuration\n\n\nEthernet adapter Ethernet:\n\n   Connection-specific DNS Suffix  . :\n   IPv4 Address. . . . . . . . . . . : 192.168.10.57\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 192.168.10.1\n' },
    { in: ['ipconfig /all'], out: '\nWindows IP Configuration\n\n   Host Name . . . . . . . . . . . . : SALES-03\n\nEthernet adapter Ethernet:\n\n   Description . . . . . . . . . . . : Realtek PCIe GbE Family Controller\n   Physical Address. . . . . . . . . : 8C-16-45-A2-0D-77\n   DHCP Enabled. . . . . . . . . . . : No\n   Autoconfiguration Enabled . . . . : Yes\n   IPv4 Address. . . . . . . . . . . : 192.168.10.57(Preferred)\n   Subnet Mask . . . . . . . . . . . : 255.255.255.0\n   Default Gateway . . . . . . . . . : 192.168.10.1\n   DNS Servers . . . . . . . . . . . : 192.168.10.250\n   NetBIOS over Tcpip. . . . . . . . : Enabled\n' },
    { in: ['ipconfig /flushdns'], out: '\nWindows IP Configuration\n\nSuccessfully flushed the DNS Resolver Cache.\n' },
    { re: '^ping\\s+192\\.168\\.10\\.250$', out: '\nPinging 192.168.10.250 with 32 bytes of data:\nReply from 192.168.10.57: Destination host unreachable.\nReply from 192.168.10.57: Destination host unreachable.\nReply from 192.168.10.57: Destination host unreachable.\nReply from 192.168.10.57: Destination host unreachable.\n\nPing statistics for 192.168.10.250:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),\n' },
    { re: '^ping\\s+(\\d{1,3}\\.){3}\\d{1,3}$', out: '\nPinging {arg} with 32 bytes of data:\nReply from {arg}: bytes=32 time=14ms TTL=116\nReply from {arg}: bytes=32 time=13ms TTL=116\nReply from {arg}: bytes=32 time=15ms TTL=116\nReply from {arg}: bytes=32 time=14ms TTL=116\n\nPing statistics for {arg}:\n    Packets: Sent = 4, Received = 4, Lost = 0 (0% loss),\nApproximate round trip times in milli-seconds:\n    Minimum = 13ms, Maximum = 15ms, Average = 14ms\n' },
    { re: '^nslookup\\s+www\\.example\\.com\\s+192\\.168\\.10\\.1$', out: 'Server:  router.lan\nAddress:  192.168.10.1\n\nNon-authoritative answer:\nName:    www.example.com\nAddress:  203.0.113.80\n' },
    { re: '^nslookup(\\s+\\S+)?$', out: 'DNS request timed out.\n    timeout was 2 seconds.\nServer:  UnKnown\nAddress:  192.168.10.250\n\nDNS request timed out.\n    timeout was 2 seconds.\n*** Request to UnKnown timed-out\n' },
    { re: '^tracert\\s+8\\.8\\.8\\.8$', out: '\nTracing route to 8.8.8.8 over a maximum of 30 hops\n\n  1    <1 ms    <1 ms    <1 ms  192.168.10.1\n  2     8 ms     7 ms     8 ms  100.64.12.1\n  3    11 ms    10 ms    11 ms  203.0.113.1\n  4    14 ms    13 ms    14 ms  8.8.8.8\n\nTrace complete.\n' }
  ],
  fallback: { ping: 'Ping request could not find host {arg}. Please check the name and try again.\n', tracert: 'Unable to resolve target system name {arg}.\n' },
  questions: [
    { q: 'What do the pings to 192.168.10.1 and 8.8.8.8 show?', options: ['The NIC has failed', 'IP connectivity to the Internet is working', 'The default gateway is wrong', 'The PC has an APIPA address'], answer: 1 },
    { q: 'What is the most likely cause?', options: ['The PC points to a DNS server that no longer exists', 'The ISP is down', 'The DNS cache is corrupt', 'The subnet mask is wrong'], answer: 0, why: 'nslookup shows it querying 192.168.10.250, which times out.' },
    { q: 'Which command proved another server can resolve the name?', options: ['ping 8.8.8.8', 'ipconfig /flushdns', 'nslookup www.example.com 192.168.10.1', 'tracert 8.8.8.8'], answer: 2 },
    { q: 'What is the best fix?', options: ['Replace the router', 'Set the DNS server to 192.168.10.1 (or switch the PC to DHCP)', 'Add a hosts file entry for every website', 'Reinstall the network driver'], answer: 1 }
  ],
  explain: 'Classic DNS pattern: pings by IP work, pings by name fail. ipconfig /all reveals which DNS server is configured; nslookup against a different server confirms it.'
}

);
})();
