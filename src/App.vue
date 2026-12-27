<script setup>
import { onMounted, ref } from 'vue'
import HackerDesktop from './HackerDesktop.vue'

const canvas = ref(null), here = ref('top')
const sections = { top: 'Start', attack: 'Attack', defend: 'Defend', build: 'Build', skills: 'Skills', about: 'About', contact: 'Contact' }
const skills = [
  ['attack', 'To attack', ['Nmap', 'Burp Suite', 'Wireshark', 'Hashcat', 'John the Ripper', 'Network pivoting', 'Web recon']],
  ['defend', 'To defend', ['Wazuh', 'Shuffle', 'Caldera', 'VirusTotal', 'OPNsense']],
  ['build', 'To build', ['Linux', 'Python', 'Docker', 'Kubernetes', 'Proxmox', 'KVM', 'Terraform', 'Ansible', 'Argo CD', 'GitLab CI', 'OpenVPN', 'Cisco', 'Aruba WLAN']]
]
const track = () => {
  for (const id in sections) if (document.getElementById(id).getBoundingClientRect().top <= innerHeight / 2) here.value = id
}
onMounted(() => { track(); addEventListener('scroll', track, { passive: true }) })
onMounted(async () => {
  try { const { startDots } = await import('./dots.js'); await startDots(canvas.value) } catch (e) { console.warn('Dots are off:', e.message) }
})
// The SOC, one full screen per step. `shape` is a drawing from shapes.js
const chain = [
  { shape: 'bug', name: 'An attack lands', text: 'I launch it myself, by hand or with Caldera, against a system on my own laptop.' },
  { shape: 'eye', name: 'Wazuh sees it', text: 'It collects the logs of every machine and raises an alert when something looks wrong.' },
  { shape: 'print', name: 'VirusTotal knows it', text: 'The alert is checked against threat intelligence, so I know what I am dealing with.' },
  { shape: 'bell', name: 'Shuffle warns me', text: 'A playbook turns the result into a message in Discord.' },
  { shape: 'shield', name: 'The threat is gone', text: 'Wazuh Active Response cleans it up. The core chain works, and I am still adding to it.' }
]
const route = [
  ['2022 to 2023', 'Chemistry', 'UHasselt, then UCLL'],
  ['2023 to 2024', 'Brewing operator', 'Brouwerij Anders!'],
  ['2024 to now', 'Electronics-ICT', 'Thomas More in Geel, now in ethical hacking']
]
</script>

