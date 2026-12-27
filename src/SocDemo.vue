<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'

const steps = [
  ['Attack', 'Caldera simulates the adversary', 'caldera   suspicious file dropped on the server'],
  ['Detect', 'Wazuh collects logs and spots it', 'wazuh     file change detected, alert raised'],
  ['Enrich', 'VirusTotal adds threat intel', 'virustotal  file hash known as malicious'],
  ['Alert', 'Shuffle posts it to Discord', 'shuffle   alert sent to the Discord channel'],
  ['Respond', 'Wazuh Active Response remediates', 'wazuh     file removed, threat contained']
]
const at = ref(-1) // -1 idle, 0-4 running, 5 done
const running = computed(() => at.value >= 0 && at.value < steps.length)
let timer
const run = () => {
  clearInterval(timer)
  at.value = 0
  timer = setInterval(() => { if (++at.value >= steps.length) clearInterval(timer) }, 1300)
}
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="demo">
    <ol :style="{ '--p': Math.max(0, Math.min(at, 4)) / 4 }">
      <li v-for="([name, what], i) in steps" :key="name" :class="{ now: at === i, done: at > i, hot: i === 0 }">
        <i aria-hidden="true"></i><b>{{ name }}</b><span>{{ what }}</span>
      </li>
    </ol>
    <div class="log" role="log" aria-live="polite">
      <p v-if="at < 0" class="wait">Waiting for an attack. Press the button to launch one.</p>
      <template v-for="(s, i) in steps" :key="i"><p v-if="at >= i" :class="{ hot: i === 0, ok: i === 4 }">{{ s[2] }}</p></template>
    </div>
    <div class="row">
      <button class="btn" type="button" :disabled="running" @click="run">{{ running ? 'Attack running' : at < 0 ? 'Launch the attack' : 'Launch it again' }}</button>
      <small>A simplified replay, not live data from my SOC.</small>
    </div>
  </div>
</template>

<style scoped>
.demo{margin-top:44px}
ol{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));position:relative}
ol::before,ol::after{content:"";position:absolute;left:10%;width:80%;top:21px;height:4px;background:#2b5c6b}
ol::after{background:var(--defend);transform:scaleX(var(--p));transform-origin:left;transition:transform .9s ease-in-out}
li{text-align:center;padding:0 10px;position:relative;z-index:1}
i{display:block;width:46px;height:46px;margin:0 auto 16px;border-radius:50%;background:var(--panel);border:4px solid #3d7181;transition:background .3s .25s,border-color .3s .25s,box-shadow .3s .25s}
.now i,.done i{background:var(--defend);border-color:var(--defend)}.hot.now i,.hot.done i{background:var(--attack);border-color:var(--attack)}
.now i{box-shadow:0 0 0 9px color-mix(in srgb,var(--defend) 28%,transparent)}.hot.now i{box-shadow:0 0 0 9px color-mix(in srgb,var(--attack) 28%,transparent)}
b{display:block;font:750 21px/1.2 var(--display)}span{display:block;font-size:15px;line-height:1.4;margin-top:4px;color:var(--soft)}
.log{margin-top:36px;background:#071b25;border-radius:12px;padding:20px 24px;min-height:178px;font:15px/1.8 ui-monospace,Menlo,Consolas,monospace}
.log p{margin:0;max-width:none}.wait{color:var(--soft)}.log .hot{color:var(--attack)}.log .ok{color:var(--defend)}
.row{display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;margin-top:24px}small{font-size:15px;color:var(--soft)}
@media(max-width:760px){
  ol{grid-template-columns:minmax(0,1fr)}
  ol::before,ol::after{left:17px;top:20px;bottom:40px;height:auto;width:4px}
  ol::after{transform:scaleY(var(--p));transform-origin:top}
  li{text-align:left;padding:0 0 20px 56px;min-height:64px}
  i{position:absolute;left:0;top:0;width:38px;height:38px}.log{padding:16px 18px;font-size:14px;min-height:240px}
}
</style>
