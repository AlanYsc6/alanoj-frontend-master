<template>
  <a-space wrap>
    <a-tag :color="color">{{ label }}</a-tag>
    <template v-if="finished">
      <span>{{ record.judgeInfo?.time ?? "—" }} ms</span>
      <span>{{ record.judgeInfo?.memory ?? "—" }} KB</span>
    </template>
  </a-space>
  <pre v-if="details && record.judgeInfo?.detail">{{
    record.judgeInfo.detail
  }}</pre>
</template>
<script setup lang="ts">
import { computed, defineProps } from "vue";
import type { QuestionSubmitVO } from "../../generated";
const props = defineProps<{ record: QuestionSubmitVO; details?: boolean }>();
const names: Record<string, string> = {
  Accepted: "通过",
  "Wrong Answer": "答案错误",
  "Compile Error": "编译错误",
  "Runtime Error": "运行错误",
  "Memory Limit Exceeded": "内存超限",
  "Time Limit Exceeded": "时间超限",
  "Output Limit Exceeded": "输出超限",
  "System Error": "系统错误",
};
const finished = computed(() => (props.record.status ?? 0) >= 2);
const result = computed(() => props.record.judgeInfo?.message || "");
const label = computed(() =>
  finished.value
    ? (names[result.value] || "未知结果") + " · " + result.value
    : props.record.status === 1
    ? "判题中"
    : "等待中"
);
const color = computed(() =>
  !finished.value ? "arcoblue" : result.value === "Accepted" ? "green" : "red"
);
</script>
<style scoped>
pre {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
