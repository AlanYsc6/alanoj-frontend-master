<template>
  <a-row id="globalHeader" align="center" :wrap="false">
    <a-col flex="auto">
      <a-menu
        mode="horizontal"
        :selected-keys="selectedKeys"
        @menu-item-click="doMenuClick"
      >
        <a-menu-item
          key="0"
          :style="{ padding: 0, marginRight: '38px' }"
          disabled
        >
          <div class="title-bar">
            <img class="logo" src="../assets/oj-logo.svg" />
            <div class="title">Alan OJ</div>
          </div>
        </a-menu-item>
        <a-menu-item v-for="item in visibleRoutes" :key="item.path">
          {{ item.name }}
        </a-menu-item>
      </a-menu>
    </a-col>
    <a-col flex="210px">
      <div class="user-info">
        <template v-if="isLogin">
          <a-space class="user-name">
            <router-link
              class="profile"
              to="/profile"
              title="个人中心"
              aria-label="个人中心"
            >
              <a-avatar
                :size="28"
                :image-url="loginUser.userAvatar || undefined"
              >
                {{ displayName.slice(0, 1) }}
              </a-avatar>
              <span>{{ displayName }}</span>
            </router-link>
            <a-link @click="doLogout">退出</a-link>
          </a-space>
        </template>
        <template v-else>
          <a-space>
            <a-link @click="toLoginPage">登录</a-link>
            <a-link @click="toRegisterPage">注册</a-link>
          </a-space>
        </template>
      </div>
    </a-col>
  </a-row>
</template>

<script setup lang="ts">
import { routes } from "../router/routes";
import { useRouter } from "vue-router";
import { computed, ref } from "vue";
import { useStore } from "vuex";
import checkAccess from "@/access/checkAccess";
import ACCESS_ENUM from "@/access/accessEnum";
import { UserControllerService } from "../../generated";
import message from "@arco-design/web-vue/es/message";

const router = useRouter();
const store = useStore();

const loginUser = computed(() => store.state.user.loginUser ?? {});

/**
 * 是否已登录
 */
const isLogin = computed(() => {
  const userRole = loginUser.value.userRole;
  return !!userRole && userRole !== ACCESS_ENUM.NOT_LOGIN;
});

/**
 * 展示的用户名
 */
const displayName = computed(() => {
  return loginUser.value.userName || "用户";
});

// 展示在菜单的路由数组
const visibleRoutes = computed(() => {
  return routes.filter((item) => {
    if (item.meta?.hideInMenu) {
      return false;
    }
    // 根据权限过滤菜单
    if (
      !checkAccess(store.state.user.loginUser, item?.meta?.access as string)
    ) {
      return false;
    }
    return true;
  });
});

// 默认主页
const selectedKeys = ref(["/"]);

// 路由跳转后，更新选中的菜单项
router.afterEach((to) => {
  selectedKeys.value = [to.path];
});

const doMenuClick = (key: string) => {
  router.push({
    path: key,
  });
};

/**
 * 退出登录
 */
const doLogout = async () => {
  const res = await UserControllerService.userLogoutUsingPost();
  if (res.code === 0) {
    await store.dispatch("user/getLoginUser");
    message.success("已退出登录");
    router.push({
      path: "/",
    });
  } else {
    message.error("退出失败，" + res.message);
  }
};

const toLoginPage = () => {
  router.push({
    path: "/user/login",
  });
};

const toRegisterPage = () => {
  router.push({
    path: "/user/register",
  });
};
</script>

<style scoped>
.title-bar {
  display: flex;
  align-items: center;
}

.title {
  color: #444;
  margin-left: 16px;
}

.logo {
  height: 48px;
}

.user-info {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding-right: 16px;
}

.profile {
  display: flex;
  align-items: center;
  gap: 8px;
  color: inherit;
  text-decoration: none;
}
.profile:hover {
  color: rgb(var(--primary-6));
}
.profile > span:last-child {
  max-width: 100px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.user-name {
  color: #444;
}
</style>
