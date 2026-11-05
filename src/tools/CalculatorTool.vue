<script setup lang="ts">
import { ref, computed } from 'vue'

type Operator = '+' | '-' | '×' | '÷'

const display = ref('0')
const prevValue = ref<number | null>(null)
const operator = ref<Operator | null>(null)
const isNewNumber = ref(true)

const equation = computed(() =>
  prevValue.value !== null && operator.value
    ? fmt(prevValue.value) + ' ' + operator.value + (isNewNumber.value ? '' : ' ' + display.value)
    : ''
)

function compute(a: number, op: Operator, b: number): number {
  switch (op) {
    case '+': return a + b
    case '-': return a - b
    case '×': return a * b
    case '÷': return b === 0 ? NaN : a / b
  }
}
function fmt(n: number): string {
  if (!isFinite(n) || isNaN(n)) return 'Error'
  return String(Number(n.toPrecision(12)))
}

function inputNumber(num: string) {
  if (display.value === 'Error' || isNewNumber.value) {
    display.value = num
    isNewNumber.value = false
  } else {
    display.value = display.value === '0' ? num : display.value + num
  }
}
function inputDot() {
  if (display.value === 'Error' || isNewNumber.value) {
    display.value = '0.'
    isNewNumber.value = false
  } else if (!display.value.includes('.')) {
    display.value += '.'
  }
}
function inputOperator(op: Operator) {
  const current = parseFloat(display.value)
  if (isNaN(current)) return
  if (prevValue.value !== null && operator.value && !isNewNumber.value) {
    const r = compute(prevValue.value, operator.value, current)
    prevValue.value = r
    display.value = fmt(r)
  } else {
    prevValue.value = current
  }
  operator.value = op
  isNewNumber.value = true
}
function equals() {
  if (prevValue.value === null || !operator.value) return
  const r = compute(prevValue.value, operator.value, parseFloat(display.value))
  display.value = fmt(r)
  prevValue.value = null
  operator.value = null
  isNewNumber.value = true
}
function clearAll() {
  display.value = '0'
  prevValue.value = null
  operator.value = null
  isNewNumber.value = true
}
function negate() {
  if (display.value !== '0' && display.value !== 'Error') {
    display.value = display.value.startsWith('-') ? display.value.slice(1) : '-' + display.value
  }
}
function percent() {
  const v = parseFloat(display.value)
  if (!isNaN(v)) display.value = fmt(v / 100)
}
function backspace() {
  if (isNewNumber.value || display.value === 'Error') return
  display.value = display.value.length > 1 ? display.value.slice(0, -1) : '0'
}

const keys: { label: string; fn: () => void; type?: 'op' | 'eq' | 'fn' }[] = [
  { label: 'C', fn: clearAll, type: 'fn' },
  { label: '⌫', fn: backspace, type: 'fn' },
  { label: '%', fn: percent, type: 'fn' },
  { label: '÷', fn: () => inputOperator('÷'), type: 'op' },
  { label: '7', fn: () => inputNumber('7') },
  { label: '8', fn: () => inputNumber('8') },
  { label: '9', fn: () => inputNumber('9') },
  { label: '×', fn: () => inputOperator('×'), type: 'op' },
  { label: '4', fn: () => inputNumber('4') },
  { label: '5', fn: () => inputNumber('5') },
  { label: '6', fn: () => inputNumber('6') },
  { label: '-', fn: () => inputOperator('-'), type: 'op' },
  { label: '1', fn: () => inputNumber('1') },
  { label: '2', fn: () => inputNumber('2') },
  { label: '3', fn: () => inputNumber('3') },
  { label: '+', fn: () => inputOperator('+'), type: 'op' },
  { label: '±', fn: negate },
  { label: '0', fn: () => inputNumber('0') },
  { label: '.', fn: inputDot },
  { label: '=', fn: equals, type: 'eq' },
]
</script>

<template>
  <div class="calc panel">
    <div class="screen">
      <div class="equation">{{ equation }}</div>
      <div class="display">{{ display }}</div>
    </div>
    <div class="pad">
      <button
        v-for="k in keys"
        :key="k.label"
        class="key"
        :class="k.type"
        @click="k.fn"
      >
        {{ k.label }}
      </button>
    </div>
  </div>
</template>

<style scoped>
.calc { max-width: 340px; margin: 0 auto; }
.screen {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 16px;
  text-align: right;
  margin-bottom: 12px;
  min-height: 78px;
}
.equation { font-size: 13px; color: var(--muted); min-height: 18px; }
.display {
  font-size: 30px;
  font-weight: 600;
  font-family: Consolas, monospace;
  word-break: break-all;
}
.pad { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.key {
  height: 52px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--bg);
  color: var(--fg);
  font-size: 18px;
  cursor: pointer;
  transition: filter 0.1s ease, transform 0.05s ease;
}
.key:hover { filter: brightness(0.96); }
.key:active { transform: scale(0.97); }
.key.op { background: var(--primary-light); color: var(--primary); border-color: transparent; font-weight: 600; }
.key.eq { background: var(--primary); color: #fff; border-color: transparent; font-weight: 600; }
.key.fn { color: var(--muted); }
</style>
