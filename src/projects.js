// Edit your projects here. `zone` is attack, defend or build.
export const projects = [
  { id: 'soc', zone: 'defend', name: 'Self-hosted SOC', state: 'School project, core chain working',
    text: ['A security operations stack that protects a production system, running as virtual machines on my own laptop. I launch an attack by hand or with Caldera and follow it all the way to the fix.'],
    tools: ['Wazuh', 'Shuffle', 'VirusTotal', 'Caldera', 'OPNsense'] },
  { id: 'bsides', zone: 'attack', name: 'BSides Limburg challenge', state: 'In progress',
    text: ["I'm designing an original Linux challenge about network pivoting for the conference CTF. How it works stays secret until people have played it."],
    tools: ['Linux', 'Networking', 'Challenge design'] },
  { id: 'hosting', zone: 'build', name: 'Hosting platform', state: 'School project, finished',
    text: ['Upload a website in almost any language and it gets containerised and deployed to a Kubernetes cluster, with certificates, previews and monitoring.',
      'My part was the foundation: Proxmox, a k3s cluster on four Ubuntu machines, automated setup, the CI pipeline and CIS hardening. I also made the frontend, with help from AI.'],
    tools: ['Kubernetes', 'Proxmox', 'Ansible', 'Terraform', 'Argo CD', 'GitLab CI'] },
  { id: 'homelab', zone: 'defend', name: 'Homelab', state: 'Personal project',
    text: ["My cyber dojo: a Proxmox server with segmented networks behind an OPNsense firewall, reachable over VPN. It's where I test ideas safely before using them anywhere else."],
    tools: ['Proxmox', 'OPNsense', 'OpenVPN'] },
  { id: 'ctf', zone: 'attack', name: 'CTF competitions', state: 'Ongoing',
    text: ["Besides winning the ANNACON CTF with my team, I've competed in the Belgian Cyber Security Challenge and ANNACON Command and Conquer. I practise on TryHackMe."],
    tools: ['Web security', 'Cryptography', 'Networking'] },
  { id: 'portal', zone: 'build', name: 'Provisioning portal', state: 'Starts January 2027',
    text: ["A web portal for managing a mission-critical communication service, built for a client by a team of six. I'm the ethical hacking student on the team and plan to take on security and infrastructure."],
    tools: ['Security', 'Infrastructure', 'Scrum'] },
  { id: 'earlier', zone: 'build', name: 'Viazi, Smart Bin and Periodic Beasts', state: 'Earlier school projects',
    text: ['Viazi is a messaging system that brings weather and crop advice to farmers in East Africa who have no internet access.',
      'Smart Bin is a proof of concept that recognises and sorts waste with AI, with a dashboard showing what each household throws away.',
      'Periodic Beasts is a creature-battling game that teaches chemistry: collect elements, merge them into molecules and fight.'],
    tools: ['System design', 'Python', 'IoT', 'C++'] }
]
export const zones = { attack: 'Attack', defend: 'Defend', build: 'Build' }
