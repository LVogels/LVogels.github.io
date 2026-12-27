<script setup>
import { nextTick, ref } from 'vue'
import NetworkScene from './NetworkScene.vue'
import SocDemo from './SocDemo.vue'
import ProjectList from './ProjectList.vue'

const open = ref('soc'), list = ref(null)
const route = [
  ['2022 to 2023', 'Chemistry', 'UHasselt, then UCLL'],
  ['2023 to 2024', 'Brewing operator', 'Brouwerij Anders!'],
  ['2024 to now', 'Electronics-ICT', 'Thomas More in Geel, now in ethical hacking']
]
const show = async id => {
  const to = id === 'me' ? 'about' : id
  if (id !== 'me') list.value.reveal(id)
  await nextTick()
  document.getElementById(to).scrollIntoView()
}
</script>

<template>
  <header class="hero" id="top">
    <nav class="wrap" aria-label="Main"><a href="#top">Len Vogels</a><div><a href="#work">Work</a><a href="#about">About</a><a href="#contact">Contact</a></div></nav>
    <div class="wrap open">
      <div class="intro">
        <h1>I break into networks, with permission.</h1>
        <p>I'm Len Vogels, a third-year ethical hacking student at Thomas More in Geel, Belgium. I attack systems to find the holes, and build the defences that catch attackers.</p>
        <a class="btn" href="#work">See my work</a>
      </div>
      <NetworkScene @open="show" />
    </div>
  </header>

  <main>
    <section class="band soc">
      <div class="wrap">
        <h2>Watch my SOC stop an attack</h2>
        <p class="lead">I built a security operations stack on my own laptop. It spots an attack, checks it, warns me and cleans up by itself.</p>
        <SocDemo />
      </div>
    </section>

    <section class="band" id="work">
      <div class="wrap">
        <h2>Projects</h2>
        <ProjectList ref="list" v-model="open" />
      </div>
    </section>

    <section class="win">
      <div class="wrap">
        <svg viewBox="0 0 120 150" aria-hidden="true"><path d="M14 6v140" stroke="#0a2430" stroke-width="9" stroke-linecap="round"/><path d="M18 12c30-14 56 14 94 0v62c-38 14-64-14-94 0z" fill="#0a2430"/></svg>
        <div><h2>Winning team at the ANNACON CTF</h2><p class="lead">First out of 11 teams.</p></div>
      </div>
    </section>

    <section class="band about" id="about">
      <div class="wrap me">
        <img :src="'photo.jpg'" width="640" height="800" alt="Len Vogels smiling in a navy Thomas More hoodie">
        <div>
          <h2>From chemistry to cybersecurity</h2>
          <p>I started out studying chemistry and worked as a brewing operator. But I'd always been tinkering with Linux and wanting to know how systems work under the hood, so I switched to Electronics-ICT. That's where I found ethical hacking.</p>
          <p>After graduating I want to work for the computer crime division of the Belgian Federal Police, or as an ethical hacker in the private sector. Next on my list are C and Rust, to get better at reverse engineering.</p>
          <p>Outside IT you'll find me in the gym, or behind the bar at my student job.</p>
          <dl><div><dt>Cisco Ethical Hacker</dt><dd>Certified in 2026</dd></div><div><dt>Cisco CyberOps Associate</dt><dd>In progress</dd></div></dl>
        </div>
        <ol class="route"><li v-for="[when, what, where] in route" :key="when"><span>{{ when }}</span><b>{{ what }}</b><span>{{ where }}</span></li></ol>
      </div>
    </section>
  </main>

  <footer class="band" id="contact">
    <div class="wrap">
      <h2>Looking for an ethical hacker?</h2>
      <p class="lead">For a job, an internship or your CTF team, send me a message on LinkedIn.</p>
      <a class="btn" href="https://www.linkedin.com/in/len-vogels/">Message me on LinkedIn</a>
      <div class="links">
        <a href="CV_Len_Vogels.pdf">CV (PDF)</a>
        <a href="https://github.com/LVogels">GitHub</a>
        <a href="https://tryhackme.com/p/LUc3Ll1">TryHackMe</a>
        <a href="https://www.instagram.com/len_vogels/">Instagram</a>
      </div>
      <small>© 2026 Len Vogels</small>
    </div>
  </footer>
</template>
