<template>
  <div
    id="code-editor"
    ref="codeEditorRef"
    style="min-height: 400px; height: 60vh"
  />
</template>

<script setup lang="ts">
import * as monaco from "monaco-editor";
import {
  onMounted,
  onBeforeUnmount,
  ref,
  shallowRef,
  withDefaults,
  defineProps,
  watch,
} from "vue";

/**
 * 定义组件属性类型
 */
interface Props {
  value: string;
  language?: string;
  handleChange: (v: string) => void;
}

/**
 * 给组件指定初始值
 */
const props = withDefaults(defineProps<Props>(), {
  value: () => "",
  language: () => "java",
});

const codeEditorRef = ref();
const codeEditor = shallowRef<monaco.editor.IStandaloneCodeEditor>();

watch(
  () => props.language,
  () => {
    const model = codeEditor.value?.getModel();
    if (model) monaco.editor.setModelLanguage(model, props.language);
  }
);

onMounted(() => {
  if (!codeEditorRef.value) {
    return;
  }
  codeEditor.value = monaco.editor.create(codeEditorRef.value, {
    value: props.value,
    language: props.language,
    automaticLayout: true,
    colorDecorators: true,
    minimap: {
      enabled: true,
    },
    readOnly: false,
    theme: "vs-dark",
  });

  codeEditor.value.onDidChangeModelContent(() => {
    if (codeEditor.value) props.handleChange(codeEditor.value.getValue());
  });
});

onBeforeUnmount(() => {
  const model = codeEditor.value?.getModel();
  codeEditor.value?.dispose();
  model?.dispose();
});
</script>
