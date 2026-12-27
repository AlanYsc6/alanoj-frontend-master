<template>
  <div class="image-editor">
    <p class="upload-help">
      <span v-if="uploading">图片上传中…</span>
      <template v-else>
        工具栏选图、粘贴或拖入 JPG / PNG，每张不超过 5 MB。
        {{
          biz === "answer"
            ? "上传的题解图片仅题主和管理员可见。"
            : "题目图片公开可见。"
        }}
      </template>
    </p>
    <Editor
      :value="value"
      :mode="mode"
      :plugins="plugins"
      :upload-images="uploadImages"
      @change="handleChange"
    />
  </div>
</template>

<script setup lang="ts">
import gfm from "@bytemd/plugin-gfm";
import highlight from "@bytemd/plugin-highlight";
import { Editor } from "@bytemd/vue-next";
import { ref, withDefaults, defineProps, defineEmits } from "vue";
import message from "@arco-design/web-vue/es/message";
import { uploadImage, validateImage } from "@/utils/uploadImage";

/**
 * 定义组件属性类型
 */
interface Props {
  value: string;
  biz: "answer" | "question";
  questionId?: number | string;
  mode?: string;
  handleChange: (v: string) => void;
}

const plugins = [gfm(), highlight()];

/**
 * 给组件指定初始值
 */
const props = withDefaults(defineProps<Props>(), {
  value: () => "",
  mode: () => "split",
});

const emit = defineEmits<{ (event: "uploading", active: boolean): void }>();
const uploading = ref(false);
const uploadImages = async (files: File[]) => {
  if (uploading.value) {
    message.warning("请等待本次上传完成");
    return [];
  }
  uploading.value = true;
  emit("uploading", true);
  const results: { url: string; alt: string }[] = [];
  try {
    for (const file of files) validateImage(file, props.biz);
    for (const file of files) {
      const url = await uploadImage(file, props.biz, props.questionId);
      results.push({
        url,
        alt: props.biz === "answer" ? "题解配图" : "题目配图",
      });
    }
  } catch (e) {
    message.error(e instanceof Error ? e.message : "上传失败，请重试");
  } finally {
    uploading.value = false;
    emit("uploading", false);
  }
  return results;
};
</script>

<style>
.image-editor {
  width: 100%;
  min-width: 0;
}
.upload-help {
  color: var(--color-text-3);
  font-size: 13px;
  margin: 0 0 6px;
}
.markdown-body img {
  max-width: 100%;
  height: auto;
}
.bytemd-toolbar-icon.bytemd-tippy.bytemd-tippy-right:last-child {
  display: none;
}
</style>
