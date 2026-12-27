<template>
  <div id="addQuestionView">
    <h2>{{ updatePage ? "编辑题目" : "创建题目" }}</h2>
    <a-form :model="form" label-align="left">
      <a-form-item field="title" label="标题">
        <a-input v-model="form.title" placeholder="请输入标题" />
      </a-form-item>
      <a-form-item field="tags" label="标签">
        <a-input-tag v-model="form.tags" placeholder="请选择标签" allow-clear />
      </a-form-item>
      <a-form-item field="content" label="题目内容">
        <MdEditor
          biz="question"
          :question-id="form.id"
          @uploading="contentUploading = $event"
          :value="form.content"
          :handle-change="onContentChange"
        />
      </a-form-item>
      <a-form-item field="answer" label="答案">
        <MdEditor
          biz="answer"
          :question-id="form.id"
          @uploading="answerUploading = $event"
          :value="form.answer"
          :handle-change="onAnswerChange"
        />
      </a-form-item>
      <a-form-item label="判题配置" :content-flex="false" :merge-props="false">
        <a-space direction="vertical" style="min-width: 480px">
          <a-form-item field="judgeConfig.timeLimit" label="时间 (ms)">
            <a-input-number
              v-model="form.judgeConfig.timeLimit"
              placeholder="请输入时间限制"
              mode="button"
              :min="1"
              :max="5000"
              :precision="0"
              size="large"
            />
          </a-form-item>
          <a-form-item field="judgeConfig.memoryLimit" label="内存 (KB)">
            <a-input-number
              v-model="form.judgeConfig.memoryLimit"
              placeholder="请输入内存限制"
              mode="button"
              :min="1"
              :max="262144"
              :precision="0"
              size="large"
            />
          </a-form-item>
          <a-typography-text type="secondary"
            >每组最多 5000 ms、262144
            KB。沙箱暂不单独统计堆栈。</a-typography-text
          >
        </a-space>
      </a-form-item>
      <a-form-item
        :label="`测试用例 (${form.judgeCase.length}/20)`"
        :content-flex="false"
        :merge-props="false"
      >
        <a-form-item
          v-for="(judgeCaseItem, index) of form.judgeCase"
          :key="index"
          no-style
        >
          <a-space direction="vertical" style="min-width: 640px">
            <a-form-item
              :field="`form.judgeCase[${index}].input`"
              :label="`输入用例-${index + 1}`"
              :key="index"
            >
              <a-textarea
                :auto-size="{ minRows: 2, maxRows: 10 }"
                v-model="judgeCaseItem.input"
                placeholder="请输入测试输入用例"
              />
            </a-form-item>
            <a-form-item
              :field="`form.judgeCase[${index}].output`"
              :label="`输出用例-${index + 1}`"
              :key="index"
            >
              <a-textarea
                :auto-size="{ minRows: 2, maxRows: 10 }"
                v-model="judgeCaseItem.output"
                placeholder="请输入测试输出用例"
              />
            </a-form-item>
            <a-button
              status="danger"
              :disabled="form.judgeCase.length === 1"
              @click="handleDelete(index)"
            >
              删除
            </a-button>
          </a-space>
        </a-form-item>
        <div style="margin-top: 32px">
          <a-button
            @click="handleAdd"
            :disabled="form.judgeCase.length >= 20"
            type="outline"
            status="success"
            >新增测试用例
          </a-button>
        </div>
      </a-form-item>
      <div style="margin-top: 16px" />
      <a-form-item>
        <a-button
          type="primary"
          style="min-width: 200px"
          :disabled="contentUploading || answerUploading"
          @click="doSubmit"
          >提交
        </a-button>
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from "vue";
import MdEditor from "@/components/MdEditor.vue";
import { QuestionControllerService } from "../../../generated";
import message from "@arco-design/web-vue/es/message";
import { useRoute, useRouter } from "vue-router";
import { useStore } from "vuex";
import ACCESS_ENUM from "@/access/accessEnum";

const route = useRoute();
const router = useRouter();
const store = useStore();
// 如果页面地址包含 update，视为更新页面
const updatePage = route.path.includes("update");

/**
 * 是否为管理员（管理员走 /question/update，普通用户走 /question/edit）
 */
const isAdmin = () => {
  return store.state.user.loginUser?.userRole === ACCESS_ENUM.ADMIN;
};

const contentUploading = ref(false);
const answerUploading = ref(false);
const form = ref({
  id: undefined as number | undefined,
  title: "",
  tags: [] as string[],
  answer: "",
  content: "",
  judgeConfig: {
    memoryLimit: 262144,
    stackLimit: 1000,
    timeLimit: 2000,
  },
  judgeCase: [
    {
      input: "",
      output: "",
    },
  ],
});

/**
 * 根据题目 id 获取老的数据
 */
const loadData = async () => {
  const id = route.query.id;
  if (!updatePage || typeof id !== "string") return;
  const res = await QuestionControllerService.getQuestionByIdUsingGet(id);
  if (res.code === 0 && res.data) {
    const q = res.data;
    form.value = {
      id: q.id,
      title: q.title ?? "",
      content: q.content ?? "",
      answer: q.answer ?? "",
      tags: q.tags ? JSON.parse(q.tags) : [],
      judgeCase: q.judgeCase ? JSON.parse(q.judgeCase) : form.value.judgeCase,
      judgeConfig: q.judgeConfig
        ? JSON.parse(q.judgeConfig)
        : form.value.judgeConfig,
    };
  } else {
    message.error("加载失败，" + res.message);
  }
};

onMounted(() => {
  loadData();
});

const doSubmit = async () => {
  const { title, content, tags, judgeCase, judgeConfig } = form.value;
  if (
    !title.trim() ||
    !content.trim() ||
    !tags.length ||
    !judgeCase.length ||
    judgeCase.length > 20 ||
    !judgeConfig.timeLimit ||
    !judgeConfig.memoryLimit
  ) {
    message.warning("请填写标题、标签、内容、判题限制及 1 至 20 组用例");
    return;
  }
  // 区分更新还是创建
  if (updatePage) {
    // 管理员调用 update（可指定全部字段），普通用户调用 edit（仅本人题目）
    const res = isAdmin()
      ? await QuestionControllerService.updateQuestionUsingPost(form.value)
      : await QuestionControllerService.editQuestionUsingPost(form.value);
    if (res.code === 0) {
      message.success("更新成功");
      router.push({
        path: isAdmin() ? "/manage/question/" : "/my/question",
      });
    } else {
      message.error("更新失败，" + res.message);
    }
  } else {
    const res = await QuestionControllerService.addQuestionUsingPost(
      form.value
    );
    if (res.code === 0) {
      message.success("创建成功");
      router.push({
        path: "/my/question",
      });
    } else {
      message.error("创建失败，" + res.message);
    }
  }
};

/**
 * 新增判题用例
 */
const handleAdd = () => {
  form.value.judgeCase.push({
    input: "",
    output: "",
  });
};

/**
 * 删除判题用例
 */
const handleDelete = (index: number) => {
  form.value.judgeCase.splice(index, 1);
};

const onContentChange = (value: string) => {
  form.value.content = value;
};

const onAnswerChange = (value: string) => {
  form.value.answer = value;
};
</script>

<style scoped>
#addQuestionView {
}
</style>
