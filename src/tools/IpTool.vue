<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Monitor } from '@element-plus/icons-vue'
import { lookupIpGeo, fetchSelfIps, type IpGeoResult } from '@/utils/ipgeo'
import { calcCidr, isValidIPv4, isValidIPv6, isPrivateIPv4, getIpInfo, type CidrInfo } from '@/utils/ip'

const tab = ref('geo')

// ===== 归属地查询 =====
const ip = ref('')
const loading = ref(false)
const geo = ref<IpGeoResult | null>(null)

async function lookup(target?: string) {
  loading.value = true
  geo.value = null
  try {
    const r = await lookupIpGeo(target ?? ip.value)
    if (r.ok && r.data) geo.value = r.data
    else ElMessage.error(r.error || '查询失败')
  } finally {
    loading.value = false
  }
}

async function lookupSelf() {
  loading.value = true
  geo.value = null
  try {
    const self = await fetchSelfIps(false)
    if (self.ok && self.geo) {
      ip.value = self.geo.ip
      geo.value = self.geo
    } else if (self.ok && self.v4) {
      ip.value = self.v4
      await lookup(self.v4)
    } else {
      ElMessage.error(self.error || '获取本机 IP 失败')
    }
  } finally {
    loading.value = false
  }
}

// ===== 合法性校验 =====
const checkIp = ref('')
const checkResult = computed(() => {
  const v = checkIp.value.trim()
  if (!v) return null
  const info = getIpInfo(v)
  if (!info) return { valid: false, version: '', type: '' }
  return { valid: true, version: info.version, type: info.type }
})

// ===== CIDR 计算 =====
const cidr = ref('192.168.1.0/24')
const cidrInfo = ref<CidrInfo | null>(null)
function doCalc() {
  const r = calcCidr(cidr.value)
  if (!r) {
    ElMessage.error('CIDR 格式不正确，如 192.168.1.0/24')
    cidrInfo.value = null
  } else {
    cidrInfo.value = r
  }
}
</script>

<template>
  <el-tabs v-model="tab">
    <el-tab-pane label="归属地查询" name="geo">
      <div class="panel">
        <div class="bar">
          <el-input v-model="ip" placeholder="输入公网 IP，留空查询本机" style="max-width: 320px" clearable @keyup.enter="lookup()" />
          <el-button type="primary" :icon="Search" :loading="loading" @click="lookup()">查询</el-button>
          <el-button :icon="Monitor" :loading="loading" @click="lookupSelf">查询本机</el-button>
          <el-button text type="primary" @click="ip = '8.8.8.8'; lookup()">示例</el-button>
        </div>
        <el-descriptions v-if="geo" :column="2" border style="margin-top: 16px">
          <el-descriptions-item label="IP">{{ geo.ip }}</el-descriptions-item>
          <el-descriptions-item label="运营商">{{ geo.isp || '—' }}</el-descriptions-item>
          <el-descriptions-item label="国家 / 地区">{{ geo.country || '—' }}</el-descriptions-item>
          <el-descriptions-item label="省 / 州">{{ geo.region || '—' }}</el-descriptions-item>
          <el-descriptions-item label="城市">{{ geo.city || '—' }}</el-descriptions-item>
          <el-descriptions-item label="时区">{{ geo.timezone || '—' }}</el-descriptions-item>
          <el-descriptions-item label="经纬度">
            {{ geo.latitude != null ? geo.latitude + ', ' + geo.longitude : '—' }}
          </el-descriptions-item>
          <el-descriptions-item label="数据源">{{ geo.source }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-tab-pane>
    <el-tab-pane label="合法性校验" name="check">
      <div class="panel">
        <div class="bar">
          <el-input v-model="checkIp" placeholder="输入 IPv4 / IPv6 地址" style="max-width: 320px" clearable />
        </div>
        <template v-if="checkResult">
          <el-alert
            v-if="!checkResult.valid"
            title="不是合法的 IP 地址"
            type="error"
            :closable="false"
            style="margin-top: 14px"
          />
          <el-descriptions v-else :column="2" border style="margin-top: 14px">
            <el-descriptions-item label="格式">合法</el-descriptions-item>
            <el-descriptions-item label="版本">{{ checkResult.version }}</el-descriptions-item>
            <el-descriptions-item label="类型">{{ checkResult.type }}</el-descriptions-item>
            <el-descriptions-item label="说明">
              {{ checkResult.type === '公网地址' ? '可查询公网归属地' : '无公网归属地' }}
            </el-descriptions-item>
          </el-descriptions>
        </template>
      </div>
    </el-tab-pane>
    <el-tab-pane label="CIDR 计算" name="cidr">
      <div class="panel">
        <div class="bar">
          <el-input v-model="cidr" placeholder="如 192.168.1.0/24" style="max-width: 320px" @keyup.enter="doCalc" />
          <el-button type="primary" @click="doCalc">计算</el-button>
        </div>
        <el-descriptions v-if="cidrInfo" :column="2" border style="margin-top: 16px">
          <el-descriptions-item label="网络地址">{{ cidrInfo.network }}</el-descriptions-item>
          <el-descriptions-item label="广播地址">{{ cidrInfo.broadcast }}</el-descriptions-item>
          <el-descriptions-item label="首个可用">{{ cidrInfo.firstHost }}</el-descriptions-item>
          <el-descriptions-item label="末个可用">{{ cidrInfo.lastHost }}</el-descriptions-item>
          <el-descriptions-item label="可用主机数">{{ cidrInfo.hostCount }}</el-descriptions-item>
          <el-descriptions-item label="子网掩码">{{ cidrInfo.netmask }}</el-descriptions-item>
          <el-descriptions-item label="通配符掩码">{{ cidrInfo.wildcard }}</el-descriptions-item>
          <el-descriptions-item label="类型">{{ cidrInfo.isPrivate ? '私有地址' : '公网地址' }}</el-descriptions-item>
        </el-descriptions>
      </div>
    </el-tab-pane>
  </el-tabs>
</template>

<style scoped>
.bar { display: flex; gap: 10px; flex-wrap: wrap; }
</style>