<template>
  <canvas ref="canvas" class="dots" aria-hidden="true"></canvas>
  <nav class="top" aria-label="Main"><a href="#top">Len Vogels</a><div><a href="#attack">Attack</a><a href="#defend">Defend</a><a href="#build">Build</a><a href="#about">About</a></div></nav>

  <nav class="rail" :class="{ off: here === 'attack' }" aria-label="Sections"><a v-for="(name, id) in sections" :key="id" :href="'#' + id" :aria-current="here === id ? 'true' : null"><span>{{ name }}</span></a></nav>

  <header id="top" class="shot hero" data-shape="portrait">
    <div class="copy">
      <h1>I break into networks, with permission.</h1>
      <p>I'm Len Vogels, a third-year ethical hacking student at Thomas More in Geel, Belgium.</p>
      <div class="go"><a href="#attack">See my work</a><a href="#contact">Get in touch</a></div>
    </div>
  </header>

  <main>
    <section id="attack" class="attack">
      <div class="shot giant" data-shape="field"><div class="copy"><h2>Attack</h2><p>My side of the screen. Go ahead, the terminal works.</p></div></div>
      <HackerDesktop />
      <div data-shape="field"></div>
      <div class="shot" data-shape="flag"><div class="copy"><h2>First out of 11 teams</h2><p>My team won the ANNACON CTF.</p></div></div>
    </section>

    <section id="defend">
      <div class="shot giant" data-shape="sky"><div class="copy"><h2>Defend</h2><p>I built a security operations stack on my own laptop. Scroll to follow one attack through it.</p></div></div>
      <div v-for="s in chain" :key="s.shape" class="shot" :class="{ hot: s.shape === 'bug' }" :data-shape="s.shape"><div class="copy"><h3>{{ s.name }}</h3><p>{{ s.text }}</p></div></div>
      <div class="shot" data-shape="wall"><div class="copy"><h3>My homelab sits behind its own wall</h3><p>A Proxmox server with segmented networks behind an OPNsense firewall, reachable over OpenVPN. I call it my cyber dojo: the place where I test ideas safely.</p></div></div>
    </section>

    <section id="build">
      <div class="shot giant" data-shape="cubes"><div class="copy"><h2>Build</h2><p>Infrastructure and software, mostly made in teams.</p></div></div>
      <div class="blue" data-cover>
        <article class="lead">
          <h3>A hosting platform on Kubernetes</h3>
          <div><p>Upload a website in almost any language and it gets containerised and deployed to a cluster, with certificates, previews and monitoring. A finished school project.</p>
          <p>My part was the foundation: Proxmox, a k3s cluster on four Ubuntu machines set up with Terraform, hardening with Ansible and CIS Controls, Argo CD and the GitLab CI pipeline. I also made the frontend, with help from AI.</p></div>
        </article>
        <article class="lead">
          <h3>A portal for mission-critical communication</h3>
          <div><p>A web portal to manage the service, built for a client by a team of six. I'm the ethical hacking student on the team and plan to take on security and infrastructure. We start in January 2027.</p></div>
        </article>
        <div class="trio">
          <article><h3>Viazi</h3><p>A messaging system that brings weather and crop advice to farmers in East Africa who have no internet access.</p></article>
          <article><h3>Smart Bin</h3><p>A proof of concept that recognises and sorts waste with AI, and shows what each household throws away.</p></article>
          <article><h3>Periodic Beasts</h3><p>A creature-battling game in C++ that teaches chemistry: collect elements, merge them into molecules and fight.</p></article>
        </div>
      </div>
    </section>

    <section id="skills" class="skills" data-cover>
      <h2>What I work with</h2>
      <div v-for="[kind, label, list] in skills" :key="kind" :class="kind"><h3>{{ label }}</h3><ul><li v-for="t in list" :key="t">{{ t }}</li></ul></div>
    </section>

    <section id="about" class="about" data-cover>
      <figure><img :src="'photo.jpg'" width="736" height="920" loading="lazy" alt="Len Vogels smiling in a navy polo shirt on a sunny square"></figure>
      <div class="story">
        <h2>From chemistry to cybersecurity</h2>
        <p>I started out studying chemistry and worked as a brewing operator. But I'd always been tinkering with Linux and wanting to know how systems work under the hood, so I switched to Electronics-ICT. That's where I found ethical hacking.</p>
        <p>After graduating I want to work for the computer crime division of the Belgian Federal Police, or as an ethical hacker in the private sector. Next on my list are C and Rust, to get better at reverse engineering.</p>
        <p>Outside IT you'll find me in the gym, or behind the bar at my student job.</p>
        <ol><li v-for="[when, what, where] in route" :key="when"><span>{{ when }}</span><b>{{ what }}</b><span>{{ where }}</span></li>
          <li><span>2026</span><b>Cisco Ethical Hacker</b><span>Certified. CyberOps Associate is in progress.</span></li></ol>
      </div>
    </section>
  </main>

  <footer id="contact" class="shot end" data-shape="portrait">
    <div class="copy">
      <h2>Need someone who thinks like an attacker?</h2>
      <p>For a job, an internship or your CTF team, send me a message.</p>
      <ul>
        <li><a href="https://www.linkedin.com/in/len-vogels/">LinkedIn</a></li>
        <li><a href="CV_Len_Vogels.pdf">CV</a></li>
        <li><a href="https://github.com/LVogels">GitHub</a></li>
        <li><a href="https://tryhackme.com/p/LUc3Ll1">TryHackMe</a></li>
      </ul>
      <small>© 2026 Len Vogels</small>
    </div>
  </footer>
</template>
