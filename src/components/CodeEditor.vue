<template>
  <div
    id="code-editor"
    ref="codeEditorRef"
    style="min-height: 400px; height: 60vh"
  />
</template>

<script setup lang="ts">
import type * as Monaco from "monaco-editor";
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
const codeEditor = shallowRef<Monaco.editor.IStandaloneCodeEditor>();
let monacoApi: typeof Monaco | undefined;
let disposed = false;

watch(
  () => props.language,
  () => {
    const model = codeEditor.value?.getModel();
    if (monacoApi && model) {
      monacoApi.editor.setModelLanguage(model, props.language);
    }
  }
);

onMounted(async () => {
  if (!codeEditorRef.value) {
    return;
  }
  const monaco = await import(/* webpackChunkName: "monaco" */ "monaco-editor");
  if (disposed || !codeEditorRef.value) {
    return;
  }
  monacoApi = monaco;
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
  disposed = true;
  const model = codeEditor.value?.getModel();
  codeEditor.value?.dispose();
  model?.dispose();
});
</script>
