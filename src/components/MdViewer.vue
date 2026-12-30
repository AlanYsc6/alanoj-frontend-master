<template>
  <Viewer :value="value" :plugins="mdPlugins" />
</template>

<script setup lang="ts">
import "bytemd/dist/index.css";
import { Viewer } from "@bytemd/vue-next";
import { withDefaults, defineProps } from "vue";
import { mdPlugins } from "@/utils/mdPlugins";

/**
 * 定义组件属性类型
 */
interface Props {
  value: string;
}

/**
 * 给组件指定初始值
 */
withDefaults(defineProps<Props>(), {
  value: () => "",
});
</script>
