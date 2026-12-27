<template>
  <div id="viewQuestionView">
    <a-row :gutter="[24, 24]">
      <a-col :md="12" :xs="24">
        <a-tabs default-active-key="question">
          <a-tab-pane key="question" title="题目">
            <a-card v-if="question" :title="question.title">
              <a-descriptions
                title="判题条件"
                :column="{ xs: 1, md: 2, lg: 3 }"
              >
                <a-descriptions-item label="时间限制">
                  {{ question.judgeConfig?.timeLimit ?? "—" }} ms
                </a-descriptions-item>
                <a-descriptions-item label="内存限制">
                  {{ question.judgeConfig?.memoryLimit ?? "—" }} KB
                </a-descriptions-item>
                <a-descriptions-item label="堆栈限制">
                  未单独统计
                </a-descriptions-item>
              </a-descriptions>
              <MdViewer :value="question.content || ''" />
              <template #extra>
                <a-space wrap>
                  <a-tag
                    v-for="(tag, index) of question.tags"
                    :key="index"
                    color="green"
                    >{{ tag }}
                  </a-tag>
                </a-space>
              </template>
            </a-card>
          </a-tab-pane>
          <a-tab-pane key="comment" title="评论" disabled> 评论区</a-tab-pane>
          <a-tab-pane key="answer" title="答案"> 暂时无法查看答案</a-tab-pane>
        </a-tabs>
      </a-col>
      <a-col :md="12" :xs="24">
        <a-form :model="form" layout="inline">
          <a-form-item
            field="language"
            label="编程语言"
            style="min-width: 240px"
          >
            <a-select
              v-model="form.language"
              :style="{ width: '320px' }"
              placeholder="选择编程语言"
            >
              <a-option value="java">Java</a-option>
              <a-option value="c">C</a-option>
            </a-select>
          </a-form-item>
        </a-form>
        <CodeEditor
          :value="form.code as string"
          :language="form.language"
          :handle-change="changeCode"
        />
        <a-divider size="0" />
        <a-button
          type="primary"
          style="min-width: 150px"
          :loading="busy"
          @click="doSubmit"
        >
          提交代码
        </a-button>
        <a-space
          v-if="submission"
          style="margin: 12px 0 0 12px"
          align="start"
          wrap
        >
          <router-link to="/question_submit"
            >提交 #{{ submission.id }}</router-link
          >
          <JudgeResult :record="submission" details />
        </a-space>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import JudgeResult from "@/components/JudgeResult.vue";
import {
  onBeforeUnmount,
  onMounted,
  ref,
  withDefaults,
  defineProps,
} from "vue";
import message from "@arco-design/web-vue/es/message";
import CodeEditor from "@/components/CodeEditor.vue";
import MdViewer from "@/components/MdViewer.vue";
import {
  QuestionControllerService,
  QuestionSubmitAddRequest,
  QuestionSubmitVO,
  QuestionVO,
} from "../../../generated";

interface Props {
  id: string;
}

const props = withDefaults(defineProps<Props>(), {
  id: () => "",
});

const question = ref<QuestionVO>();

const loadData = async () => {
  const res = await QuestionControllerService.getQuestionVoByIdUsingGet(
    props.id
  );
  if (res.code === 0) {
    question.value = res.data;
  } else {
    message.error("加载失败，" + res.message);
  }
};

const form = ref<QuestionSubmitAddRequest>({
  language: "java",
  code: "",
});

const submission = ref<QuestionSubmitVO>();
const busy = ref(false);
let timer: number | undefined;
let disposed = false;
onBeforeUnmount(() => {
  disposed = true;
  window.clearTimeout(timer);
});

const poll = async (id: number | string, until: number) => {
  if (disposed) return;
  try {
    const res = await QuestionControllerService.getSubmissionUsingGet(id);
    if (disposed) return;
    if (res.code !== 0 || !res.data) {
      message.error(res.message || "查询失败");
    } else {
      submission.value = res.data;
      if ((res.data.status ?? 0) < 2) {
        if (Date.now() < until) {
          timer = window.setTimeout(() => poll(id, until), 2000);
          return;
        }
        message.info("仍在判题，请前往提交记录查看进度");
      }
    }
  } catch {
    message.error("查询失败，请前往提交记录查看结果");
  }
  busy.value = false;
};

const doSubmit = async () => {
  if (!question.value?.id || busy.value) return;
  if (!form.value.code?.trim()) {
    message.warning("请先输入代码");
    return;
  }
  busy.value = true;
  submission.value = undefined;
  try {
    const res = await QuestionControllerService.doQuestionSubmitUsingPost({
      ...form.value,
      questionId: question.value.id,
    });
    if (res.code === 0 && res.data) {
      submission.value = { id: res.data, status: 0 };
      await poll(res.data, Date.now() + 180000);
      return;
    }
    message.error("提交失败，" + res.message);
  } catch {
    message.error("网络异常，请先检查提交记录");
  }
  busy.value = false;
};

/**
 * 页面加载时，请求数据
 */
onMounted(() => {
  loadData();
});

const changeCode = (value: string) => {
  form.value.code = value;
};
</script>

<style>
#viewQuestionView {
  max-width: 1400px;
  margin: 0 auto;
}

#viewQuestionView .arco-space-horizontal .arco-space-item {
  margin-bottom: 0 !important;
}
</style>
