<template>
  <section class="profile-page">
    <h2>个人中心</h2>
    <a-card :bordered="true">
      <a-form :model="form" layout="vertical" @submit="save">
        <a-space :size="20" class="identity">
          <a-avatar
            :size="80"
            :image-url="preview || form.userAvatar || undefined"
          >
            {{ (form.userName || "用户").slice(0, 1) }}
          </a-avatar>
          <div>
            <a-space>
              <a-button :disabled="busy" @click="picker?.click()"
                >更换头像</a-button
              >
              <a-link
                v-if="preview || form.userAvatar"
                :disabled="busy"
                @click="remove"
                >移除头像</a-link
              >
            </a-space>
            <input
              ref="picker"
              hidden
              type="file"
              accept="image/jpeg,image/png"
              @change="choose"
            />
            <p>JPG 或 PNG，最大 2 MB。保存后头像将公开可见。</p>
          </div>
        </a-space>
        <a-descriptions :column="2" class="meta">
          <a-descriptions-item label="用户 ID">{{
            user.id
          }}</a-descriptions-item>
          <a-descriptions-item label="角色">{{
            user.userRole === "admin" ? "管理员" : "普通用户"
          }}</a-descriptions-item>
        </a-descriptions>
        <a-form-item label="昵称" field="userName">
          <a-input
            v-model="form.userName"
            placeholder="填写昵称"
            :max-length="256"
            :disabled="busy"
          />
        </a-form-item>
        <a-form-item label="个人简介" field="userProfile">
          <a-textarea
            v-model="form.userProfile"
            placeholder="介绍一下自己"
            :max-length="512"
            show-word-limit
            :auto-size="{ minRows: 4, maxRows: 8 }"
            :disabled="busy"
          />
        </a-form-item>
        <a-space>
          <a-button type="primary" html-type="submit" :loading="busy"
            >保存修改</a-button
          >
          <a-button :disabled="busy" @click="reset">重置</a-button>
        </a-space>
      </a-form>
    </a-card>
  </section>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref } from "vue";
import { useStore } from "vuex";
import message from "@arco-design/web-vue/es/message";
import { UserControllerService } from "../../../generated";
import { RootState } from "@/store/user";
import { uploadImage, validateImage } from "@/utils/uploadImage";

const store = useStore<RootState>();
const user = computed(() => store.state.user.loginUser);
const form = reactive({ userName: "", userProfile: "", userAvatar: "" });
const picker = ref<HTMLInputElement>();
const preview = ref("");
const busy = ref(false);
let pending: File | undefined;

const clearPreview = () => {
  if (preview.value) URL.revokeObjectURL(preview.value);
  preview.value = "";
  pending = undefined;
};
const reset = () => {
  clearPreview();
  form.userName = user.value.userName || "";
  form.userProfile = user.value.userProfile || "";
  form.userAvatar = user.value.userAvatar || "";
};
reset();
onBeforeUnmount(clearPreview);
const remove = () => {
  clearPreview();
  form.userAvatar = "";
};
const choose = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  try {
    validateImage(file, "avatar");
    clearPreview();
    pending = file;
    preview.value = URL.createObjectURL(file);
  } catch (e) {
    message.error(e instanceof Error ? e.message : "请选择有效图片");
  }
};
const save = async () => {
  if (busy.value) return;
  const name = form.userName.trim();
  if (!name && user.value.userName) {
    message.warning("请输入昵称");
    return;
  }
  busy.value = true;
  try {
    if (pending) {
      form.userAvatar = await uploadImage(pending, "avatar");
      clearPreview();
    }
    const res = await UserControllerService.updateMyUserUsingPost({
      ...form,
      userName: name || undefined,
    });
    if (res.code !== 0) throw new Error(res.message || "保存失败");
    await store.dispatch("user/getLoginUser");
    reset();
    message.success("个人资料已保存");
  } catch (e) {
    message.error(e instanceof Error ? e.message : "保存失败，请重试");
  } finally {
    busy.value = false;
  }
};
</script>

<style scoped>
.profile-page {
  max-width: 700px;
  margin: 8px auto 40px;
}
.profile-page h2 {
  font-weight: 600;
  margin: 0 0 20px;
}
.identity {
  margin: 8px 0 24px;
}
.identity p {
  color: var(--color-text-3);
  font-size: 13px;
  margin: 10px 0 0;
}
.meta {
  padding: 14px 16px;
  background: var(--color-fill-1);
  border-radius: 6px;
  margin-bottom: 22px;
}
</style>
