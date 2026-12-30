<template>
  <div id="questionSubmitView">
    <a-form :model="filters" layout="inline">
      <a-form-item field="questionId" label="题号" style="min-width: 240px">
        <a-input v-model="filters.questionId" placeholder="请输入" />
      </a-form-item>
      <a-form-item field="language" label="编程语言" style="min-width: 240px">
        <a-select
          v-model="filters.language"
          :style="{ width: '150px' }"
          allow-clear
          placeholder="选择编程语言"
        >
          <a-option value="java">Java</a-option>
          <a-option value="c">C</a-option>
        </a-select>
      </a-form-item>
      <a-form-item label="状态">
        <a-select
          v-model="filters.status"
          allow-clear
          placeholder="全部状态"
          style="width: 130px"
        >
          <a-option
            v-for="(label, key) in STATUS_TEXT"
            :key="key"
            :value="Number(key)"
            >{{ label }}</a-option
          >
        </a-select>
      </a-form-item>
      <a-form-item>
        <a-button type="primary" @click="doSubmit">搜索</a-button>
      </a-form-item>
    </a-form>
    <a-divider size="0" />
    <a-table
      :columns="columns"
      :data="dataList"
      :pagination="{
        showTotal: true,
        pageSize: searchParams.pageSize,
        current: searchParams.current,
        total,
      }"
      @page-change="onPageChange"
    >
      <template #status="{ record }">
        {{ STATUS_TEXT[record.status as number] ?? record.status }}
      </template>
      <template #judgeInfo="{ record }">
        <JudgeResult :record="record" />
      </template>
      <template #details="{ record }">
        <a-link @click="selectedId = record.id">详情</a-link>
      </template>
      <template #questionId="{ record }">
        <a-link @click="toQuestionPage(record.questionId)">
          {{ record.questionId }}
        </a-link>
      </template>
      <template #createTime="{ record }">
        {{ formatDate(record.createTime) }}
      </template>
    </a-table>
    <a-modal
      :visible="!!selected"
      title="提交详情"
      :footer="false"
      @cancel="selectedId = undefined"
    >
      <template v-if="selected">
        <p>
          #{{ selected.id }} · {{ selected.language }} ·
          {{ selected.questionVO?.title }}
        </p>
        <JudgeResult :record="selected" details />
        <pre
          v-if="selected.code"
          style="
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            max-height: 50vh;
            overflow: auto;
          "
          >{{ selected.code }}</pre
        >
        <p v-else>仅提交者和管理员可查看源码</p>
      </template>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import JudgeResult from "@/components/JudgeResult.vue";
import { ref, computed, watch, onBeforeUnmount } from "vue";
import {
  QuestionControllerService,
  QuestionSubmitQueryRequest,
  QuestionSubmitVO,
} from "../../../generated";
import message from "@arco-design/web-vue/es/message";
import { useRouter } from "vue-router";
import { formatDate } from "@/utils/formatDate";

/**
 * 判题状态文案（与后端 QuestionSubmitStatusEnum 对应）
 */
const STATUS_TEXT: Record<number, string> = {
  0: "等待中",
  1: "判题中",
  2: "判题完成",
  3: "系统失败",
};

const dataList = ref<QuestionSubmitVO[]>([]);
const selectedId = ref<number>();
const selected = computed(() =>
  dataList.value.find((item) => item.id === selectedId.value)
);
const total = ref(0);
const filters = ref<{ questionId: string; language?: string; status?: number }>(
  { questionId: "" }
);
const searchParams = ref<QuestionSubmitQueryRequest>({
  pageSize: 10,
  current: 1,
});
let generation = 0;
let timer: number | undefined;
const loadData = async () => {
  const request = ++generation;
  window.clearTimeout(timer);
  try {
    const res =
      await QuestionControllerService.listQuestionSubmitByPageUsingPost({
        ...searchParams.value,
        sortField: "createTime",
        sortOrder: "descend",
      });
    if (request !== generation) return;
    if (res.code !== 0) {
      message.error("加载失败，" + res.message);
      return;
    }
    dataList.value = res.data.records;
    total.value = Number(res.data.total);
    if (dataList.value.some((item) => (item.status ?? 0) < 2)) {
      timer = window.setTimeout(loadData, 2000);
    }
  } catch {
    if (request === generation) message.error("查询失败，请重新搜索");
  }
};
watch(searchParams, loadData, { immediate: true });
onBeforeUnmount(() => {
  generation++;
  window.clearTimeout(timer);
});

const columns = [
  {
    title: "提交号",
    dataIndex: "id",
  },
  {
    title: "编程语言",
    dataIndex: "language",
  },
  {
    title: "判题信息",
    slotName: "judgeInfo",
  },
  {
    title: "判题状态",
    slotName: "status",
  },
  {
    title: "题目 id",
    slotName: "questionId",
  },
  {
    title: "提交者 id",
    dataIndex: "userId",
  },
  {
    title: "创建时间",
    slotName: "createTime",
  },
  { title: "操作", slotName: "details" },
];

const onPageChange = (page: number) => {
  searchParams.value = {
    ...searchParams.value,
    current: page,
  };
};

const router = useRouter();

/**
 * 跳转到做题页面
 * @param questionId
 */
const toQuestionPage = (questionId: string | number) => {
  router.push({
    path: `/view/question/${questionId}`,
  });
};

/**
 * 确认搜索，重新加载数据
 */
const doSubmit = () => {
  const id = filters.value.questionId.trim();
  if (id && !/^[1-9]\d*$/.test(id)) {
    message.warning("请输入有效题号");
    return;
  }
  selectedId.value = undefined;
  searchParams.value = {
    ...filters.value,
    questionId: id || undefined,
    current: 1,
    pageSize: 10,
  };
};
</script>

<style scoped>
#questionSubmitView {
  max-width: 1280px;
  margin: 0 auto;
}
</style>
